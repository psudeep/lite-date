import { addDays, addMonths, subtractDays } from './arithmetic.js';
import { parseDate } from './parse.js';
import type { DateInput, DateUnit } from './types.js';

const MS_PER_SECOND = 1_000;
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;
const MS_PER_WEEK = 604_800_000;

function monthDiff(a: Date, b: Date): number {
  const wholeMonths = (a.getFullYear() - b.getFullYear()) * 12 + (a.getMonth() - b.getMonth());
  const anchor = addMonths(b, wholeMonths);

  if (wholeMonths > 0 && a.getTime() < anchor.getTime()) {
    return wholeMonths - 1;
  }
  if (wholeMonths < 0 && a.getTime() > anchor.getTime()) {
    return wholeMonths + 1;
  }
  return wholeMonths;
}

/**
 * Calculates the signed difference `dateA - dateB` in the requested {@link DateUnit}
 * (truncated toward zero). Positive when `dateA` is after `dateB`, negative when before.
 */
export function diff(dateA: DateInput, dateB: DateInput, unit: DateUnit = 'milliseconds'): number {
  const a = parseDate(dateA);
  const b = parseDate(dateB);
  const deltaMs = a.getTime() - b.getTime();

  switch (unit) {
    case 'milliseconds':
      return deltaMs;
    case 'seconds':
      return Math.trunc(deltaMs / MS_PER_SECOND);
    case 'minutes':
      return Math.trunc(deltaMs / MS_PER_MINUTE);
    case 'hours':
      return Math.trunc(deltaMs / MS_PER_HOUR);
    case 'days':
      return Math.trunc(deltaMs / MS_PER_DAY);
    case 'weeks':
      return Math.trunc(deltaMs / MS_PER_WEEK);
    case 'months':
      return monthDiff(a, b);
    case 'years':
      return Math.trunc(monthDiff(a, b) / 12);
    default: {
      const exhaustive: never = unit;
      throw new TypeError(`Unsupported diff unit: "${String(exhaustive)}".`);
    }
  }
}

/**
 * Returns `true` if `dateA` occurs strictly before `dateB`.
 */
export function isBefore(dateA: DateInput, dateB: DateInput): boolean {
  return parseDate(dateA).getTime() < parseDate(dateB).getTime();
}

/**
 * Returns `true` if `dateA` occurs strictly after `dateB`.
 */
export function isAfter(dateA: DateInput, dateB: DateInput): boolean {
  return parseDate(dateA).getTime() > parseDate(dateB).getTime();
}

/**
 * Returns `true` if `dateA` and `dateB` fall on the same local calendar day.
 */
export function isSameDay(dateA: DateInput, dateB: DateInput): boolean {
  const a = parseDate(dateA);
  const b = parseDate(dateB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Returns `true` if `dateA` and `dateB` fall in the same local calendar month and year.
 */
export function isSameMonth(dateA: DateInput, dateB: DateInput): boolean {
  const a = parseDate(dateA);
  const b = parseDate(dateB);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/**
 * Returns `true` if `dateA` and `dateB` fall in the same local calendar year.
 */
export function isSameYear(dateA: DateInput, dateB: DateInput): boolean {
  return parseDate(dateA).getFullYear() === parseDate(dateB).getFullYear();
}

/**
 * Clamps `date` within the inclusive range `[min, max]`, returning a fresh `Date`.
 */
export function clampDate(date: DateInput, min: DateInput, max: DateInput): Date {
  const parsed = parseDate(date);
  const minD = parseDate(min);
  const maxD = parseDate(max);
  if (minD.getTime() > maxD.getTime()) {
    throw new RangeError('clampDate requires "min" to be less than or equal to "max".');
  }
  if (parsed.getTime() < minD.getTime()) {
    return minD;
  }
  if (parsed.getTime() > maxD.getTime()) {
    return maxD;
  }
  return parsed;
}

/**
 * Returns `true` if `date` falls between `start` and `end`.
 * Set `inclusive` to `false` for exclusive bounds (defaults to `true`).
 */
export function isBetween(
  date: DateInput,
  start: DateInput,
  end: DateInput,
  inclusive = true,
): boolean {
  const t = parseDate(date).getTime();
  const s = parseDate(start).getTime();
  const e = parseDate(end).getTime();
  const lower = Math.min(s, e);
  const upper = Math.max(s, e);
  return inclusive ? t >= lower && t <= upper : t > lower && t < upper;
}

/**
 * Returns `true` if `date` falls on today's local calendar date (or `referenceDate` if provided).
 */
export function isToday(date: DateInput, referenceDate: DateInput = new Date()): boolean {
  return isSameDay(date, referenceDate);
}

/**
 * Returns `true` if `date` falls on yesterday's local calendar date (or relative to `referenceDate`).
 */
export function isYesterday(date: DateInput, referenceDate: DateInput = new Date()): boolean {
  return isSameDay(date, subtractDays(referenceDate, 1));
}

/**
 * Returns `true` if `date` falls on tomorrow's local calendar date (or relative to `referenceDate`).
 */
export function isTomorrow(date: DateInput, referenceDate: DateInput = new Date()): boolean {
  return isSameDay(date, addDays(referenceDate, 1));
}

/**
 * Returns `true` if `date` falls on Saturday or Sunday.
 */
export function isWeekend(date: DateInput = new Date()): boolean {
  const weekday = parseDate(date).getDay();
  return weekday === 0 || weekday === 6;
}

/**
 * Returns `true` if the given year number or date falls in a leap year.
 */
export function isLeapYear(yearOrDate: number | Date | string): boolean {
  let year: number;
  if (
    typeof yearOrDate === 'number' &&
    Number.isInteger(yearOrDate) &&
    yearOrDate >= 0 &&
    yearOrDate <= 9999
  ) {
    year = yearOrDate;
  } else {
    year = parseDate(yearOrDate).getFullYear();
  }
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Returns a fresh `Date` equal to the earliest date among the given inputs.
 */
export function minDate(...dates: readonly DateInput[]): Date {
  const [first, ...rest] = dates;
  if (first === undefined) {
    throw new RangeError('minDate requires at least one date.');
  }
  let earliest = parseDate(first);
  for (const item of rest) {
    const candidate = parseDate(item);
    if (candidate.getTime() < earliest.getTime()) {
      earliest = candidate;
    }
  }
  return earliest;
}

/**
 * Returns a fresh `Date` equal to the latest date among the given inputs.
 */
export function maxDate(...dates: readonly DateInput[]): Date {
  const [first, ...rest] = dates;
  if (first === undefined) {
    throw new RangeError('maxDate requires at least one date.');
  }
  let latest = parseDate(first);
  for (const item of rest) {
    const candidate = parseDate(item);
    if (candidate.getTime() > latest.getTime()) {
      latest = candidate;
    }
  }
  return latest;
}
