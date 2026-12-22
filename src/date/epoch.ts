import { parseDate } from './parse.js';
import { formatInTimeZone, resolveTimeZone, toISOStringWithOffset } from './timezone.js';
import type { AutoEpochUnit, DateInput, EpochFormatOptions, EpochUnit } from './types.js';

const AUTO_SECONDS_THRESHOLD = 1e11;

function parseNumericEpoch(epoch: number | string): number {
  if (typeof epoch === 'number') {
    if (!Number.isFinite(epoch)) {
      throw new RangeError(`Invalid epoch value: ${String(epoch)}.`);
    }
    return epoch;
  }

  if (typeof epoch === 'string') {
    const trimmed = epoch.trim();
    if (trimmed.length === 0) {
      throw new RangeError('Invalid epoch string: input is empty.');
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      throw new RangeError(`Invalid epoch string: "${epoch}".`);
    }
    return parsed;
  }

  throw new TypeError('Expected "epoch" to be a finite number or numeric string.');
}

/**
 * Converts a {@link DateInput} into a Unix epoch timestamp.
 * Defaults to `'seconds'` (POSIX/JWT standard); pass `'milliseconds'` for ms precision.
 */
export function dateToEpoch(date: DateInput = new Date(), unit: EpochUnit = 'seconds'): number {
  const ms = parseDate(date).getTime();
  if (unit === 'seconds') {
    return Math.floor(ms / 1000);
  }
  if (unit === 'milliseconds') {
    return ms;
  }
  const exhaustive: never = unit;
  throw new TypeError(`Unsupported epoch unit: "${String(exhaustive)}".`);
}

/**
 * Returns the Unix epoch timestamp in whole seconds for the given {@link DateInput} (defaults to now).
 */
export function toEpochSeconds(date: DateInput = new Date()): number {
  return dateToEpoch(date, 'seconds');
}

/**
 * Returns the Unix epoch timestamp in milliseconds for the given {@link DateInput} (defaults to now).
 */
export function toEpochMs(date: DateInput = new Date()): number {
  return dateToEpoch(date, 'milliseconds');
}

/**
 * Converts a Unix epoch value (number or numeric string) into a validated `Date` instance.
 *
 * When `unit` is `'auto'` (default), values with `Math.abs(epoch) < 1e11` are treated as seconds
 * and larger magnitudes as milliseconds. Pass `'seconds'` or `'milliseconds'` for explicit control.
 */
export function fromEpoch(epoch: number | string, unit: AutoEpochUnit = 'auto'): Date {
  const numeric = parseNumericEpoch(epoch);
  let ms: number;

  if (unit === 'seconds') {
    ms = numeric * 1000;
  } else if (unit === 'milliseconds') {
    ms = numeric;
  } else if (unit === 'auto') {
    ms = Math.abs(numeric) < AUTO_SECONDS_THRESHOLD ? numeric * 1000 : numeric;
  } else {
    const exhaustive: never = unit;
    throw new TypeError(`Unsupported epoch unit: "${String(exhaustive)}".`);
  }

  const parsed = new Date(ms);
  if (Number.isNaN(parsed.getTime())) {
    throw new RangeError(`Out-of-range epoch value: ${String(epoch)}.`);
  }
  return parsed;
}

/**
 * Converts a Unix epoch (seconds or milliseconds) directly into a formatted timestamp or ISO string,
 * optionally targeting any timezone alias (e.g., `'IST'`, `'UTC'`) or IANA time zone.
 */
export function epochToTimestamp(epoch: number | string, options: EpochFormatOptions = {}): string {
  const date = fromEpoch(epoch, options.unit ?? 'auto');
  const resolvedTz = options.timeZone !== undefined ? resolveTimeZone(options.timeZone) : 'UTC';

  if (options.format !== undefined) {
    return formatInTimeZone(date, resolvedTz, options.format);
  }

  return resolvedTz === 'UTC' ? date.toISOString() : toISOStringWithOffset(date, resolvedTz);
}
