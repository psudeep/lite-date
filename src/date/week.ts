import { addDays } from './arithmetic.js';
import { endOfWeek, startOfDay, startOfMonth, startOfWeek } from './boundaries.js';
import { parseDate } from './parse.js';
import type { DateInput, DateRange, WeekStartDay } from './types.js';

const MS_PER_DAY = 86_400_000;

function assertFiniteInteger(value: number, paramName: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`Expected "${paramName}" to be a finite number.`);
  }
}

function assertValidWeekDay(dayIndex: WeekStartDay, paramName: string): void {
  if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex > 6) {
    throw new RangeError(`Expected "${paramName}" to be an integer between 0 and 6.`);
  }
}

function isWeekendDayIndex(dayIndex: number): boolean {
  return dayIndex === 0 || dayIndex === 6;
}

function isoWeekNumberFromUtcDate(utcDate: Date): number {
  const copy = new Date(utcDate.getTime());
  const isoDay = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - isoDay);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  return Math.ceil(((copy.getTime() - yearStart.getTime()) / MS_PER_DAY + 1) / 7);
}

/**
 * Returns `true` if `date` falls on a weekday (Monday through Friday).
 */
export function isWeekday(date: DateInput = new Date()): boolean {
  return !isWeekendDayIndex(parseDate(date).getDay());
}

/**
 * Returns `true` if `dateA` and `dateB` fall within the same calendar week.
 */
export function isSameWeek(
  dateA: DateInput,
  dateB: DateInput,
  weekStartsOn: WeekStartDay = 0,
): boolean {
  assertValidWeekDay(weekStartsOn, 'weekStartsOn');
  return startOfWeek(dateA, weekStartsOn).getTime() === startOfWeek(dateB, weekStartsOn).getTime();
}

/**
 * Returns an array of all 7 calendar `Date` instances (`00:00:00.000` local time)
 * in the week containing `date`.
 */
export function getWeekDates(date: DateInput = new Date(), weekStartsOn: WeekStartDay = 0): Date[] {
  assertValidWeekDay(weekStartsOn, 'weekStartsOn');
  const weekStart = startOfWeek(date, weekStartsOn);
  const dates: Date[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    dates.push(addDays(weekStart, offset));
  }
  return dates;
}

/**
 * Returns the `{ start, end }` bounds of the week containing `date`.
 */
export function getWeekRange(
  date: DateInput = new Date(),
  weekStartsOn: WeekStartDay = 0,
): DateRange {
  assertValidWeekDay(weekStartsOn, 'weekStartsOn');
  return {
    start: startOfWeek(date, weekStartsOn),
    end: endOfWeek(date, weekStartsOn),
  };
}

/**
 * Returns the 1-based week number within the month (`1`–`6`) for `date`.
 */
export function weekOfMonth(date: DateInput = new Date(), weekStartsOn: WeekStartDay = 0): number {
  assertValidWeekDay(weekStartsOn, 'weekStartsOn');
  const parsed = parseDate(date);
  const firstDay = startOfMonth(parsed);
  const leadingOffset = (firstDay.getDay() - weekStartsOn + 7) % 7;
  return Math.ceil((parsed.getDate() + leadingOffset) / 7);
}

/**
 * Returns the number of ISO 8601 weeks (`52` or `53`) in the given year or date's year.
 */
export function weeksInYear(yearOrDate: number | DateInput = new Date()): number {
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
  return isoWeekNumberFromUtcDate(new Date(Date.UTC(year, 11, 28)));
}

/**
 * Returns a new `Date` with the specified number of business days (Mon–Fri) added,
 * skipping Saturdays and Sundays.
 */
export function addBusinessDays(date: DateInput, days: number): Date {
  assertFiniteInteger(days, 'days');
  const result = parseDate(date);
  let remaining = Math.trunc(days);
  const step = remaining >= 0 ? 1 : -1;
  remaining = Math.abs(remaining);

  while (remaining > 0) {
    result.setDate(result.getDate() + step);
    if (!isWeekendDayIndex(result.getDay())) {
      remaining -= 1;
    }
  }
  return result;
}

/**
 * Returns a new `Date` with the specified number of business days (Mon–Fri) subtracted.
 */
export function subtractBusinessDays(date: DateInput, days: number): Date {
  assertFiniteInteger(days, 'days');
  return addBusinessDays(date, -days);
}

/**
 * Returns the signed count of business days (Mon–Fri) between `dateA` and `dateB` (`dateA - dateB`).
 */
export function diffBusinessDays(dateA: DateInput, dateB: DateInput): number {
  const startA = startOfDay(dateA);
  const startB = startOfDay(dateB);
  if (startA.getTime() === startB.getTime()) {
    return 0;
  }

  const sign = startA.getTime() > startB.getTime() ? 1 : -1;
  const earlier = sign === 1 ? startB : startA;
  const later = sign === 1 ? startA : startB;

  let count = 0;
  const cursor = new Date(earlier.getTime());
  while (cursor.getTime() < later.getTime()) {
    cursor.setDate(cursor.getDate() + 1);
    if (!isWeekendDayIndex(cursor.getDay())) {
      count += 1;
    }
  }

  return count * sign;
}

/**
 * Returns a new `Date` for the next occurrence of `targetDay` (`0` = Sun .. `6` = Sat)
 * strictly after `date`.
 */
export function nextDayOfWeek(date: DateInput, targetDay: WeekStartDay): Date {
  assertValidWeekDay(targetDay, 'targetDay');
  const parsed = parseDate(date);
  const diffDays = (targetDay - parsed.getDay() + 7) % 7 || 7;
  return addDays(parsed, diffDays);
}

/**
 * Returns a new `Date` for the previous occurrence of `targetDay` (`0` = Sun .. `6` = Sat)
 * strictly before `date`.
 */
export function previousDayOfWeek(date: DateInput, targetDay: WeekStartDay): Date {
  assertValidWeekDay(targetDay, 'targetDay');
  const parsed = parseDate(date);
  const diffDays = (parsed.getDay() - targetDay + 7) % 7 || 7;
  return addDays(parsed, -diffDays);
}
