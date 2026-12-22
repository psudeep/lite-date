import { DateParseError } from './errors.js';
import type { DayName } from './types.js';

const MS_PER_DAY = 86_400_000;

/**
 * Common timezone shorthand aliases mapped to canonical IANA time zone identifiers.
 */
export const TIMEZONE_ALIASES: Readonly<Record<string, string>> = {
  UTC: 'UTC',
  GMT: 'UTC',
  IST: 'Asia/Kolkata',
  EST: 'America/New_York',
  EDT: 'America/New_York',
  CST: 'America/Chicago',
  CDT: 'America/Chicago',
  MST: 'America/Denver',
  MDT: 'America/Denver',
  PST: 'America/Los_Angeles',
  PDT: 'America/Los_Angeles',
  BST: 'Europe/London',
  CET: 'Europe/Paris',
  CEST: 'Europe/Paris',
  GST: 'Asia/Dubai',
  SGT: 'Asia/Singapore',
  JST: 'Asia/Tokyo',
  AEST: 'Australia/Sydney',
  AEDT: 'Australia/Sydney',
};

const FULL_ENGLISH_DAYS: readonly DayName[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const OFFSET_REGEX = /^([+-])(\d{2}):?(\d{2})$/;

export interface ZonedDateParts {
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

/**
 * Validates and resolves a timezone alias (e.g. `'IST'`, `'UTC'`) or IANA identifier
 * (e.g. `'Asia/Kolkata'`, `'America/New_York'`).
 * Throws {@link DateParseError} with code `'INVALID_TIMEZONE'` if invalid.
 */
export function assertValidTimeZone(tz: string): string {
  if (typeof tz !== 'string' || tz.trim().length === 0) {
    throw new DateParseError(
      'INVALID_TIMEZONE',
      'Expected "timeZone" to be a non-empty timezone string.',
      { timeZone: tz },
    );
  }

  const trimmed = tz.trim();
  const alias = TIMEZONE_ALIASES[trimmed.toUpperCase()];
  const candidate = alias ?? trimmed;

  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate });
  } catch {
    throw new DateParseError('INVALID_TIMEZONE', `Invalid IANA time zone: "${tz}".`, {
      timeZone: tz,
    });
  }

  return candidate;
}

/**
 * Validates a UTC offset string (`'Z'`, `'+05:30'`, `'-04:00'`, `'+0530'`) and returns
 * the signed offset in minutes. Rejects hours `> 23` (e.g. `+24:00`, `+99:00`) and
 * minutes `> 59` (e.g. `+05:60`) with {@link DateParseError} (`'INVALID_OFFSET'`).
 */
export function assertValidOffset(offset: string): number {
  if (typeof offset !== 'string' || offset.trim().length === 0) {
    throw new DateParseError('INVALID_OFFSET', 'Expected a non-empty UTC offset string.', {
      offset,
    });
  }

  const trimmed = offset.trim();
  if (trimmed === 'Z' || trimmed === 'z') {
    return 0;
  }

  const match = OFFSET_REGEX.exec(trimmed);
  if (!match) {
    throw new DateParseError(
      'INVALID_OFFSET',
      `Invalid UTC offset format: "${offset}". Expected Z or ±HH:mm.`,
      { offset },
    );
  }

  const sign = match[1] === '-' ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = Number(match[3]);

  if (hours > 23 || minutes > 59) {
    throw new DateParseError(
      'INVALID_OFFSET',
      `Out-of-range UTC offset: "${offset}". Hours must be 00-23 and minutes 00-59.`,
      { offset, hours, minutes },
    );
  }

  return sign * (hours * 60 + minutes);
}

/**
 * Formats a signed UTC offset in minutes into canonical `±HH:mm` (e.g. `'+05:30'`, `'-05:00'`, `'+00:00'`).
 */
export function formatOffsetMinutes(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absMinutes = Math.abs(offsetMinutes);
  const hours = Math.floor(absMinutes / 60);
  const minutes = absMinutes % 60;
  return `${sign}${pad2(hours)}:${pad2(minutes)}`;
}

/**
 * Computes the ISO 8601 week number (`1`–`53`) for a calendar date.
 */
export function getISOWeekNumber(year: number, month: number, day: number): number {
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const isoDay = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - isoDay);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate.getTime() - yearStart.getTime()) / MS_PER_DAY + 1) / 7);
}

/**
 * Returns the number of ISO 8601 weeks (`52` or `53`) in the given calendar year.
 */
export function getISOWeeksInYear(year: number): 52 | 53 {
  if (!Number.isInteger(year)) {
    throw new DateParseError('INVALID_ISO_WEEK', `Expected an integer year, received: ${year}.`, {
      year,
    });
  }
  return getISOWeekNumber(year, 12, 28) === 53 ? 53 : 52;
}

