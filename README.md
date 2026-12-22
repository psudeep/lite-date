# Lite Date ⏰

> Fast, **zero-dependency**, lightweight date, time, epoch, and timezone utility library for Node.js and TypeScript — a modern, tree-shakeable alternative to `moment.js`.

[![Node.js LTS](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#features)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](#typescript--es-modules-default-import)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue)](#license)

## Features

- **Zero Runtime Dependencies** — minimal install footprint with zero transitive dependencies and zero supply-chain bloat.
- **Node.js 20, 22, 24 & LTS Support** — tested in CI across Node.js `20.x`, `22.x`, `24.x`, and `lts/*` (`engines.node: ">=20.0.0"`).
- **First-Class TypeScript + Dual CJS & ESM** — supports top-of-file default imports (`import litedate from 'lite-date'`), namespace imports (`import * as litedate from 'lite-date'`), tree-shakeable named imports, legacy `litedate` namespace, and CommonJS `require()`.
- **Safe & Flexible Parsing** — accepts `Date` objects, Unix ms timestamps, `DD/MM/YYYY`, `YYYY-MM-DD` (local calendar date without UTC shift), and ISO 8601 strings; rejects invalid calendar rollovers (e.g., `31/02/2023`).
- **Complete Everyday Toolkit**:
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
| `resolveTimeZone` | `resolveTimeZone(timeZone: string): string` | Resolves an alias or validates an IANA timezone name. |
| `isValidTimeZone` | `isValidTimeZone(timeZone: unknown): timeZone is string` | Non-throwing check for valid timezone aliases or IANA names. |

### Parsing & Formatting

| Function | Signature | Description |
| :--- | :--- | :--- |
| `parseDate` | `parseDate(input: DateInput): Date` | Parses a `Date`, Unix ms timestamp, `DD/MM/YYYY`, `YYYY-MM-DD`, or ISO string into a fresh, validated `Date`. |
| `isValidDate` | `isValidDate(input: unknown): input is DateInput` | Returns `true` if `input` parses to a valid calendar date; never throws. |
| `formatDate` | `formatDate(date: DateInput, format: string): string` | Formats a date in local time using template tokens. |
| `relativeTime` | `relativeTime(date: DateInput, baseDate?: DateInput, locale?: string): string` | Formats human-readable relative time (`'2 hours ago'`, `'yesterday'`, `'in 5 minutes'`). |
| `now` | `now(date?: DateInput): string` | Returns `YYYY-MM-DD HH:mm:ss:<epochMs>` for the current or given date. |
| `utc` | `utc(date?: DateInput): string` | Returns ISO 8601 UTC string (`YYYY-MM-DDTHH:mm:ss.sssZ`). |

#### Supported `formatDate` & `formatInTimeZone` Tokens

| Token | Output | Example |
| :--- | :--- | :--- |
| `YYYY` / `YY` | 4-digit / 2-digit year | `2026` / `26` |
| `MMMM` / `MMM` / `MM` | Full / short / 2-digit month | `December` / `Dec` / `12` |
| `DD` | 2-digit day of month (`01`–`31`) | `22` |
| `dddd` / `ddd` | Full / short weekday | `Tuesday` / `Tue` |
| `HH` / `hh` | 24-hour (`00`–`23`) / 12-hour (`01`–`12`) | `18` / `06` |
| `mm` / `ss` / `SSS` | Minutes / seconds / milliseconds | `45` / `29` / `042` |
| `A` / `a` | Meridiem (`AM`/`PM`, `am`/`pm`) | `PM` / `pm` |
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
