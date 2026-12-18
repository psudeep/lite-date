/**
 * Accepted date input values across `lite-date` utilities.
 * Supports `Date` instances, Unix epoch milliseconds, ISO 8601 strings,
 * and `DD/MM/YYYY` date strings.
 */
export type DateInput = Date | string | number;

/**
 * Full English weekday name returned by {@link day}.
 */
export type DayName =
  'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

/**
 * Calendar/time units supported by arithmetic and diff utilities.
 */
export type DateUnit =
  'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years';

/**
 * Day index for start of week: `0` = Sunday, `1` = Monday, ..., `6` = Saturday.
 */
export type WeekStartDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Calendar quarter (`1` through `4`).
 */
export type Quarter = 1 | 2 | 3 | 4;
