import { parseDate } from './parse.js';
import type { DateInput, DateUnit } from './types.js';

const MS_PER_SECOND = 1_000;
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const DAYS_PER_WEEK = 7;

function assertFiniteNumber(value: number, paramName: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`Expected "${paramName}" to be a finite number.`);
  }
}

function getDaysInYearMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Returns a new `Date` with the specified number of seconds added.
 */
export function addSeconds(date: DateInput, seconds: number): Date {
  assertFiniteNumber(seconds, 'seconds');
  return new Date(parseDate(date).getTime() + seconds * MS_PER_SECOND);
}

/**
 * Returns a new `Date` with the specified number of seconds subtracted.
 */
export function subtractSeconds(date: DateInput, seconds: number): Date {
  assertFiniteNumber(seconds, 'seconds');
  return addSeconds(date, -seconds);
}

/**
 * Returns a new `Date` with the specified number of minutes added.
 */
export function addMinutes(date: DateInput, minutes: number): Date {
  assertFiniteNumber(minutes, 'minutes');
  return new Date(parseDate(date).getTime() + minutes * MS_PER_MINUTE);
}

/**
 * Returns a new `Date` with the specified number of minutes subtracted.
 */
export function subtractMinutes(date: DateInput, minutes: number): Date {
  assertFiniteNumber(minutes, 'minutes');
  return addMinutes(date, -minutes);
}

/**
 * Returns a new `Date` with the specified number of hours added.
 */
export function addHours(date: DateInput, hours: number): Date {
  assertFiniteNumber(hours, 'hours');
  return new Date(parseDate(date).getTime() + hours * MS_PER_HOUR);
}

/**
 * Returns a new `Date` with the specified number of hours subtracted.
 */
export function subtractHours(date: DateInput, hours: number): Date {
  assertFiniteNumber(hours, 'hours');
  return addHours(date, -hours);
}

/**
 * Returns a new `Date` with the specified number of calendar days added.
 * Does not mutate the input `Date`.
 */
export function addDays(date: DateInput, days: number): Date {
  assertFiniteNumber(days, 'days');
  const next = parseDate(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * Returns a new `Date` with the specified number of calendar days subtracted.
 * Does not mutate the input `Date`.
 */
export function subtractDays(date: DateInput, days: number): Date {
  assertFiniteNumber(days, 'days');
  return addDays(date, -days);
}

/**
 * Returns a new `Date` with the specified number of weeks added.
 */
export function addWeeks(date: DateInput, weeks: number): Date {
  assertFiniteNumber(weeks, 'weeks');
  return addDays(date, weeks * DAYS_PER_WEEK);
}

/**
 * Returns a new `Date` with the specified number of weeks subtracted.
 */
export function subtractWeeks(date: DateInput, weeks: number): Date {
  assertFiniteNumber(weeks, 'weeks');
  return addWeeks(date, -weeks);
}

/**
 * Returns a new `Date` with the specified number of calendar months added.
 * Clamps end-of-month dates to the last valid day of the target month
 * (e.g., Jan 31 + 1 month -> Feb 28 or Feb 29).
 */
export function addMonths(date: DateInput, months: number): Date {
  assertFiniteNumber(months, 'months');
  const next = parseDate(date);
  const originalDay = next.getDate();

  next.setDate(1);
  next.setMonth(next.getMonth() + months);

  const maxDay = getDaysInYearMonth(next.getFullYear(), next.getMonth());
  next.setDate(Math.min(originalDay, maxDay));
  return next;
}

/**
 * Returns a new `Date` with the specified number of calendar months subtracted.
 */
export function subtractMonths(date: DateInput, months: number): Date {
  assertFiniteNumber(months, 'months');
  return addMonths(date, -months);
}

/**
 * Returns a new `Date` with the specified number of calendar years added.
 * Clamps leap days cleanly (e.g., Feb 29, 2024 + 1 year -> Feb 28, 2025).
 */
export function addYears(date: DateInput, years: number): Date {
  assertFiniteNumber(years, 'years');
  return addMonths(date, years * 12);
}

/**
 * Returns a new `Date` with the specified number of calendar years subtracted.
 */
export function subtractYears(date: DateInput, years: number): Date {
  assertFiniteNumber(years, 'years');
  return addYears(date, -years);
}

/**
 * Generic date addition helper supporting all {@link DateUnit} values.
 */
export function add(date: DateInput, amount: number, unit: DateUnit): Date {
  assertFiniteNumber(amount, 'amount');
  switch (unit) {
    case 'milliseconds':
      return new Date(parseDate(date).getTime() + amount);
    case 'seconds':
      return addSeconds(date, amount);
    case 'minutes':
      return addMinutes(date, amount);
    case 'hours':
      return addHours(date, amount);
    case 'days':
      return addDays(date, amount);
    case 'weeks':
      return addWeeks(date, amount);
    case 'months':
      return addMonths(date, amount);
    case 'years':
      return addYears(date, amount);
    default: {
      const exhaustive: never = unit;
      throw new TypeError(`Unsupported date unit: "${String(exhaustive)}".`);
    }
  }
}

/**
 * Generic date subtraction helper supporting all {@link DateUnit} values.
 */
export function subtract(date: DateInput, amount: number, unit: DateUnit): Date {
  assertFiniteNumber(amount, 'amount');
  return add(date, -amount, unit);
}
