import { pad2 } from './format.js';
import { parseDate } from './parse.js';
import type {
  DateInput,
  DurationParts,
  FormatDurationOptions,
  TimeOfDayOptions,
  TimeParts,
} from './types.js';

const MS_PER_SECOND = 1_000;
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

function assertFiniteMs(value: number, paramName: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`Expected "${paramName}" to be a finite number.`);
  }
}

function assertTimeComponent(
  value: number | undefined,
  max: number,
  name: string,
): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > max) {
    throw new RangeError(`Expected "${name}" to be an integer between 0 and ${max}.`);
  }
  return value;
}

/**
 * Breaks a duration in milliseconds into `{ days, hours, minutes, seconds, milliseconds }`.
 * Handles negative durations by using the absolute magnitude.
 */
export function parseDuration(ms: number): DurationParts {
  assertFiniteMs(ms, 'ms');
  let remaining = Math.abs(Math.trunc(ms));

  const days = Math.floor(remaining / MS_PER_DAY);
  remaining %= MS_PER_DAY;
  const hours = Math.floor(remaining / MS_PER_HOUR);
  remaining %= MS_PER_HOUR;
  const minutes = Math.floor(remaining / MS_PER_MINUTE);
  remaining %= MS_PER_MINUTE;
  const seconds = Math.floor(remaining / MS_PER_SECOND);
  const milliseconds = remaining % MS_PER_SECOND;

  return { days, hours, minutes, seconds, milliseconds };
}

/**
 * Formats a duration in milliseconds as a readable string:
 * - `'short'` (default): `'1d 2h 3m 4s'`
 * - `'long'`: `'1 day, 2 hours, 3 minutes, 4 seconds'`
 * - `'clock'`: `'26:03:04'` (`HH:mm:ss` with total hours)
 */
export function formatDuration(ms: number, options: FormatDurationOptions = {}): string {
  assertFiniteMs(ms, 'ms');
  const style = options.style ?? 'short';
  const sign = ms < 0 ? '-' : '';
  const parts = parseDuration(ms);

  if (style === 'clock') {
    const totalHours = parts.days * 24 + parts.hours;
    return `${sign}${pad2(totalHours)}:${pad2(parts.minutes)}:${pad2(parts.seconds)}`;
  }

  if (style === 'short') {
    const segments: string[] = [];
    if (parts.days > 0) segments.push(`${parts.days}d`);
    if (parts.hours > 0) segments.push(`${parts.hours}h`);
    if (parts.minutes > 0) segments.push(`${parts.minutes}m`);
    if (parts.seconds > 0) segments.push(`${parts.seconds}s`);
    if (segments.length === 0) {
      return parts.milliseconds > 0 ? `${sign}${parts.milliseconds}ms` : '0s';
    }
    return `${sign}${segments.join(' ')}`;
  }

  if (style === 'long') {
    const pluralize = (value: number, singular: string): string =>
      `${value} ${value === 1 ? singular : `${singular}s`}`;
    const segments: string[] = [];
    if (parts.days > 0) segments.push(pluralize(parts.days, 'day'));
    if (parts.hours > 0) segments.push(pluralize(parts.hours, 'hour'));
    if (parts.minutes > 0) segments.push(pluralize(parts.minutes, 'minute'));
    if (parts.seconds > 0) segments.push(pluralize(parts.seconds, 'second'));
    if (segments.length === 0) {
      return parts.milliseconds > 0
        ? `${sign}${pluralize(parts.milliseconds, 'millisecond')}`
        : '0 seconds';
    }
    return `${sign}${segments.join(', ')}`;
  }

  const exhaustive: never = style;
  throw new TypeError(`Unsupported duration style: "${String(exhaustive)}".`);
}

/**
 * Converts partial duration units into total milliseconds (e.g., `{ hours: 2, minutes: 30 }` -> `9000000`).
 */
export function toMilliseconds(parts: Partial<DurationParts>): number {
  const days = parts.days ?? 0;
  const hours = parts.hours ?? 0;
  const minutes = parts.minutes ?? 0;
  const seconds = parts.seconds ?? 0;
  const milliseconds = parts.milliseconds ?? 0;

  assertFiniteMs(days, 'days');
  assertFiniteMs(hours, 'hours');
  assertFiniteMs(minutes, 'minutes');
  assertFiniteMs(seconds, 'seconds');
  assertFiniteMs(milliseconds, 'milliseconds');

  return (
    days * MS_PER_DAY +
    hours * MS_PER_HOUR +
    minutes * MS_PER_MINUTE +
    seconds * MS_PER_SECOND +
    milliseconds
  );
}

/**
 * Converts partial duration units into total seconds (e.g., `{ days: 7 }` -> `604800`).
 */
export function toSeconds(parts: Partial<DurationParts>): number {
  return toMilliseconds(parts) / MS_PER_SECOND;
}

/**
 * Returns the formatted local clock time for `date` (e.g., `'12:45:29'` or `'12:45 PM'`).
 */
export function timeOfDay(date: DateInput = new Date(), options: TimeOfDayOptions = {}): string {
  const parsed = parseDate(date);
  const hour12 = options.hour12 ?? false;
  const includeSeconds = options.includeSeconds ?? !hour12;

  const rawHours = parsed.getHours();
  const minutes = pad2(parsed.getMinutes());
  const seconds = pad2(parsed.getSeconds());

  if (hour12) {
    const h12 = pad2(rawHours % 12 === 0 ? 12 : rawHours % 12);
    const meridiem = rawHours >= 12 ? 'PM' : 'AM';
    return includeSeconds
      ? `${h12}:${minutes}:${seconds} ${meridiem}`
      : `${h12}:${minutes} ${meridiem}`;
  }

  const h24 = pad2(rawHours);
  return includeSeconds ? `${h24}:${minutes}:${seconds}` : `${h24}:${minutes}`;
}

/**
 * Returns a new `Date` with the specified local clock time components updated without mutating the input.
 */
export function setTime(date: DateInput, time: TimeParts): Date {
  const next = parseDate(date);
  const hours = assertTimeComponent(time.hours, 23, 'hours');
  const minutes = assertTimeComponent(time.minutes, 59, 'minutes');
  const seconds = assertTimeComponent(time.seconds, 59, 'seconds');
  const milliseconds = assertTimeComponent(time.milliseconds, 999, 'milliseconds');

  next.setHours(
    hours ?? next.getHours(),
    minutes ?? next.getMinutes(),
    seconds ?? next.getSeconds(),
    milliseconds ?? next.getMilliseconds(),
  );
  return next;
}
