import type { DateParseError } from './errors.js';

/**
 * Accepted date input values across `lite-date` utilities.
 * Supports `Date` instances, Unix epoch milliseconds, ISO 8601 strings,
 * and `DD/MM/YYYY` date strings.
 */
export type DateInput = Date | string | number;

/**
 * Full English weekday name returned by {@link day} when no custom locale is passed.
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
 * Display width for localized month and weekday names.
 */
export type LocaleNameStyle = 'long' | 'short' | 'narrow';

/**
 * Options for locale-aware and timezone-aware {@link formatDate}.
 */
export interface FormatDateOptions {
  /** BCP 47 locale tag (e.g. `'en-US'`, `'hi'`, `'gu'`, `'tr'`, `'ar-SA'`). */
  readonly locale?: string;
  /** Target timezone alias (e.g. `'IST'`, `'UTC'`) or IANA identifier (e.g. `'Asia/Kolkata'`). */
  readonly timeZone?: string;
}

/**
 * Options for locale-aware {@link formatInTimeZone}.
 */
export interface FormatInTimeZoneOptions {
  /** BCP 47 locale tag for localized month, weekday, meridiem, and dayPeriod tokens. */
  readonly locale?: string;
}

/**
 * Options for pattern-based {@link parseDate} and {@link safeParseDate}.
 */
export interface ParseDateOptions {
  /** BCP 47 locale tag matching the formatted input (defaults to `'en-US'`). */
  readonly locale?: string;
  /** Timezone alias or IANA identifier used when no offset token (`XXX`/`xxx`) is in the pattern. */
  readonly timeZone?: string;
  /** Reference date used to fill omitted calendar fields (defaults to `new Date(1970, 0, 1)`). */
  readonly referenceDate?: DateInput;
}

/**
 * Discriminated union returned by {@link safeParseDate}.
 */
export type SafeParseResult =
  | { readonly ok: true; readonly date: Date }
  | { readonly ok: false; readonly error: DateParseError };

/**
 * Options for regional date/time formatting via {@link formatLocaleDate}.
 */
export interface LocaleDateFormatOptions {
  readonly dateStyle?: 'full' | 'long' | 'medium' | 'short';
  readonly timeStyle?: 'full' | 'long' | 'medium' | 'short';
  readonly timeZone?: string;
}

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
  /** Optional BCP 47 locale tag used when `format` is provided. */
  readonly locale?: string;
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
  /** Optional BCP 47 locale tag for localized unit names (e.g. `'hi-IN'`, `'fr-FR'`). */
  readonly locale?: string;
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
  /** Optional BCP 47 locale tag for localized meridiem labels in 12-hour mode. */
  readonly locale?: string;
}

/**
 * Start and end bounds of a date interval.
 */
export interface DateRange {
  readonly start: Date;
  readonly end: Date;
}
