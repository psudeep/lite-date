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

/**
 * Explicit Unix epoch precision unit.
 */
export type EpochUnit = 'seconds' | 'milliseconds';

/**
 * Unix epoch precision unit supporting automatic seconds-vs-milliseconds detection.
 */
export type AutoEpochUnit = 'auto' | EpochUnit;

/**
 * Options for formatting an epoch timestamp via {@link epochToTimestamp}.
 */
export interface EpochFormatOptions {
  /** Format token string (e.g., `'YYYY-MM-DD HH:mm:ss'`). Defaults to ISO 8601 output. */
  readonly format?: string;
  /** Target timezone alias (e.g., `'IST'`, `'UTC'`) or IANA identifier (e.g., `'Asia/Kolkata'`). */
  readonly timeZone?: string;
  /** Epoch precision (`'auto'`, `'seconds'`, or `'milliseconds'`). Defaults to `'auto'`. */
  readonly unit?: AutoEpochUnit;
}

/**
 * Options for timezone conversion via {@link convertTimeZone}.
 */
export interface ConvertTimeZoneOptions {
  /** Source timezone used when interpreting wall-clock strings without an explicit offset. */
  readonly fromTimeZone?: string;
  /** Optional output token format. Defaults to ISO 8601 (UTC `Z` or explicit `±HH:mm` offset). */
  readonly format?: string;
}

/**
 * Broken-down duration components returned by {@link parseDuration}.
 */
export interface DurationParts {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly milliseconds: number;
}

/**
 * Formatting style for {@link formatDuration}.
 */
export type DurationStyle = 'short' | 'long' | 'clock';

/**
 * Options for {@link formatDuration}.
 */
export interface FormatDurationOptions {
  readonly style?: DurationStyle;
}

/**
 * Clock components accepted by {@link setTime}.
 */
export interface TimeParts {
  readonly hours?: number;
  readonly minutes?: number;
  readonly seconds?: number;
  readonly milliseconds?: number;
}

/**
 * Options for {@link timeOfDay}.
 */
export interface TimeOfDayOptions {
  readonly hour12?: boolean;
  readonly includeSeconds?: boolean;
}

/**
 * Start and end bounds of a date interval.
 */
export interface DateRange {
  readonly start: Date;
  readonly end: Date;
}