/**
 * Validates that `week` is a legal ISO 8601 week (`1`..`52` or `53`) for `year`.
 * Throws {@link DateParseError} with code `'INVALID_ISO_WEEK'` otherwise.
 */
export function assertValidISOWeek(year: number, week: number): void {
  const maxWeeks = getISOWeeksInYear(year);
  if (!Number.isInteger(week) || week < 1 || week > maxWeeks) {
    throw new DateParseError(
      'INVALID_ISO_WEEK',
      `Invalid ISO week ${week} for year ${year} (valid range: 1-${maxWeeks}).`,
      { year, week, maxWeeks },
    );
  }
}

/**
 * Asserts that `(year, month, day)` is a valid Gregorian calendar date with no silent rollover
 * (e.g. rejects `2026-02-29`, `2026-02-30`, `2026-04-31`).
 * When `date` is supplied, also verifies the `Date`'s local components match `(year, month, day)`.
 */
export function assertNoCalendarRollover(
  year: number,
  month: number,
  day: number,
  date?: Date,
): void {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new DateParseError(
      'INVALID_CALENDAR_DATE',
      `Invalid calendar date components: year=${year}, month=${month}, day=${day}.`,
      { year, month, day },
    );
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new DateParseError(
      'INVALID_CALENDAR_DATE',
      `Invalid calendar date: year=${year}, month=${month}, day=${day}.`,
      { year, month, day },
    );
  }

  if (date !== undefined) {
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      throw new DateParseError(
        'INVALID_CALENDAR_DATE',
        `Calendar date rollover detected: year=${year}, month=${month}, day=${day}.`,
        { year, month, day },
      );
    }
    return;
  }

  const probe = new Date(0);
  probe.setUTCFullYear(year, month - 1, day);
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new DateParseError(
      'INVALID_CALENDAR_DATE',
      `Invalid calendar date: year=${year}, month=${month}, day=${day}.`,
      { year, month, day },
    );
  }
}

/**
 * Extracts calendar and clock components of `date` in a validated IANA time zone.
 */
export function extractZonedParts(date: Date, ianaTimeZone: string): ZonedDateParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: ianaTimeZone,
    era: 'short',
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

  const resolved: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      resolved[part.type] = part.value;
    }
  }

  const rawYear = Number(resolved.year ?? '0');
  const astronomicalYear = resolved.era === 'BC' ? 1 - rawYear : rawYear;
  const rawHours = Number(resolved.hour ?? '0');
  const weekdayIndex = FULL_ENGLISH_DAYS.indexOf((resolved.weekday ?? 'Sunday') as DayName);

  return {
    year: astronomicalYear,
    month: Number(resolved.month ?? '1'),
    day: Number(resolved.day ?? '1'),
    weekday: weekdayIndex >= 0 ? weekdayIndex : 0,
    hours: rawHours === 24 ? 0 : rawHours,
    minutes: Number(resolved.minute ?? '0'),
    seconds: Number(resolved.second ?? '0'),
    milliseconds: Number(resolved.fractionalSecond ?? '0'),
  };
}

/**
 * Computes the signed UTC offset in minutes for a validated IANA time zone at `date`.
 */
export function getOffsetMinutesForDate(ianaTimeZone: string, date: Date): number {
  const zoned = extractZonedParts(date, ianaTimeZone);

  const asUtc = new Date(0);
  asUtc.setUTCFullYear(zoned.year, zoned.month - 1, zoned.day);
  asUtc.setUTCHours(zoned.hours, zoned.minutes, zoned.seconds, 0);

  const utcWholeSec = new Date(0);
  utcWholeSec.setUTCFullYear(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  utcWholeSec.setUTCHours(date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), 0);

  return Math.round((asUtc.getTime() - utcWholeSec.getTime()) / 60_000);
}

/**
 * Converts validated wall-clock components in `ianaTimeZone` into a UTC-anchored `Date`
 * using a two-pass DST-safe offset resolution.
 */
export function wallClockToZonedDate(
  ianaTimeZone: string,
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
  seconds: number,
  milliseconds: number,
): Date {
  const wallAsUtc = new Date(0);
  wallAsUtc.setUTCFullYear(year, month - 1, day);
  wallAsUtc.setUTCHours(hours, minutes, seconds, milliseconds);
  const wallAsUtcMs = wallAsUtc.getTime();
  const offset1 = getOffsetMinutesForDate(ianaTimeZone, new Date(wallAsUtcMs));
  const guess1 = wallAsUtcMs - offset1 * 60_000;
  const offset2 = getOffsetMinutesForDate(ianaTimeZone, new Date(guess1));
  return new Date(wallAsUtcMs - offset2 * 60_000);
}
