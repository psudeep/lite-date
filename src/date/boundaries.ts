import { parseDate } from './parse.js';
import type { DateInput, WeekStartDay } from './types.js';

/**
 * Returns a new `Date` set to `00:00:00.000` local time on the given date.
 */
export function startOfDay(date: DateInput = new Date()): Date {
  const next = parseDate(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

/**
 * Returns a new `Date` set to `23:59:59.999` local time on the given date.
 */
export function endOfDay(date: DateInput = new Date()): Date {
  const next = parseDate(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

/**
 * Returns a new `Date` set to the start (`00:00:00.000`) of the week containing `date`.
 * `weekStartsOn` defaults to `0` (Sunday); pass `1` for Monday (ISO week).
 */
export function startOfWeek(date: DateInput = new Date(), weekStartsOn: WeekStartDay = 0): Date {
  const next = startOfDay(date);
  const currentDay = next.getDay();
  const delta = (currentDay - weekStartsOn + 7) % 7;
  next.setDate(next.getDate() - delta);
  return next;
}

/**
 * Returns a new `Date` set to the end (`23:59:59.999`) of the week containing `date`.
 * `weekStartsOn` defaults to `0` (Sunday); pass `1` for Monday (ISO week).
 */
export function endOfWeek(date: DateInput = new Date(), weekStartsOn: WeekStartDay = 0): Date {
  const next = startOfWeek(date, weekStartsOn);
  next.setDate(next.getDate() + 6);
  next.setHours(23, 59, 59, 999);
  return next;
}

/**
 * Returns a new `Date` set to the first day (`00:00:00.000`) of the month containing `date`.
 */
export function startOfMonth(date: DateInput = new Date()): Date {
  const parsed = parseDate(date);
  return new Date(parsed.getFullYear(), parsed.getMonth(), 1, 0, 0, 0, 0);
}

/**
 * Returns a new `Date` set to the last day (`23:59:59.999`) of the month containing `date`.
 */
export function endOfMonth(date: DateInput = new Date()): Date {
  const parsed = parseDate(date);
  return new Date(parsed.getFullYear(), parsed.getMonth() + 1, 0, 23, 59, 59, 999);
}

/**
 * Returns a new `Date` set to January 1 (`00:00:00.000`) of the year containing `date`.
 */
export function startOfYear(date: DateInput = new Date()): Date {
  const parsed = parseDate(date);
  return new Date(parsed.getFullYear(), 0, 1, 0, 0, 0, 0);
}

/**
 * Returns a new `Date` set to December 31 (`23:59:59.999`) of the year containing `date`.
 */
export function endOfYear(date: DateInput = new Date()): Date {
  const parsed = parseDate(date);
  return new Date(parsed.getFullYear(), 11, 31, 23, 59, 59, 999);
}

/**
 * Returns an array of calendar `Date` instances (`00:00:00.000` local time)
 * for every day from `start` through `end` inclusive.
 */
export function eachDayOfInterval(start: DateInput, end: DateInput): Date[] {
  const startDate = startOfDay(start);
  const endDate = startOfDay(end);
  if (startDate.getTime() > endDate.getTime()) {
    throw new RangeError('eachDayOfInterval requires "start" to be on or before "end".');
  }

  const days: Date[] = [];
  const cursor = new Date(startDate.getTime());
  while (cursor.getTime() <= endDate.getTime()) {
    days.push(new Date(cursor.getTime()));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
