import type { DateInput } from './types.js';

const DD_MM_YYYY_REGEX = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const ISO_DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function createValidatedLocalDate(year: number, month: number, dayOfMonth: number): Date {
  const parsed = new Date(year, month - 1, dayOfMonth);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== dayOfMonth
  ) {
    throw new RangeError(`Invalid calendar date: year=${year}, month=${month}, day=${dayOfMonth}.`);
  }
  return parsed;
}

/**
 * Parses a {@link DateInput} into a fresh, validated `Date` instance without mutating the input.
 *
 * Supported formats:
 * - `Date` instance (cloned)
 * - `number` (Unix timestamp in milliseconds)
 * - `string` in `DD/MM/YYYY`, `YYYY-MM-DD`, or any ISO 8601 / `Date.parse`-compatible format
 */
export function parseDate(input: DateInput): Date {
  if (input instanceof Date) {
    const cloned = new Date(input.getTime());
    if (Number.isNaN(cloned.getTime())) {
      throw new RangeError('Invalid Date instance provided.');
    }
    return cloned;
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new RangeError(`Invalid timestamp provided: ${String(input)}.`);
    }
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      throw new RangeError(`Out-of-range timestamp provided: ${String(input)}.`);
    }
    return parsed;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed.length === 0) {
      throw new RangeError('Invalid date string: input is empty.');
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

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new RangeError(`Invalid date string provided: "${input}".`);
    }
    return parsed;
  }

  throw new TypeError('Expected a Date instance, finite timestamp number, or date string.');
}

/**
 * Returns `true` if the value can be parsed into a valid calendar `Date`, `false` otherwise.
 * Never throws.
 */
export function isValidDate(input: unknown): input is DateInput {
  if (!(input instanceof Date) && typeof input !== 'string' && typeof input !== 'number') {
    return false;
  }
  try {
    parseDate(input);
    return true;
  } catch {
    return false;
  }
}
