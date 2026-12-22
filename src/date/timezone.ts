import { applyFormatTokens, assertFormatString, pad2, pad3, pad4 } from './format.js';
import { parseDate } from './parse.js';
import type { ConvertTimeZoneOptions, DateInput, FormatInTimeZoneOptions } from './types.js';
import {
  assertNoCalendarRollover,
  assertValidTimeZone,
  extractZonedParts,
  formatOffsetMinutes,
  getOffsetMinutesForDate,
  TIMEZONE_ALIASES,
  wallClockToZonedDate,
} from './validators.js';

export { TIMEZONE_ALIASES };

const EXPLICIT_OFFSET_REGEX = /(?:[zZ]|[+-]\d{2}:?\d{2})$/;
const ISO_WALL_CLOCK_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;
const DMY_WALL_CLOCK_REGEX =
  /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;

function validateWallClockParts(
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
  seconds: number,
  milliseconds: number,
): void {
  assertNoCalendarRollover(year, month, day);
  if (hours > 23 || minutes > 59 || seconds > 59 || milliseconds > 999) {
    throw new RangeError(
      `Invalid time components: ${hours}:${minutes}:${seconds}.${milliseconds}.`,
    );
  }
}

/**
 * Resolves a timezone shorthand (e.g., `'IST'`, `'UTC'`, `'EST'`) or IANA identifier
 * (e.g., `'Asia/Kolkata'`, `'America/New_York'`) to a validated IANA time zone name.
 */
export function resolveTimeZone(timeZone: string): string {
  if (typeof timeZone !== 'string' || timeZone.trim().length === 0) {
    throw new TypeError('Expected "timeZone" to be a non-empty timezone string.');
  }
  return assertValidTimeZone(timeZone);
}

/**
 * Returns `true` if the given string is a supported timezone alias or valid IANA time zone.
 * Never throws.
 */
