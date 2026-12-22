import { getLocaleDictionary } from './locale-cache.js';
import { parseDate } from './parse.js';
import type { DateInput, DayName, FormatDateOptions } from './types.js';
import {
  assertValidTimeZone,
  extractZonedParts,
  formatOffsetMinutes,
  getISOWeekNumber,
  getOffsetMinutesForDate,
} from './validators.js';

const FULL_MONTHS: readonly string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS: readonly string[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const FULL_DAYS: readonly DayName[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const SHORT_DAYS: readonly string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const FORMAT_TOKEN_REGEX =
  /\[([^\]]+)\]|YYYY|yyyy|YY|MMMM|MMM|MM|LLLL|LLL|dddd|ddd|DD|dd|EEEE|EEE|HH|hh|mm|ss|SSS|bbbb|b|WW|W|XXX|xxx|GGGGG|GGGG|GGG|GG|G|A|a/g;

const UNESCAPED_ERA_CHECK_REGEX = /\[[^\]]+\]|(G{1,5})/g;

export interface FormatDateParts {
  readonly year: number;
  readonly month: number; // 1-12
  readonly day: number; // 1-31
  readonly weekday: number; // 0-6
  readonly hours: number; // 0-23
  readonly minutes: number; // 0-59
  readonly seconds: number; // 0-59
  readonly milliseconds: number; // 0-999
  readonly offsetMinutes?: number;
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function pad3(value: number): string {
  return String(value).padStart(3, '0');
}

export function pad4(value: number): string {
  if (value < 0) {
    return `-${String(Math.abs(value)).padStart(4, '0')}`;
  }
  return String(value).padStart(4, '0');
}

function hasUnescapedEraToken(format: string): boolean {
  UNESCAPED_ERA_CHECK_REGEX.lastIndex = 0;
  let match = UNESCAPED_ERA_CHECK_REGEX.exec(format);
  while (match !== null) {
    if (match[1] !== undefined) {
      return true;
    }
    match = UNESCAPED_ERA_CHECK_REGEX.exec(format);
  }
  return false;
}

export function assertFormatString(format: string): void {
  if (typeof format !== 'string') {
    throw new TypeError('Expected "format" to be a string.');
  }
}

export function applyFormatTokens(parts: FormatDateParts, format: string, locale?: string): string {
  const hours12 = parts.hours % 12 === 0 ? 12 : parts.hours % 12;
  const isPm = parts.hours >= 12;
  const monthIdx = parts.month - 1;
  const isoWeek = getISOWeekNumber(parts.year, parts.month, parts.day);
  const offsetMin = parts.offsetMinutes ?? 0;
  const offsetStr = formatOffsetMinutes(offsetMin);
  const offsetXxx = offsetMin === 0 ? 'Z' : offsetStr;

  const isBc = parts.year <= 0;
  const useEraYear = hasUnescapedEraToken(format) && isBc;
  const displayYear = useEraYear ? 1 - parts.year : parts.year;
  const year4 = pad4(displayYear);
  const year2 = pad2(Math.abs(displayYear) % 100);
  const month2 = pad2(parts.month);
  const day2 = pad2(parts.day);

  const dict = locale !== undefined ? getLocaleDictionary(locale) : undefined;
  const wideMonth =
    dict !== undefined ? (dict.months.wide[monthIdx] ?? '') : (FULL_MONTHS[monthIdx] ?? '');
  const shortMonth =
    dict !== undefined ? (dict.months.short[monthIdx] ?? '') : (SHORT_MONTHS[monthIdx] ?? '');
  const wideDay =
    dict !== undefined
      ? (dict.weekdays.wide[parts.weekday] ?? '')
      : (FULL_DAYS[parts.weekday] ?? '');
  const shortDay =
    dict !== undefined
      ? (dict.weekdays.short[parts.weekday] ?? '')
      : (SHORT_DAYS[parts.weekday] ?? '');

  let meridiemLower: string;
  let meridiemUpper: string;
  if (dict !== undefined) {
    const rawMeridiem = isPm ? dict.meridiem.pm : dict.meridiem.am;
    meridiemLower = rawMeridiem;
    meridiemUpper = rawMeridiem.toLocaleUpperCase(dict.locale);
  } else {
    meridiemLower = isPm ? 'pm' : 'am';
    meridiemUpper = isPm ? 'PM' : 'AM';
  }

  const getDayPeriod = (style: 'short' | 'long'): string => {
    const dpDict = dict ?? getLocaleDictionary('en-US');
    const table = dpDict.dayPeriods[style];
    const slot =
      parts.minutes === 0 && parts.seconds === 0 ? table.atZeroMinute : table.atNonZeroMinute;
    return slot[parts.hours] ?? '';
  };

  const getEra = (style: 'narrow' | 'short' | 'long'): string => {
    const eraDict = dict ?? getLocaleDictionary('en-US');
    const table = eraDict.eras[style];
    return isBc ? table.bc : table.ad;
  };

  const tokens: Record<string, string> = {
    YYYY: year4,
    yyyy: year4,
    YY: year2,
    MMMM: wideMonth,
    MMM: shortMonth,
    LLLL: wideMonth,
    LLL: shortMonth,
    MM: month2,
    DD: day2,
    dd: day2,
    dddd: wideDay,
    EEEE: wideDay,
    ddd: shortDay,
    EEE: shortDay,
    HH: pad2(parts.hours),
    hh: pad2(hours12),
    mm: pad2(parts.minutes),
    ss: pad2(parts.seconds),
    SSS: pad3(parts.milliseconds),
    W: String(isoWeek),
    WW: pad2(isoWeek),
    XXX: offsetXxx,
    xxx: offsetStr,
    A: meridiemUpper,
    a: meridiemLower,
  };

  return format.replace(FORMAT_TOKEN_REGEX, (match, escaped: string | undefined) => {
    if (escaped !== undefined) {
      return escaped;
    }
    if (match === 'b') {
      return getDayPeriod('short');
    }
    if (match === 'bbbb') {
      return getDayPeriod('long');
    }
    if (match === 'GGGGG') {
      return getEra('narrow');
    }
    if (match === 'GGGG') {
      return getEra('long');
    }
    if (match === 'G' || match === 'GG' || match === 'GGG') {
      return getEra('short');
    }
    return tokens[match] ?? match;
  });
}

/**
 * Formats a date according to a token template string, with optional BCP 47 `locale`
 * and IANA/alias `timeZone`.
 *
 * Supported tokens:
 * - `YYYY` / `yyyy`: 4-digit year (`2026`), `YY`: 2-digit year (`26`)
 * - `MMMM` / `MMM` / `MM`: Wide / short / 2-digit month (localized when `options.locale` is set)
 * - `DD` / `dd`: 2-digit day of month (`01`–`31`)
 * - `dddd` / `EEEE` / `ddd` / `EEE`: Wide / short weekday (localized when `options.locale` is set)
 * - `HH` / `hh`: 24-hour (`00`–`23`) / 12-hour (`01`–`12`) clock
 * - `mm` / `ss` / `SSS`: Minutes / seconds / milliseconds
 * - `A` / `a`: Meridiem (localized when `options.locale` is set)
 * - `b` / `bbbb`: Short / long localized `dayPeriod` (`noon`, `midnight`, `in the morning`, etc.)
 * - `W` / `WW`: ISO 8601 week number (`1`–`53` / `01`–`53`)
 * - `XXX` / `xxx`: UTC offset (`+05:30` or `Z` for `XXX`; `+00:00` for `xxx`)
 * - `[text]`: Escaped literal text (e.g., `'YYYY-MM-DD [at] hh:mm A'`)
 */
export function formatDate(
  date: DateInput,
  format: string,
  options: FormatDateOptions = {},
): string {
  assertFormatString(format);
  const parsed = parseDate(date);

  if (options.timeZone !== undefined) {
    const iana = assertValidTimeZone(options.timeZone);
    const zoned = extractZonedParts(parsed, iana);
    const offsetMinutes = getOffsetMinutesForDate(iana, parsed);
    return applyFormatTokens({ ...zoned, offsetMinutes }, format, options.locale);
  }

  return applyFormatTokens(
    {
      year: parsed.getFullYear(),
      month: parsed.getMonth() + 1,
      day: parsed.getDate(),
      weekday: parsed.getDay(),
      hours: parsed.getHours(),
      minutes: parsed.getMinutes(),
      seconds: parsed.getSeconds(),
      milliseconds: parsed.getMilliseconds(),
      offsetMinutes: -parsed.getTimezoneOffset(),
    },
    format,
    options.locale,
  );
}

/**
 * Returns a formatted local timestamp string: `YYYY-MM-DD HH:mm:ss:<epochMs>`.
 * Optionally accepts a specific {@link DateInput} for deterministic formatting.
 */
export function now(date?: DateInput): string {
  const parsed = date === undefined ? new Date() : parseDate(date);
  const formatted = formatDate(parsed, 'YYYY-MM-DD HH:mm:ss');
  return `${formatted}:${parsed.getTime()}`;
}

/**
 * Returns an ISO 8601 UTC timestamp string (e.g., `"2026-12-18T13:13:48.000Z"`).
 */
export function utc(date?: DateInput): string {
  const parsed = date === undefined ? new Date() : parseDate(date);
  return parsed.toISOString();
}

const RELATIVE_TIME_DIVISIONS: readonly {
  readonly amount: number;
  readonly unit: Intl.RelativeTimeFormatUnit;
}[] = [
  { amount: 60, unit: 'second' },
  { amount: 60, unit: 'minute' },
  { amount: 24, unit: 'hour' },
  { amount: 7, unit: 'day' },
  { amount: 4.34524, unit: 'week' },
  { amount: 12, unit: 'month' },
  { amount: Number.POSITIVE_INFINITY, unit: 'year' },
];

/**
 * Formats a human-readable relative time string compared to `baseDate` (defaults to now),
 * such as `"2 hours ago"`, `"yesterday"`, or `"in 3 days"`, using `Intl.RelativeTimeFormat`.
 */
export function relativeTime(
  date: DateInput,
  baseDate: DateInput = new Date(),
  locale = 'en',
): string {
  const target = parseDate(date);
  const base = parseDate(baseDate);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  let duration = (target.getTime() - base.getTime()) / 1000;

  for (const division of RELATIVE_TIME_DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return rtf.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }

  return rtf.format(Math.round(duration), 'year');
}
