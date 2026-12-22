import { DateParseError } from './errors.js';
import {
  getLocaleDictionary,
  normalizeLocaleDigits,
  normalizeLocaleText,
  type LookupEntry,
} from './locale-cache.js';
import type { DateInput, ParseDateOptions, SafeParseResult } from './types.js';
import {
  assertNoCalendarRollover,
  assertValidISOWeek,
  assertValidOffset,
  assertValidTimeZone,
  getISOWeekNumber,
  wallClockToZonedDate,
} from './validators.js';

const DD_MM_YYYY_REGEX = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const ISO_DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const STRICT_ISO_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|z|[+-]\d{2}:?\d{2})?)?$/;

const PATTERN_TOKEN_REGEX =
  /\[([^\]]+)\]|YYYY|yyyy|YY|MMMM|MMM|MM|LLLL|LLL|dddd|ddd|DD|dd|EEEE|EEE|HH|hh|mm|ss|SSS|bbbb|b|WW|W|XXX|xxx|GGGGG|GGGG|GGG|GG|G|A|a/g;

const MS_PER_DAY = 86_400_000;

type PatternSegment =
  | { readonly kind: 'literal'; readonly value: string }
  | { readonly kind: 'token'; readonly value: string };

function tokenizePattern(pattern: string): readonly PatternSegment[] {
  const segments: PatternSegment[] = [];
  let lastIndex = 0;
  PATTERN_TOKEN_REGEX.lastIndex = 0;

  let match = PATTERN_TOKEN_REGEX.exec(pattern);
  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'literal', value: pattern.slice(lastIndex, match.index) });
    }
    const escaped = match[1];
    if (escaped !== undefined) {
      segments.push({ kind: 'literal', value: escaped });
    } else {
      segments.push({ kind: 'token', value: match[0] });
    }
    lastIndex = match.index + match[0].length;
    match = PATTERN_TOKEN_REGEX.exec(pattern);
  }

  if (lastIndex < pattern.length) {
    segments.push({ kind: 'literal', value: pattern.slice(lastIndex) });
  }
  return segments;
}

function createValidatedLocalDate(year: number, month: number, dayOfMonth: number): Date {
  const parsed = new Date(year, month - 1, dayOfMonth);
  parsed.setFullYear(year);
  assertNoCalendarRollover(year, month, dayOfMonth, parsed);
  return parsed;
}

function assertClockComponents(
  hours: number,
  minutes: number,
  seconds: number,
  milliseconds: number,
): void {
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds) ||
    !Number.isInteger(milliseconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59 ||
    milliseconds < 0 ||
    milliseconds > 999
  ) {
    throw new DateParseError(
      'INVALID_FORMAT',
      `Invalid time components: ${hours}:${minutes}:${seconds}.${milliseconds}.`,
      { hours, minutes, seconds, milliseconds },
    );
  }
}

function isoWeekToCalendarDate(
  isoYear: number,
  isoWeek: number,
  isoWeekday: number,
): { readonly year: number; readonly month: number; readonly day: number } {
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  jan4.setUTCFullYear(isoYear);
  const jan4IsoDay = jan4.getUTCDay() || 7;
  const week1MondayMs = jan4.getTime() - (jan4IsoDay - 1) * MS_PER_DAY;
  const target = new Date(week1MondayMs + ((isoWeek - 1) * 7 + (isoWeekday - 1)) * MS_PER_DAY);
  return {
    year: target.getUTCFullYear(),
    month: target.getUTCMonth() + 1,
    day: target.getUTCDate(),
  };
}

function matchLongest<T>(
  input: string,
  pos: number,
  entries: readonly LookupEntry<T>[],
): { readonly value: T; readonly normalized: string; readonly length: number } | undefined {
  for (const entry of entries) {
    if (entry.normalized.length > 0 && input.startsWith(entry.normalized, pos)) {
      return {
        value: entry.value,
        normalized: entry.normalized,
        length: entry.normalized.length,
      };
    }
  }
  return undefined;
}

function scanDigits(
  input: string,
  pos: number,
  minDigits: number,
  maxDigits: number,
  token: string,
): { readonly value: number; readonly digits: string; readonly length: number } {
  let end = pos;
  while (end < input.length && end - pos < maxDigits) {
    const code = input.charCodeAt(end);
    if (code < 48 || code > 57) {
      break;
    }
    end += 1;
  }
  const length = end - pos;
  if (length < minDigits) {
    throw new DateParseError(
      'TOKEN_MISMATCH',
      `Expected ${minDigits}..${maxDigits} digits for token "${token}" at position ${pos}.`,
      { token, pos },
    );
  }
  const digits = input.slice(pos, end);
  return { value: Number(digits), digits, length };
}