export function isValidTimeZone(timeZone: unknown): timeZone is string {
  if (typeof timeZone !== 'string' || timeZone.trim().length === 0) {
    return false;
  }
  try {
    assertValidTimeZone(timeZone);
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the signed UTC offset in minutes for a given timezone at `date` (DST-aware).
 * Positive east of UTC (e.g., `+330` for `'IST'`), negative west of UTC (e.g., `-300` for winter `'EST'`).
 */
export function getTimeZoneOffsetMinutes(timeZone: string, date: DateInput = new Date()): number {
  const iana = resolveTimeZone(timeZone);
  return getOffsetMinutesForDate(iana, parseDate(date));
}

/**
 * Returns the canonical ISO 8601 UTC offset string for a timezone at `date` (e.g., `'+05:30'`, `'-05:00'`, `'+00:00'`).
 */
export function getTimeZoneOffset(timeZone: string, date: DateInput = new Date()): string {
  return formatOffsetMinutes(getTimeZoneOffsetMinutes(timeZone, date));
}

/**
 * Returns `true` if Daylight Saving Time (DST) is active for `date` in `timeZone`
 * (defaults to the runtime's local timezone). Works for both Northern and Southern hemispheres,
 * and returns `false` for zones that do not observe DST (e.g., `'UTC'`, `'IST'`, `'JST'`).
 */
export function isDST(
  date: DateInput = new Date(),
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): boolean {
  const iana = resolveTimeZone(timeZone);
  const parsed = parseDate(date);
  const year = extractZonedParts(parsed, iana).year;

  const jan = new Date(0);
  jan.setUTCFullYear(year, 0, 1);
  const jul = new Date(0);
  jul.setUTCFullYear(year, 6, 1);

  const janOffset = getOffsetMinutesForDate(iana, jan);
  const julOffset = getOffsetMinutesForDate(iana, jul);
  if (janOffset === julOffset) {
    return false;
  }

  const standardOffset = Math.min(janOffset, julOffset);
  return getOffsetMinutesForDate(iana, parsed) > standardOffset;
}

/**
 * Formats a date in a specific timezone alias (e.g., `'IST'`, `'UTC'`, `'EST'`) or IANA time zone
 * (e.g., `'Asia/Kolkata'`, `'America/New_York'`) using Node's built-in `Intl.DateTimeFormat`.
 */
export function formatInTimeZone(
  date: DateInput,
  timeZone: string,
  format: string,
  options: FormatInTimeZoneOptions = {},
): string {
  assertFormatString(format);
  const iana = resolveTimeZone(timeZone);
  const parsed = parseDate(date);
  const parts = extractZonedParts(parsed, iana);
  const offsetMinutes = getOffsetMinutesForDate(iana, parsed);
  return applyFormatTokens({ ...parts, offsetMinutes }, format, options.locale);
}

/**
 * Parses a wall-clock date/time string (e.g., `'2026-12-22 12:45:29'` or `'22/12/2026 12:45:29'`)
 * as being in the specified source `timeZone`, returning the exact UTC-anchored `Date` instance.
 * If the string already includes an explicit offset (`Z` or `±HH:mm`), that offset is respected.
 */
export function parseInTimeZone(dateString: string, timeZone: string): Date {
  if (typeof dateString !== 'string' || dateString.trim().length === 0) {
    throw new TypeError('Expected "dateString" to be a non-empty string.');
  }

  const iana = resolveTimeZone(timeZone);
  const trimmed = dateString.trim();

  if (EXPLICIT_OFFSET_REGEX.test(trimmed)) {
    return parseDate(trimmed);
  }

  let year: number;
  let month: number;
  let day: number;
  let hours: number;
  let minutes: number;
  let seconds: number;
  let milliseconds: number;

  const isoMatch = ISO_WALL_CLOCK_REGEX.exec(trimmed);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
    hours = Number(isoMatch[4] ?? '0');
    minutes = Number(isoMatch[5] ?? '0');
    seconds = Number(isoMatch[6] ?? '0');
    milliseconds = Number((isoMatch[7] ?? '0').padEnd(3, '0'));
  } else {
    const dmyMatch = DMY_WALL_CLOCK_REGEX.exec(trimmed);
    if (!dmyMatch) {
      throw new RangeError(
        `Unable to parse wall-clock date "${dateString}". Expected YYYY-MM-DD[ HH:mm[:ss[.SSS]]] or DD/MM/YYYY[ HH:mm[:ss[.SSS]]].`,
      );
    }
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
    hours = Number(dmyMatch[4] ?? '0');
    minutes = Number(dmyMatch[5] ?? '0');
    seconds = Number(dmyMatch[6] ?? '0');
    milliseconds = Number((dmyMatch[7] ?? '0').padEnd(3, '0'));
  }

  validateWallClockParts(year, month, day, hours, minutes, seconds, milliseconds);
  return wallClockToZonedDate(iana, year, month, day, hours, minutes, seconds, milliseconds);
}

/**
 * Formats a date as an ISO 8601 / RFC 3339 string with an explicit timezone offset
 * (e.g., `'2026-12-22T12:45:29.000+05:30'`). Defaults to the runtime's local timezone.
 */
export function toISOStringWithOffset(
  date: DateInput = new Date(),
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): string {
  const iana = resolveTimeZone(timeZone);
  const parsed = parseDate(date);
  const parts = extractZonedParts(parsed, iana);
  const offset = formatOffsetMinutes(getOffsetMinutesForDate(iana, parsed));

  return (
    `${pad4(parts.year)}-${pad2(parts.month)}-${pad2(parts.day)}` +
    `T${pad2(parts.hours)}:${pad2(parts.minutes)}:${pad2(parts.seconds)}.${pad3(parts.milliseconds)}` +
    offset
  );
}

/**
 * Converts a date or wall-clock string into a target timezone (alias or IANA identifier).
 * Pass `options.fromTimeZone` when `date` is a wall-clock string without an offset.
 * Pass `options.format` for custom formatting; otherwise returns ISO 8601 (`Z` for UTC, `±HH:mm` for other zones).
 */
export function convertTimeZone(
  date: DateInput,
  toTimeZone: string,
  options: ConvertTimeZoneOptions = {},
): string {
  const targetIana = resolveTimeZone(toTimeZone);
  const parsed =
    typeof date === 'string' && options.fromTimeZone !== undefined
      ? parseInTimeZone(date, options.fromTimeZone)
      : parseDate(date);

  if (options.format !== undefined) {
    return formatInTimeZone(
      parsed,
      targetIana,
      options.format,
      options.locale !== undefined ? { locale: options.locale } : {},
    );
  }

  return targetIana === 'UTC' ? parsed.toISOString() : toISOStringWithOffset(parsed, targetIana);
}

/**
 * Converts a date or UTC wall-clock string into Indian Standard Time (`IST` / `Asia/Kolkata`, `+05:30`).
 */
export function utcToIST(date: DateInput = new Date(), format?: string): string {
  return convertTimeZone(date, 'IST', {
    fromTimeZone: 'UTC',
    ...(format !== undefined ? { format } : {}),
  });
}

/**
 * Converts a date or IST wall-clock string (`Asia/Kolkata`, `+05:30`) into UTC.
 */
export function istToUTC(date: DateInput, format?: string): string {
  return convertTimeZone(date, 'UTC', {
    fromTimeZone: 'IST',
    ...(format !== undefined ? { format } : {}),
  });
}

/**
 * Formats any date instant in Indian Standard Time (`IST` / `Asia/Kolkata`, `+05:30`).
 */
export function toIST(date: DateInput = new Date(), format?: string): string {
  return convertTimeZone(date, 'IST', format !== undefined ? { format } : {});
}

/**
 * Formats any date instant in UTC (ISO 8601 `Z` by default, or custom `format`).
 */
export function toUTC(date: DateInput = new Date(), format?: string): string {
  return convertTimeZone(date, 'UTC', format !== undefined ? { format } : {});
}
