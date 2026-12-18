import { parseDate } from './parse.js';
import type { DateInput, DayName } from './types.js';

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

const FULL_DAYS: readonly DayName[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const SHORT_DAYS: readonly string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const FORMAT_TOKEN_REGEX = /\[([^\]]+)\]|YYYY|YY|MMMM|MMM|MM|DD|dddd|ddd|HH|hh|mm|ss|SSS|A|a/g;

interface DateParts {
  readonly year: number;
  readonly month: number; // 1-12
  readonly day: number; // 1-31
  readonly weekday: number; // 0-6
  readonly hours: number; // 0-23
  readonly minutes: number; // 0-59
  readonly seconds: number; // 0-59
  readonly milliseconds: number; // 0-999
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function pad3(value: number): string {
  return String(value).padStart(3, '0');
}

function pad4(value: number): string {
  return String(value).padStart(4, '0');
}

function applyFormatTokens(parts: DateParts, format: string): string {
  const hours12 = parts.hours % 12 === 0 ? 12 : parts.hours % 12;
  const isPm = parts.hours >= 12;
  const monthIdx = parts.month - 1;

  const tokens: Record<string, string> = {
    YYYY: pad4(parts.year),
    YY: pad2(parts.year % 100),
    MMMM: FULL_MONTHS[monthIdx] ?? '',
    MMM: SHORT_MONTHS[monthIdx] ?? '',
    MM: pad2(parts.month),
    DD: pad2(parts.day),
    dddd: FULL_DAYS[parts.weekday] ?? '',
    ddd: SHORT_DAYS[parts.weekday] ?? '',
    HH: pad2(parts.hours),
    hh: pad2(hours12),
    mm: pad2(parts.minutes),
    ss: pad2(parts.seconds),
    SSS: pad3(parts.milliseconds),
    A: isPm ? 'PM' : 'AM',
    a: isPm ? 'pm' : 'am',
  };

  return format.replace(FORMAT_TOKEN_REGEX, (match, escaped: string | undefined) => {
    if (escaped !== undefined) {
      return escaped;
    }
    return tokens[match] ?? match;
  });
}

function assertFormatString(format: string): void {
  if (typeof format !== 'string') {
    throw new TypeError('Expected "format" to be a string.');
  }
}

/**
 * Formats a date in the local timezone according to a token template string.
 *
 * Supported tokens:
 * - `YYYY`: 4-digit year (`2026`)
 * - `YY`: 2-digit year (`26`)
 * - `MMMM`: Full month name (`December`)
 * - `MMM`: Short month name (`Dec`)
 * - `MM`: 2-digit month (`01`–`12`)
 * - `DD`: 2-digit day of month (`01`–`31`)
 * - `dddd`: Full weekday name (`Friday`)
 * - `ddd`: Short weekday name (`Fri`)
 * - `HH`: 2-digit 24-hour clock (`00`–`23`)
 * - `hh`: 2-digit 12-hour clock (`01`–`12`)
 * - `mm`: 2-digit minutes (`00`–`59`)
 * - `ss`: 2-digit seconds (`00`–`59`)
 * - `SSS`: 3-digit milliseconds (`000`–`999`)
 * - `A` / `a`: Meridiem (`AM`/`PM`, `am`/`pm`)
 * - `[text]`: Escaped literal text (e.g., `'YYYY-MM-DD [at] hh:mm A'`)
 */
export function formatDate(date: DateInput, format: string): string {
  assertFormatString(format);
  const parsed = parseDate(date);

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
    },
    format,
  );
}

/**
 * Formats a date in a specific IANA time zone (e.g., `'UTC'`, `'America/New_York'`, `'Asia/Kolkata'`)
 * using Node's built-in `Intl.DateTimeFormat` with zero external timezone data.
 */
export function formatInTimeZone(date: DateInput, timeZone: string, format: string): string {
  assertFormatString(format);
  if (typeof timeZone !== 'string' || timeZone.trim().length === 0) {
    throw new TypeError('Expected "timeZone" to be a non-empty IANA time zone string.');
  }

  const parsed = parseDate(date);
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hourCycle: 'h23',
  });

  const resolvedParts: Record<string, string> = {};
  for (const part of formatter.formatToParts(parsed)) {
    if (part.type !== 'literal') {
      resolvedParts[part.type] = part.value;
    }
  }

  const rawHours = Number(resolvedParts.hour ?? '0');
  const normalizedHours = rawHours === 24 ? 0 : rawHours;
  const weekdayIndex = FULL_DAYS.indexOf((resolvedParts.weekday ?? 'Sunday') as DayName);

  return applyFormatTokens(
    {
      year: Number(resolvedParts.year ?? '0'),
      month: Number(resolvedParts.month ?? '1'),
      day: Number(resolvedParts.day ?? '1'),
      weekday: weekdayIndex >= 0 ? weekdayIndex : 0,
      hours: normalizedHours,
      minutes: Number(resolvedParts.minute ?? '0'),
      seconds: Number(resolvedParts.second ?? '0'),
      milliseconds: Number(resolvedParts.fractionalSecond ?? '0'),
    },
    format,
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
