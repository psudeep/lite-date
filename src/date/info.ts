import { getLocaleDictionary } from './locale-cache.js';
import { parseDate } from './parse.js';
import type { DateInput, DayName, Quarter } from './types.js';

const DAYS_OF_WEEK: readonly DayName[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MS_PER_DAY = 86_400_000;

/**
 * Returns the Unix timestamp in milliseconds for the current time (or the given {@link DateInput}).
 */
export function timestamp(date?: DateInput): number {
  return date === undefined ? Date.now() : parseDate(date).getTime();
}

/**
 * Returns the Unix timestamp in whole seconds (POSIX / JWT standard) for the current time
 * or the given {@link DateInput}.
 */
export function unix(date?: DateInput): number {
  return Math.floor(timestamp(date) / 1000);
}

/**
 * Returns the full month name (e.g., `"December"`) for the current time or given {@link DateInput}.
 */
export function month(date?: DateInput, locale = 'default'): string {
  const parsed = date === undefined ? new Date() : parseDate(date);
  return parsed.toLocaleString(locale, { month: 'long' });
}

/**
 * Returns the local UTC offset in hours (e.g., `"+ 5.5"`, `"- 5"`, `"+ 0"`).
 */
export function tzoffset(date?: DateInput): string {
  const parsed = date === undefined ? new Date() : parseDate(date);
  const offsetMinutes = parsed.getTimezoneOffset();
  const offsetHours = Math.abs(offsetMinutes / 60);
  const sign = offsetMinutes <= 0 ? '+' : '-';
  return `${sign} ${offsetHours}`;
}

/**
 * Returns the system's IANA time zone name (e.g., `"UTC"`, `"Asia/Kolkata"`, `"America/New_York"`).
 */
export function timezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Returns the full weekday name for the current time or given {@link DateInput}.
 * Defaults to English {@link DayName} (`"Sunday"`–`"Saturday"`); pass a BCP 47 `locale`
 * (e.g., `'hi-IN'`, `'fr-FR'`, `'es'`) for localized weekday names.
 */
export function day(date?: DateInput): DayName;
export function day(date: DateInput | undefined, locale: string): string;
export function day(date?: DateInput, locale?: string): string {
  const parsed = date === undefined ? new Date() : parseDate(date);
  if (locale !== undefined) {
    const dict = getLocaleDictionary(locale);
    const localized = dict.weekdays.wide[parsed.getDay()];
    if (localized === undefined) {
      throw new RangeError('Unable to resolve day of week for the provided date.');
    }
    return localized;
  }
  const dayName = DAYS_OF_WEEK[parsed.getDay()];
  if (dayName === undefined) {
    throw new RangeError('Unable to resolve day of week for the provided date.');
  }
  return dayName;
}

/**
 * Returns the number of calendar days (`28`, `29`, `30`, or `31`) in the month of `date`.
 */
export function daysInMonth(date: DateInput = new Date()): number {
  const parsed = parseDate(date);
  return new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0).getDate();
}

/**
 * Returns the calendar quarter (`1`, `2`, `3`, or `4`) for `date`.
 */
export function quarter(date: DateInput = new Date()): Quarter {
  const parsed = parseDate(date);
  return (Math.floor(parsed.getMonth() / 3) + 1) as Quarter;
}

/**
 * Returns the 1-based day of the year (`1`–`366`) for `date`.
 */
export function dayOfYear(date: DateInput = new Date()): number {
  const parsed = parseDate(date);
  const startUtc = Date.UTC(parsed.getFullYear(), 0, 1);
  const currentUtc = Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.floor((currentUtc - startUtc) / MS_PER_DAY) + 1;
}

/**
 * Returns the ISO 8601 week number (`1`–`53`) for `date`.
 */
export function weekOfYear(date: DateInput = new Date()): number {
  const parsed = parseDate(date);
  const utcDate = new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()));
  const isoDay = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - isoDay);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate.getTime() - yearStart.getTime()) / MS_PER_DAY + 1) / 7);
}