function parseWithPattern(input: string, pattern: string, options: ParseDateOptions = {}): Date {
  if (typeof input !== 'string') {
    throw new TypeError('Expected "input" to be a string when parsing with a pattern.');
  }
  if (typeof pattern !== 'string' || pattern.length === 0) {
    throw new DateParseError('INVALID_FORMAT', 'Expected "pattern" to be a non-empty string.');
  }

  const locale = options.locale ?? 'en-US';
  const resolvedTimeZone =
    options.timeZone !== undefined ? assertValidTimeZone(options.timeZone) : undefined;
  const dict = getLocaleDictionary(locale);

  const normalizedInput = normalizeLocaleDigits(
    normalizeLocaleText(input, dict.locale),
    dict.locale,
  );
  const segments = tokenizePattern(pattern);

  let pos = 0;
  let year: number | undefined;
  let era: 'bc' | 'ad' | undefined;
  let month: number | undefined;
  let day: number | undefined;
  let weekday: number | undefined;
  let hour24: number | undefined;
  let hour12: number | undefined;
  let minutes = 0;
  let seconds = 0;
  let milliseconds = 0;
  let meridiem: 'am' | 'pm' | undefined;
  let dayPeriodMatch:
    | {
        readonly style: 'short' | 'long';
        readonly normalized: string;
        readonly hours: readonly number[];
      }
    | undefined;
  let isoWeek: number | undefined;
  let offsetMinutes: number | undefined;

  for (const segment of segments) {
    if (segment.kind === 'literal') {
      const expected = normalizeLocaleDigits(
        normalizeLocaleText(segment.value, dict.locale),
        dict.locale,
      );
      if (!normalizedInput.startsWith(expected, pos)) {
        throw new DateParseError(
          'TOKEN_MISMATCH',
          `Literal mismatch at position ${pos}: expected "${segment.value}".`,
          { expected: segment.value, pos, input },
        );
      }
      pos += expected.length;
      continue;
    }

    const token = segment.value;
    switch (token) {
      case 'YYYY':
      case 'yyyy': {
        const scanned = scanDigits(normalizedInput, pos, 4, 4, token);
        year = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'YY': {
        const scanned = scanDigits(normalizedInput, pos, 2, 2, token);
        year = 2000 + scanned.value;
        pos += scanned.length;
        break;
      }
      case 'MM': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        month = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'MMMM':
      case 'LLLL': {
        const matched = matchLongest(normalizedInput, pos, dict.months.wideLookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected wide month name for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        month = matched.value + 1;
        pos += matched.length;
        break;
      }
      case 'MMM':
      case 'LLL': {
        const matched = matchLongest(normalizedInput, pos, dict.months.shortLookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected short month name for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        month = matched.value + 1;
        pos += matched.length;
        break;
      }
      case 'DD':
      case 'dd': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        day = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'dddd':
      case 'EEEE': {
        const matched = matchLongest(normalizedInput, pos, dict.weekdays.wideLookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected wide weekday name for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        weekday = matched.value;
        pos += matched.length;
        break;
      }
      case 'ddd':
      case 'EEE': {
        const matched = matchLongest(normalizedInput, pos, dict.weekdays.shortLookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected short weekday name for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        weekday = matched.value;
        pos += matched.length;
        break;
      }
      case 'HH': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        hour24 = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'hh': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        if (scanned.value < 1 || scanned.value > 12) {
          throw new DateParseError(
            'INVALID_FORMAT',
            `12-hour clock value "${scanned.value}" out of range (1-12).`,
            { token, value: scanned.value },
          );
        }
        hour12 = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'mm': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        minutes = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'ss': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        seconds = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'SSS': {
        const scanned = scanDigits(normalizedInput, pos, 1, 3, token);
        milliseconds = Number(scanned.digits.padEnd(3, '0'));
        pos += scanned.length;
        break;
      }
      case 'A':
      case 'a': {
        const matched = matchLongest(normalizedInput, pos, dict.meridiem.lookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected meridiem (AM/PM) for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        meridiem = matched.value;
        pos += matched.length;
        break;
      }
      case 'b':
      case 'bbbb': {
        const style = token === 'bbbb' ? 'long' : 'short';
        const table = dict.dayPeriods[style];
        const matched = matchLongest(normalizedInput, pos, table.lookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected dayPeriod for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        dayPeriodMatch = { style, normalized: matched.normalized, hours: matched.value };
        pos += matched.length;
        break;
      }
      case 'G':
      case 'GG':
      case 'GGG':
      case 'GGGG':
      case 'GGGGG': {
        const eraStyle = token === 'GGGGG' ? 'narrow' : token === 'GGGG' ? 'long' : 'short';
        const matched = matchLongest(normalizedInput, pos, dict.eras[eraStyle].lookup);
        if (matched === undefined) {
          throw new DateParseError(
            'TOKEN_MISMATCH',
            `Expected era (${eraStyle}) for locale "${dict.locale}" at position ${pos}.`,
            { token, pos, locale: dict.locale },
          );
        }
        era = matched.value;
        pos += matched.length;
        break;
      }
      case 'W':
      case 'WW': {
        const scanned = scanDigits(normalizedInput, pos, 1, 2, token);
        isoWeek = scanned.value;
        pos += scanned.length;
        break;
      }
      case 'XXX':
      case 'xxx': {
        const rest = normalizedInput.slice(pos);
        const offsetMatch = /^(z|[+-]\d{2}:?\d{2})/.exec(rest);
        if (!offsetMatch) {
          throw new DateParseError(
            'INVALID_OFFSET',
            `Expected timezone offset at position ${pos}.`,
            { token, pos },
          );
        }
        const rawOffset = offsetMatch[1] ?? '';
        if (token === 'xxx' && rawOffset === 'z') {
          throw new DateParseError(
            'INVALID_OFFSET',
            'Token "xxx" expects an explicit ±HH:mm offset, not "Z".',
            { token, rawOffset },
          );
        }
        offsetMinutes = assertValidOffset(rawOffset);
        pos += rawOffset.length;
        break;
      }
      default: {
        throw new DateParseError('INVALID_FORMAT', `Unsupported pattern token: "${token}".`, {
          token,
        });
      }
    }
  }

  if (pos !== normalizedInput.length) {
    throw new DateParseError(
      'TOKEN_MISMATCH',
      `Unexpected trailing characters "${normalizedInput.slice(pos)}" at position ${pos}.`,
      { pos, trailing: normalizedInput.slice(pos) },
    );
  }

  // Resolve hours (24h vs 12h + meridiem/dayPeriod)
  let hours = 0;
  if (hour24 !== undefined) {
    hours = hour24;
  } else if (hour12 !== undefined) {
    const amHour = hour12 % 12;
    const pmHour = amHour + 12;
    if (meridiem !== undefined) {
      hours = meridiem === 'pm' ? pmHour : amHour;
    } else if (dayPeriodMatch !== undefined) {
      const amValid = dayPeriodMatch.hours.includes(amHour);
      const pmValid = dayPeriodMatch.hours.includes(pmHour);
      if (amValid && !pmValid) {
        hours = amHour;
      } else if (pmValid && !amValid) {
        hours = pmHour;
      } else if (amValid && pmValid) {
        const table = dict.dayPeriods[dayPeriodMatch.style];
        const slot = minutes === 0 && seconds === 0 ? table.atZeroMinute : table.atNonZeroMinute;
        const amNorm = normalizeLocaleText(slot[amHour] ?? '', dict.locale);
        const pmNorm = normalizeLocaleText(slot[pmHour] ?? '', dict.locale);
        hours =
          pmNorm === dayPeriodMatch.normalized && amNorm !== dayPeriodMatch.normalized
            ? pmHour
            : amHour;
      } else {
        throw new DateParseError(
          'TOKEN_MISMATCH',
          `12-hour value ${hour12} does not match dayPeriod "${dayPeriodMatch.normalized}".`,
          { hour12, dayPeriod: dayPeriodMatch.normalized },
        );
      }
    } else {
      hours = amHour;
    }
  }

  assertClockComponents(hours, minutes, seconds, milliseconds);

  const refDate =
    options.referenceDate !== undefined ? parseDate(options.referenceDate) : new Date(1970, 0, 1);

  let resolvedYear = year ?? refDate.getFullYear();
  if (era !== undefined && year !== undefined) {
    if (year < 1) {
      throw new DateParseError(
        'INVALID_CALENDAR_DATE',
        `Era year must be >= 1, received ${year}.`,
        { year, era },
      );
    }
    resolvedYear = era === 'bc' ? 1 - year : year;
  }
  let resolvedMonth = month;
  let resolvedDay = day;

  if (isoWeek !== undefined) {
    assertValidISOWeek(resolvedYear, isoWeek);
    if (resolvedMonth === undefined && resolvedDay === undefined) {
      const isoWeekday = weekday === undefined ? 1 : weekday === 0 ? 7 : weekday;
      const cal = isoWeekToCalendarDate(resolvedYear, isoWeek, isoWeekday);
      resolvedYear = cal.year;
      resolvedMonth = cal.month;
      resolvedDay = cal.day;
    }
  }

  const finalMonth = resolvedMonth ?? refDate.getMonth() + 1;
  const finalDay = resolvedDay ?? refDate.getDate();

  assertNoCalendarRollover(resolvedYear, finalMonth, finalDay);

  if (isoWeek !== undefined && month !== undefined && day !== undefined) {
    const computedWeek = getISOWeekNumber(resolvedYear, finalMonth, finalDay);
    if (computedWeek !== isoWeek) {
      throw new DateParseError(
        'TOKEN_MISMATCH',
        `ISO week ${isoWeek} does not match calendar date ${resolvedYear}-${finalMonth}-${finalDay} (week ${computedWeek}).`,
        { isoWeek, computedWeek, year: resolvedYear, month: finalMonth, day: finalDay },
      );
    }
  }

  let result: Date;
  if (offsetMinutes !== undefined) {
    const baseUtc = new Date(0);
    baseUtc.setUTCFullYear(resolvedYear, finalMonth - 1, finalDay);
    baseUtc.setUTCHours(hours, minutes, seconds, milliseconds);
    result = new Date(baseUtc.getTime() - offsetMinutes * 60_000);
  } else if (resolvedTimeZone !== undefined) {
    result = wallClockToZonedDate(
      resolvedTimeZone,
      resolvedYear,
      finalMonth,
      finalDay,
      hours,
      minutes,
      seconds,
      milliseconds,
    );
  } else {
    result = new Date(0);
    result.setFullYear(resolvedYear, finalMonth - 1, finalDay);
    result.setHours(hours, minutes, seconds, milliseconds);
    assertNoCalendarRollover(resolvedYear, finalMonth, finalDay, result);
  }

  if (weekday !== undefined && offsetMinutes === undefined && resolvedTimeZone === undefined) {
    if (result.getDay() !== weekday) {
      throw new DateParseError(
        'TOKEN_MISMATCH',
        `Parsed weekday (${weekday}) does not match calendar date (${result.getDay()}).`,
        { expectedWeekday: weekday, actualWeekday: result.getDay() },
      );
    }
  }

  return result;
}

/**
 * Strictly parses an ISO 8601 date or datetime string (`YYYY-MM-DD` or `YYYY-MM-DDTHH:mm[:ss[.SSS]][Z|±HH:mm]`).
 *
 * Unlike native `new Date()`, rejects:
 * - Calendar rollovers (`2026-02-29`, `2026-02-30`, `2026-04-31`) with `INVALID_CALENDAR_DATE`
 * - Invalid timezone offsets (`+24:00`, `-24:00`, `+99:00`, `+05:60`) with `INVALID_OFFSET`
 * - Invalid time components (`24:00:00`, `12:60:00`) or trailing characters with `INVALID_FORMAT`
 */
export function parseISOStrict(input: string): Date {
  if (typeof input !== 'string' || input.trim().length === 0) {
    throw new DateParseError('INVALID_FORMAT', 'Expected a non-empty ISO 8601 string.', { input });
  }

  const trimmed = input.trim();
  const match = STRICT_ISO_REGEX.exec(trimmed);
  if (!match) {
    throw new DateParseError('INVALID_FORMAT', `Invalid ISO 8601 string: "${input}".`, { input });
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  assertNoCalendarRollover(year, month, day);

  const hasTime = match[4] !== undefined;
  if (!hasTime) {
    return createValidatedLocalDate(year, month, day);
  }

  const hours = Number(match[4]);
  const minutes = Number(match[5]);
  const seconds = Number(match[6] ?? '0');
  const rawFraction = match[7] ?? '0';
  const milliseconds = Number(rawFraction.slice(0, 3).padEnd(3, '0'));
  assertClockComponents(hours, minutes, seconds, milliseconds);

  const offsetToken = match[8];
  if (offsetToken !== undefined) {
    const offsetMinutes = assertValidOffset(offsetToken);
    const utcMs =
      Date.UTC(year, month - 1, day, hours, minutes, seconds, milliseconds) -
      offsetMinutes * 60_000;
    return new Date(utcMs);
  }

  const localDate = new Date(year, month - 1, day, hours, minutes, seconds, milliseconds);
  localDate.setFullYear(year);
  assertNoCalendarRollover(year, month, day, localDate);
  return localDate;
}

/**
 * Parses a {@link DateInput} into a fresh, validated `Date` instance without mutating the input.
 *
 * When `pattern` is provided, performs strict, locale-aware round-trip parsing using the cached
 * native `Intl` dictionary for `options.locale`.
 */
export function parseDate(input: DateInput): Date;
export function parseDate(input: string, pattern: string, options?: ParseDateOptions): Date;
export function parseDate(input: DateInput, pattern?: string, options?: ParseDateOptions): Date {
  if (pattern !== undefined) {
    if (typeof input !== 'string') {
      throw new TypeError('Expected "input" to be a string when parsing with a pattern.');
    }
    return parseWithPattern(input, pattern, options);
  }

  if (input instanceof Date) {
    const cloned = new Date(input.getTime());
    if (Number.isNaN(cloned.getTime())) {
      throw new DateParseError('INVALID_CALENDAR_DATE', 'Invalid Date instance provided.');
    }
    return cloned;
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new DateParseError('INVALID_FORMAT', `Invalid timestamp provided: ${String(input)}.`);
    }
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      throw new DateParseError(
        'INVALID_FORMAT',
        `Out-of-range timestamp provided: ${String(input)}.`,
      );
    }
    return parsed;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed.length === 0) {
      throw new DateParseError('INVALID_FORMAT', 'Invalid date string: input is empty.');
    }

    const dmyMatch = DD_MM_YYYY_REGEX.exec(trimmed);
    if (dmyMatch) {
      const dayOfMonth = Number(dmyMatch[1]);
      const monthNumber = Number(dmyMatch[2]);
      const year = Number(dmyMatch[3]);
      return createValidatedLocalDate(year, monthNumber, dayOfMonth);
    }

    const isoDateOnlyMatch = ISO_DATE_ONLY_REGEX.exec(trimmed);
    if (isoDateOnlyMatch) {
      const year = Number(isoDateOnlyMatch[1]);
      const monthNumber = Number(isoDateOnlyMatch[2]);
      const dayOfMonth = Number(isoDateOnlyMatch[3]);
      return createValidatedLocalDate(year, monthNumber, dayOfMonth);
    }

    if (STRICT_ISO_REGEX.test(trimmed)) {
      return parseISOStrict(trimmed);
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new DateParseError('INVALID_FORMAT', `Invalid date string provided: "${input}".`);
    }
    return parsed;
  }

  throw new TypeError('Expected a Date instance, finite timestamp number, or date string.');
}

/**
 * Non-throwing counterpart to {@link parseDate}. Returns `{ ok: true, date }` on success
 * or `{ ok: false, error: DateParseError }` on failure.
 */
export function safeParseDate(input: DateInput): SafeParseResult;
export function safeParseDate(
  input: string,
  pattern: string,
  options?: ParseDateOptions,
): SafeParseResult;
export function safeParseDate(
  input: DateInput,
  pattern?: string,
  options?: ParseDateOptions,
): SafeParseResult {
  try {
    const date =
      pattern !== undefined ? parseDate(input as string, pattern, options) : parseDate(input);
    return { ok: true, date };
  } catch (err) {
    if (err instanceof DateParseError) {
      return { ok: false, error: err };
    }
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: new DateParseError('INVALID_FORMAT', message) };
  }
}

/**
 * Returns `true` if the value can be parsed into a valid calendar `Date`, `false` otherwise.
 * Never throws.
 */
export function isValidDate(input: unknown): input is DateInput {
  if (!(input instanceof Date) && typeof input !== 'string' && typeof input !== 'number') {
    return false;
  }
  return safeParseDate(input).ok;
}
