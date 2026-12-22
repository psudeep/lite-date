# Lite Date ⏰

> Fast, **zero-dependency**, lightweight date, time, epoch, and timezone utility library for Node.js and TypeScript — a modern, tree-shakeable alternative to `moment.js`.

[![Node.js LTS](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#features)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](#typescript--es-modules-default-import)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue)](#license)

## Features

- **Zero Runtime Dependencies** — minimal install footprint with zero transitive dependencies, zero hand-maintained locale JSON bundles, and standard Web APIs (`Intl`, `Date`) compatible with Node.js 20+, Bun, Deno, Cloudflare Workers, and modern browsers.
- **Node.js 20, 22, 24 & LTS Support** — tested in CI across Node.js `20.x`, `22.x`, `24.x`, and `lts/*` (`engines.node: ">=20.0.0"`).
- **First-Class Strict TypeScript + Dual CJS & ESM** — `strict: true`, `exactOptionalPropertyTypes: true`, top-of-file default imports (`import litedate from 'lite-date'`), namespace imports, tree-shakeable named imports, legacy `litedate` namespace, and CommonJS `require()`.
- **Locale-Safe Round-Trip (`formatDate` <-> `parseDate`)** — lazily caches native `Intl.DateTimeFormat().formatToParts()` & `Intl.NumberFormat()` dictionaries (months, weekdays, AM/PM, 24h `dayPeriod` noon/midnight, localized digits) with Unicode NFC + `.toLocaleLowerCase(locale)` matching (tested across 15 locales including Turkish `tr`, Gujarati `gu`, Hindi `hi`, Odia `or`, Arabic `ar-SA`, Hebrew `he`, and Central Kurdish `ckb`).
- **Strict Validation with Typed `DateParseError`** — rejects invalid timezone offsets (`+24:00`, `+99:00`, `+05:60`), invalid ISO week `53` (e.g., `2025-W53`), invalid IANA time zones, and calendar rollovers (`2026-02-29`, `2026-02-30`).
- **Complete Everyday Toolkit**:
  - **Strict Parsing & Locale Helpers**: `parseDate(input, pattern?, options?)`, `safeParseDate`, `parseISOStrict`, `DateParseError`, `assertValidTimeZone`, `assertValidOffset`, `assertValidISOWeek`, `getISOWeeksInYear`, `assertNoCalendarRollover`, `formatLocaleDate`, `getMonthNames`, `getWeekdayNames`, `getLocaleWeekStart`, `isValidLocale`.
  - **Epoch <-> Timestamp / Date**: `dateToEpoch`, `toEpochSeconds`, `toEpochMs`, `fromEpoch` (auto-detects seconds vs ms), `epochToTimestamp`.
  - **Timezone Conversions (IST, UTC, EST, PST, IANA & Vice Versa)**: `utcToIST`, `istToUTC`, `toIST`, `toUTC`, `convertTimeZone`, `parseInTimeZone`, `formatInTimeZone`, `toISOStringWithOffset`, `getTimeZoneOffset`, `getTimeZoneOffsetMinutes`, `resolveTimeZone`, `isValidTimeZone`.
  - **Formatting & Relative Time**: `formatDate` (with `[escaped]` literals), `relativeTime`, `now`, `utc`.
  - **Weeks & Business Days**: `isWeekday`, `isSameWeek`, `getWeekDates`, `getWeekRange`, `weekOfMonth`, `weeksInYear`, `addBusinessDays`, `subtractBusinessDays`, `diffBusinessDays`, `nextDayOfWeek`, `previousDayOfWeek`.
  - **Time & Duration**: `parseDuration`, `formatDuration`, `toMilliseconds`, `toSeconds`, `timeOfDay`, `setTime`.
  - **Immutable Arithmetic**: `add`, `subtract`, and `Seconds` / `Minutes` / `Hours` / `Days` / `Weeks` / `Months` / `Years` helpers with end-of-month & leap-day clamping.
  - **Comparisons, Boundaries & Info**: `diff`, `isBefore`, `isAfter`, `isSameDay`, `isSameMonth`, `isSameYear`, `isBetween`, `clampDate`, `eachDayOfInterval`, `startOf*`/`endOf*`, `timestamp`, `unix`, `daysInMonth`, `quarter`, `dayOfYear`, `weekOfYear`.

---

## Requirements

- **Node.js `>= 20.0.0`** (Node 20 LTS, 22 LTS, 24 LTS, and newer LTS releases)

## Installation

```bash
npm install lite-date
```

---

## Usage

### TypeScript / ES Modules (Default Import)

```ts
import litedate from 'lite-date';

// Formatting & parsing
litedate.formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
litedate.formatDate('2026-12-22T18:30:00', 'dddd, MMM DD [at] hh:mm A'); // 'Tuesday, Dec 22 at 06:30 PM'

// IST <-> UTC & cross-timezone conversions
litedate.utcToIST('2026-12-22 07:15:29'); // '2026-12-22T12:45:29.000+05:30'
litedate.istToUTC('2026-12-22 12:45:29'); // '2026-12-22T07:15:29.000Z'
litedate.convertTimeZone('2026-12-22 08:00:00', 'IST', {
  fromTimeZone: 'EST',
  format: 'YYYY-MM-DD HH:mm',
}); // '2026-12-22 18:30'

// Epoch <-> Timestamp / Date
litedate.dateToEpoch('2026-12-22T07:15:29Z'); // 1797923729 (seconds)
litedate.fromEpoch(1797923729); // Date -> 2026-12-22T07:15:29.000Z
litedate.epochToTimestamp(1797923729, { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' }); // '2026-12-22 12:45:29'

// Weeks, business days & durations
litedate.addBusinessDays('2026-12-18', 1); // Date -> 2026-12-21 (skips Sat/Sun)
litedate.formatDuration(93_784_000); // '1d 2h 3m 4s'

// Locale-safe round-trip formatting & parsing (zero locale JSON files)
const hiFormatted = litedate.formatDate(new Date(2026, 11, 23, 12, 0), 'EEEE, MMMM dd, yyyy hh:mm bbbb', {
  locale: 'hi',
});
litedate.parseDate(hiFormatted, 'EEEE, MMMM dd, yyyy hh:mm bbbb', { locale: 'hi' }); // exact Date round-trip

// Strict ISO & non-throwing safe parsing
litedate.parseISOStrict('2026-12-22T12:45:29+05:30'); // valid Date
litedate.safeParseDate('2025-W53 Monday', 'yyyy-[W]W EEEE'); // { ok: false, error: DateParseError('INVALID_ISO_WEEK') }
```

### TypeScript / ES Modules (Named Tree-Shakeable Imports)

```ts
import {
  formatDate,
  utcToIST,
  istToUTC,
  dateToEpoch,
  epochToTimestamp,
  addBusinessDays,
  formatDuration,
  getWeekRange,
  type DateInput,
} from 'lite-date';

const input: DateInput = '2026-12-22T07:15:29Z';
utcToIST(input, 'YYYY-MM-DD HH:mm:ss'); // '2026-12-22 12:45:29'
istToUTC('2026-12-22 12:45:29'); // '2026-12-22T07:15:29.000Z'
dateToEpoch(input); // 1797923729
epochToTimestamp(1797923729, { timeZone: 'IST' }); // '2026-12-22T12:45:29.000+05:30'
addBusinessDays('2026-12-18', 3); // Date -> 2026-12-23
getWeekRange('2026-12-22', 1); // { start: Mon Dec 21, end: Sun Dec 27 }
formatDuration(93_784_000, { style: 'long' }); // '1 day, 2 hours, 3 minutes, 4 seconds'
formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
```

### TypeScript / ES Modules (Namespace Import)

```ts
import * as litedate from 'lite-date';

litedate.formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
litedate.utcToIST('2026-12-22T07:15:29Z'); // '2026-12-22T12:45:29.000+05:30'
```

### CommonJS

```js
// Direct require / destructuring
const litedate = require('lite-date');
const { formatDate, utcToIST, istToUTC, dateToEpoch, epochToTimestamp } = require('lite-date');

formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
utcToIST('2026-12-22 07:15:29'); // '2026-12-22T12:45:29.000+05:30'
istToUTC('2026-12-22 12:45:29'); // '2026-12-22T07:15:29.000Z'
dateToEpoch('2026-12-22T07:15:29Z'); // 1797923729
epochToTimestamp(1797923729, { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' });

// Legacy v0.0.x namespace style (fully supported)
litedate.litedate.now();
```

### Browser / CDN Usage

`lite-date` uses pure Web APIs (`Date`, `Intl`) with zero Node-specific code and works directly in browsers via CDN:

#### Modern ES Module (`<script type="module">`)

```html
<script type="module">
  import litedate, { formatDate, formatLocaleDate, utcToIST } from 'https://cdn.jsdelivr.net/npm/lite-date/+esm';
  // Or via esm.sh: https://esm.sh/lite-date

  console.log(formatDate('2023-05-17', 'MMM DD YY', { locale: 'fr-CA' })); // 'mai 17 23'
  console.log(formatLocaleDate('2023-05-17', 'fr-CA', { dateStyle: 'long' })); // '17 mai 2023'
  console.log(utcToIST('2026-12-22 07:15:29')); // '2026-12-22T12:45:29.000+05:30'
</script>
```

#### Classic `<script>` Tag (Global `window.litedate`)

```html
<!-- jsDelivr -->
<script src="https://cdn.jsdelivr.net/npm/lite-date"></script>
<!-- Or unpkg -->
<!-- <script src="https://unpkg.com/lite-date"></script> -->

<script>
  console.log(litedate.formatDate('2023-05-17', 'MMM DD YY', { locale: 'fr-CA' })); // 'mai 17 23'
  console.log(litedate.formatLocaleDate('2023-05-17', 'fr-CA', { dateStyle: 'long' })); // '17 mai 2023'
  console.log(litedate.dateToEpoch('2026-12-22T07:15:29Z')); // 1797923729
</script>
```

### Strict Validation Guarantees vs. Existing Libraries

| Edge Case | Native `new Date()` | `moment` / `date-fns` | `lite-date` v1.3.0 |
| :--- | :--- | :--- | :--- |
| Calendar rollover (`2026-02-29`, `2026-02-30`) | Silently rolls to March | Often lax or inconsistent | Throws `DateParseError` (`INVALID_CALENDAR_DATE`) |
| Invalid UTC offset (`+24:00`, `+99:00`, `+05:60`) | Varies / NaN | Often silently accepted | Throws `DateParseError` (`INVALID_OFFSET`) |
| ISO week `53` in 52-week year (`2025-W53`) | Not supported | Silently rolls into next year | Throws `DateParseError` (`INVALID_ISO_WEEK`) |
| Invalid IANA time zone (`Mars/Olympus`) | Throws generic `RangeError` | Requires plugin / tzdata | Throws `DateParseError` (`INVALID_TIMEZONE`) |
| French Canada (`fr-CA`) date formatting | CLDR-accurate | `moment` adds wrong `17e` ordinal | CLDR-accurate (`mai 17 23`, `17 mai 2023`) |
| Era round-trip (`ja-Hira`, `G`–`GGGGG`, BC/AD) | Not supported | `date-fns` localizer/matcher drift (`Invalid Date`) | Single-source `Intl` cache — 100% round-trip across `G`–`GGGGG` + Hiragana `きげんぜん` |
| Non-English round-trip (`tr`, `gu`, `hi`, `or`, `ar-SA`, `ckb`, `es`, `he`, `vi`) | Not supported | Hand-maintained locale JSONs (hundreds of kB, frequent round-trip bugs) | Zero-byte `Intl` cache, NFC + `.toLocaleLowerCase(locale)`, local digits, verified across 15+ locales |

### Supported Locales

`lite-date` uses the runtime's native `Intl.DateTimeFormat().formatToParts()`, `Intl.NumberFormat()`, and `Intl.ListFormat()` APIs — supporting **every BCP 47 locale shipped by Node.js 20+, Bun, Deno, Cloudflare Workers, and modern browsers** with zero bundled locale files. The automated round-trip test matrix continuously verifies:

`en-US`, `en-NL`, `gu` (Gujarati), `hi` (Hindi), `or` (Odia), `tr` (Turkish), `zh-CN`, `es` (Spanish), `pt-BR`, `fr-CA`, `ar-SA`, `he` (Hebrew), `bg` (Bulgarian), `vi` (Vietnamese), and `ckb` (Central Kurdish).

---

## API Reference

All date arguments accept `DateInput = Date | string | number`.

### Epoch <-> Timestamp & Date

| Function | Signature | Description |
| :--- | :--- | :--- |
| `dateToEpoch` | `dateToEpoch(date?: DateInput, unit?: 'seconds' \| 'milliseconds'): number` | Converts a date into Unix epoch (`'seconds'` default, or `'milliseconds'`). |
| `toEpochSeconds` | `toEpochSeconds(date?: DateInput): number` | Unix epoch in whole seconds. |
| `toEpochMs` | `toEpochMs(date?: DateInput): number` | Unix epoch in milliseconds. |
| `fromEpoch` | `fromEpoch(epoch: number \| string, unit?: 'auto' \| 'seconds' \| 'milliseconds'): Date` | Converts epoch seconds or milliseconds into a validated `Date` (`'auto'` detects seconds vs ms). |
| `epochToTimestamp` | `epochToTimestamp(epoch: number \| string, options?: EpochFormatOptions): string` | Converts an epoch directly into an ISO or custom-formatted string in any timezone (defaults to `'UTC'`). |

### Timezones (IST, UTC, Aliases & IANA)

Built-in shorthand aliases: `UTC`, `GMT`, `IST` (`Asia/Kolkata`), `EST`/`EDT` (`America/New_York`), `CST`/`CDT` (`America/Chicago`), `MST`/`MDT` (`America/Denver`), `PST`/`PDT` (`America/Los_Angeles`), `BST` (`Europe/London`), `CET`/`CEST` (`Europe/Paris`), `GST` (`Asia/Dubai`), `SGT` (`Asia/Singapore`), `JST` (`Asia/Tokyo`), `AEST`/`AEDT` (`Australia/Sydney`), plus any valid IANA time zone.

| Function | Signature | Description |
| :--- | :--- | :--- |
| `utcToIST` | `utcToIST(date?: DateInput, format?: string): string` | Converts a UTC timestamp or wall-clock string into IST (`+05:30`). |
| `istToUTC` | `istToUTC(date: DateInput, format?: string): string` | Converts an IST date or wall-clock string into UTC (`Z`). |
| `toIST` | `toIST(date?: DateInput, format?: string): string` | Formats any date instant in IST (`Asia/Kolkata`). |
| `toUTC` | `toUTC(date?: DateInput, format?: string): string` | Formats any date instant in UTC. |
| `convertTimeZone` | `convertTimeZone(date: DateInput, toTimeZone: string, options?: ConvertTimeZoneOptions): string` | Converts between any two timezones (pass `options.fromTimeZone` for wall-clock strings). |
| `parseInTimeZone` | `parseInTimeZone(dateString: string, timeZone: string): Date` | Parses a wall-clock string (`YYYY-MM-DD HH:mm:ss` or `DD/MM/YYYY HH:mm:ss`) in `timeZone` into a UTC-anchored `Date`. |
| `formatInTimeZone` | `formatInTimeZone(date: DateInput, timeZone: string, format: string): string` | Formats a date in any timezone alias or IANA time zone. |
| `toISOStringWithOffset` | `toISOStringWithOffset(date?: DateInput, timeZone?: string): string` | RFC 3339 / ISO 8601 string with explicit `±HH:mm` offset. |
| `getTimeZoneOffset` | `getTimeZoneOffset(timeZone: string, date?: DateInput): string` | DST-aware canonical offset string (`'+05:30'`, `'-05:00'`, `'+00:00'`). |
| `getTimeZoneOffsetMinutes` | `getTimeZoneOffsetMinutes(timeZone: string, date?: DateInput): number` | Signed DST-aware offset in minutes (`+330` for IST, `-300` for winter EST). |
| `isDST` | `isDST(date?: DateInput, timeZone?: string): boolean` | Returns `true` if Daylight Saving Time is active for `date` in `timeZone` (Northern & Southern hemispheres). |
| `resolveTimeZone` | `resolveTimeZone(timeZone: string): string` | Resolves an alias or validates an IANA timezone name. |
| `isValidTimeZone` | `isValidTimeZone(timeZone: unknown): timeZone is string` | Non-throwing check for valid timezone aliases or IANA names. |

### Parsing, Strict Validation & Locale Utilities

| Function | Signature | Description |
| :--- | :--- | :--- |
| `parseDate` | `parseDate(input: DateInput): Date` / `parseDate(input: string, pattern: string, options?: ParseDateOptions): Date` | Parses standard dates or strictly round-trips locale-formatted pattern strings (longest-match, NFC + `.toLocaleLowerCase(locale)`, localized digits). |
| `safeParseDate` | `safeParseDate(input, pattern?, options?): SafeParseResult` | Non-throwing parser returning `{ ok: true, date }` or `{ ok: false, error: DateParseError }`. |
| `parseISOStrict` | `parseISOStrict(input: string): Date` | Strictly parses ISO 8601 dates/datetimes; rejects rollovers and invalid offsets (`+24:00`, `+99:00`, `+05:60`). |
| `isValidDate` | `isValidDate(input: unknown): input is DateInput` | Returns `true` if `input` parses to a valid calendar date; never throws. |
| `DateParseError` | `class DateParseError extends RangeError` | Typed error with `.code`: `'INVALID_FORMAT' \| 'INVALID_OFFSET' \| 'INVALID_ISO_WEEK' \| 'INVALID_TIMEZONE' \| 'INVALID_CALENDAR_DATE' \| 'TOKEN_MISMATCH'`. |
| `assertValidTimeZone` | `assertValidTimeZone(tz: string): string` | Validates alias/IANA timezone or throws `DateParseError('INVALID_TIMEZONE')`. |
| `assertValidOffset` | `assertValidOffset(offset: string): number` | Validates `Z` / `±HH:mm` offset (hours `00`–`23`, minutes `00`–`59`) or throws `DateParseError('INVALID_OFFSET')`. |
| `getISOWeeksInYear` / `assertValidISOWeek` | `(year: number) => 52 \| 53` / `(year: number, week: number) => void` | Computes ISO weeks in a year and validates ISO week bounds (`INVALID_ISO_WEEK`). |
| `assertNoCalendarRollover` | `assertNoCalendarRollover(year, month, day, date?): void` | Rejects calendar rollovers (`INVALID_CALENDAR_DATE`). |
| `formatLocaleDate` | `formatLocaleDate(date?, locale?, options?: LocaleDateFormatOptions): string` | Regional `Intl.DateTimeFormat` formatting (`full`, `long`, `medium`, `short`). |
| `getMonthNames` / `getWeekdayNames` | `(locale?, style?: 'long' \| 'short' \| 'narrow') => readonly string[]` | Localized 12-month and 7-weekday name lists for UIs & calendars. |
| `getLocaleWeekStart` | `getLocaleWeekStart(locale?: string): WeekStartDay` | Returns conventional week start (`0` Sun, `1` Mon, `6` Sat) for a locale. |
| `isValidLocale` | `isValidLocale(locale: unknown): locale is string` | Non-throwing BCP 47 locale tag validator. |
| `formatDate` | `formatDate(date: DateInput, format: string, options?: FormatDateOptions): string` | Formats a date using template tokens with optional `{ locale, timeZone }`. |
| `relativeTime` | `relativeTime(date: DateInput, baseDate?: DateInput, locale?: string): string` | Formats human-readable relative time (`'2 hours ago'`, `'yesterday'`, `'in 5 minutes'`). |
| `now` | `now(date?: DateInput): string` | Returns `YYYY-MM-DD HH:mm:ss:<epochMs>` for the current or given date. |
| `utc` | `utc(date?: DateInput): string` | Returns ISO 8601 UTC string (`YYYY-MM-DDTHH:mm:ss.sssZ`). |

#### Supported `formatDate`, `formatInTimeZone` & `parseDate` Tokens

| Token | Output | Example |
| :--- | :--- | :--- |
| `YYYY` / `yyyy` / `YY` | 4-digit / 2-digit year | `2026` / `26` |
| `MMMM` / `LLLL` / `MMM` / `LLL` / `MM` | Wide / short / 2-digit month (locale-aware) | `December` / `Dec` / `12` |
| `DD` / `dd` | 2-digit day of month (`01`–`31`) | `23` |
| `dddd` / `EEEE` / `ddd` / `EEE` | Wide / short weekday (locale-aware) | `Wednesday` / `Wed` |
| `HH` / `hh` | 24-hour (`00`–`23`) / 12-hour (`01`–`12`) | `18` / `06` |
| `mm` / `ss` / `SSS` | Minutes / seconds / milliseconds | `45` / `29` / `042` |
| `A` / `a` | Meridiem (locale-aware when `locale` is passed) | `PM` / `pm` |
| `b` / `bbbb` | Short / long `dayPeriod` (`noon`, `midnight`, `in the morning`, localized) | `noon` / `in the evening` |
| `W` / `WW` | ISO 8601 week number (`1`–`53` / `01`–`53`) | `52` / `01` |
| `G`–`GGG` / `GGGG` / `GGGGG` | Short / wide / narrow era (BC/AD, BCE/CE, localized via `Intl`) | `BC` / `Before Christ` / `B` |
| `XXX` / `xxx` | UTC offset (`Z` or `±HH:mm` for `XXX`; `+00:00` or `±HH:mm` for `xxx`) | `+05:30` / `Z` |
| `[text]` | Escaped literal text | `[at]` -> `at` |

### Weeks & Business Days

| Function | Signature | Description |
| :--- | :--- | :--- |
| `isWeekday` / `isWeekend` | `(date?: DateInput) => boolean` | Checks Mon–Fri vs Sat–Sun. |
| `isSameWeek` | `isSameWeek(dateA: DateInput, dateB: DateInput, weekStartsOn?: WeekStartDay): boolean` | Checks if two dates fall in the same calendar week. |
| `getWeekDates` | `getWeekDates(date?: DateInput, weekStartsOn?: WeekStartDay): Date[]` | Returns all 7 `Date` instances for the week containing `date`. |
| `getWeekRange` | `getWeekRange(date?: DateInput, weekStartsOn?: WeekStartDay): DateRange` | Returns `{ start, end }` bounds for the week. |
| `weekOfMonth` | `weekOfMonth(date?: DateInput, weekStartsOn?: WeekStartDay): number` | 1-based week number within the month (`1`–`6`). |
| `weeksInYear` | `weeksInYear(yearOrDate?: number \| DateInput): number` | Number of ISO weeks in a year (`52` or `53`). |
| `addBusinessDays` / `subtractBusinessDays` | `(date: DateInput, days: number) => Date` | Adds or subtracts weekdays skipping Saturdays & Sundays. |
| `diffBusinessDays` | `diffBusinessDays(dateA: DateInput, dateB: DateInput): number` | Signed count of business days (`dateA - dateB`). |
| `nextDayOfWeek` / `previousDayOfWeek` | `(date: DateInput, targetDay: WeekStartDay) => Date` | Next or previous occurrence of a weekday (`0` = Sun .. `6` = Sat). |

### Time & Duration

| Function | Signature | Description |
| :--- | :--- | :--- |
| `parseDuration` | `parseDuration(ms: number): DurationParts` | Splits milliseconds into `{ days, hours, minutes, seconds, milliseconds }`. |
| `formatDuration` | `formatDuration(ms: number, options?: { style?: 'short' \| 'long' \| 'clock' }): string` | Formats durations (`'1d 2h 3m 4s'`, `'1 day, 2 hours...'`, `'26:03:04'`). |
| `toMilliseconds` | `toMilliseconds(parts: Partial<DurationParts>): number` | Converts duration parts into total milliseconds. |
| `toSeconds` | `toSeconds(parts: Partial<DurationParts>): number` | Converts duration parts into total seconds. |
| `timeOfDay` | `timeOfDay(date?: DateInput, options?: TimeOfDayOptions): string` | Formats local clock time (`'18:05:09'` or `'06:05 PM'`). |
| `setTime` | `setTime(date: DateInput, time: TimeParts): Date` | Immutably updates clock components on a date. |

### Arithmetic (Immutable)

| Function | Signature | Description |
| :--- | :--- | :--- |
| `add` / `subtract` | `add(date: DateInput, amount: number, unit: DateUnit): Date` | Adds or subtracts any `DateUnit` (`'milliseconds'` through `'years'`). |
| `addSeconds` / `subtractSeconds` | `(date: DateInput, seconds: number) => Date` | Adds or subtracts seconds. |
| `addMinutes` / `subtractMinutes` | `(date: DateInput, minutes: number) => Date` | Adds or subtracts minutes. |
| `addHours` / `subtractHours` | `(date: DateInput, hours: number) => Date` | Adds or subtracts hours. |
| `addDays` / `subtractDays` | `(date: DateInput, days: number) => Date` | Adds or subtracts calendar days. |
| `addWeeks` / `subtractWeeks` | `(date: DateInput, weeks: number) => Date` | Adds or subtracts weeks (7-day blocks). |
| `addMonths` / `subtractMonths` | `(date: DateInput, months: number) => Date` | Adds or subtracts months with end-of-month clamping (`Jan 31 + 1m -> Feb 28/29`). |
| `addYears` / `subtractYears` | `(date: DateInput, years: number) => Date` | Adds or subtracts years with leap-day clamping (`Feb 29 + 1y -> Feb 28`). |

### Comparisons, Boundaries & Calendar Info

| Function | Signature | Description |
| :--- | :--- | :--- |
| `diff` | `diff(dateA: DateInput, dateB: DateInput, unit?: DateUnit): number` | Signed difference `dateA - dateB` in the requested unit (default `'milliseconds'`). |
| `isBefore` / `isAfter` | `(dateA: DateInput, dateB: DateInput) => boolean` | Strict chronological comparisons. |
| `isSameDay` / `isSameMonth` / `isSameYear` | `(dateA: DateInput, dateB: DateInput) => boolean` | Same local calendar day, month, or year checks. |
| `isBetween` | `isBetween(date: DateInput, start: DateInput, end: DateInput, inclusive?: boolean): boolean` | Range membership check (inclusive by default). |
| `clampDate` | `clampDate(date: DateInput, min: DateInput, max: DateInput): Date` | Clamps a date within `[min, max]`. |
| `isToday` / `isYesterday` / `isTomorrow` | `(date: DateInput, referenceDate?: DateInput) => boolean` | Relative local calendar day checks. |
| `isLeapYear` | `isLeapYear(yearOrDate: number \| Date \| string): boolean` | Returns `true` for leap years. |
| `minDate` / `maxDate` | `(...dates: readonly DateInput[]) => Date` | Earliest or latest `Date` from the given inputs. |
| `startOfDay` / `endOfDay` | `(date?: DateInput) => Date` | `00:00:00.000` / `23:59:59.999` local time. |
| `startOfWeek` / `endOfWeek` | `(date?: DateInput, weekStartsOn?: WeekStartDay) => Date` | Week start/end (`0` = Sunday default, `1` = Monday ISO). |
| `startOfMonth` / `endOfMonth` | `(date?: DateInput) => Date` | First / last instant of the month. |
| `startOfYear` / `endOfYear` | `(date?: DateInput) => Date` | Jan 1 `00:00:00.000` / Dec 31 `23:59:59.999`. |
| `eachDayOfInterval` | `eachDayOfInterval(start: DateInput, end: DateInput): Date[]` | Array of every calendar day from `start` through `end` inclusive. |
| `timestamp` / `unix` | `(date?: DateInput) => number` | Unix timestamp in milliseconds / whole seconds. |
| `day` / `month` | `(date?: DateInput, locale?: string) => string` | Full weekday name / localized full month name. |
| `timezone` / `tzoffset` | `() => string` / `(date?: DateInput) => string` | Runtime IANA timezone / local UTC offset in hours. |
| `daysInMonth` / `quarter` / `dayOfYear` / `weekOfYear` | `(date?: DateInput) => number` | Days in month, calendar quarter (`1`–`4`), day of year (`1`–`366`), ISO week (`1`–`53`). |

---

## Daylight Saving Time (DST) Behavior

`lite-date` is DST-aware across all IANA time zones (using native `Intl.DateTimeFormat`) and clearly distinguishes **calendar-day arithmetic** from **exact elapsed time**:

| Operation | Behavior Across DST Transitions (`America/New_York` example) |
| :--- | :--- |
| **`addDays(date, 1)`** (calendar day) | Preserves local wall-clock time: `2026-10-31T09:00-04:00` -> **`2026-11-01T09:00-05:00`** (25 real hours across fall-back). |
| **`addHours(date, 24)`** (exact elapsed) | Adds exactly `86,400,000 ms`: `2026-10-31T09:00-04:00` -> **`2026-11-01T08:00-05:00`**. |
| **Fall-back repeated hour** (`01:30` occurs twice) | Both `addDays` (via ECMAScript `setDate`) and `parseInTimeZone('2026-11-01 01:30:00', 'America/New_York')` deterministically select the **first (earlier / pre-transition DST)** occurrence (`2026-11-01T01:30:00.000-04:00`). Use `addHours(result, 1)` or an explicit offset (`-05:00`) if you specifically need the second occurrence. |
| **Spring-forward skipped hour** (`02:30` skipped) | `addDays` advances forward past the nonexistent hour: `2026-03-07T02:30-05:00` -> **`2026-03-08T03:30-04:00`**. |
| **DST detection & offsets** | `isDST(date, timeZone)`, `getTimeZoneOffset(timeZone, date)`, `convertTimeZone`, `formatInTimeZone`, and `toISOStringWithOffset` automatically apply historical & future DST rules for both Northern and Southern hemispheres. |

```ts
import { addDays, addHours, isDST, getTimeZoneOffset, parseInTimeZone, toISOStringWithOffset } from 'lite-date';

// Check whether DST is active (Northern & Southern hemispheres)
isDST('2026-07-15T12:00:00Z', 'America/New_York'); // true  (EDT, -04:00)
isDST('2026-01-15T12:00:00Z', 'America/New_York'); // false (EST, -05:00)
isDST('2026-01-15T12:00:00Z', 'Australia/Sydney'); // true  (AEDT, +11:00)
isDST('2026-07-15T12:00:00Z', 'IST');              // false (IST has no DST)

// DST-aware offsets & deterministic fall-back parsing
getTimeZoneOffset('America/New_York', '2026-01-15T12:00:00Z'); // '-05:00'
getTimeZoneOffset('America/New_York', '2026-07-15T12:00:00Z'); // '-04:00'

const fallBack = parseInTimeZone('2026-11-01 01:30:00', 'America/New_York');
toISOStringWithOffset(fallBack, 'America/New_York'); // '2026-11-01T01:30:00.000-04:00' (first occurrence)
```

---

## Error Handling

- Throws `RangeError` for invalid or out-of-range dates (e.g., `'31/02/2023'`, `'not-a-date'`, `new Date('invalid')`, `NaN`), invalid epochs, invalid time components, or invalid time zones.
- Throws `TypeError` for invalid argument types (e.g., non-string `format`, non-finite numeric amounts, or `null`/`undefined` date input).

---

## Development

```bash
npm install
npm run build              # Build dual CJS + ESM outputs into lib/
npm test                   # Build, verify TypeScript exports, and run ESM & CJS tests
npm run typecheck          # Strict TypeScript check on src/
npm run typecheck:exports  # Verify default, namespace, and named TS imports
npm run lint               # ESLint v10 flat config + typescript-eslint
npm run format             # Format with Prettier
```

---

## Security & Contributing

- Security policy: [SECURITY.md](./SECURITY.md)
- Contributing guide: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- Issues & feature requests: [GitHub Issues](https://github.com/psudeep/lite-date/issues)

## License

ISC © Prashant Sudeep
