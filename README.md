# Lite Date ⏰

> Fast, **zero-dependency**, lightweight date & time utility library for Node.js and TypeScript — a modern, tree-shakeable alternative to `moment.js`.

[![Node.js LTS](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#features)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](#typescript--es-modules-esm)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue)](#license)

## Features

- **Zero Runtime Dependencies** — minimal install footprint with zero transitive dependencies and zero supply-chain bloat.
- **Node.js 20, 22, 24 & LTS Support** — tested in CI across Node.js `20.x`, `22.x`, `24.x`, and `lts/*` (`engines.node: ">=20.0.0"`).
- **First-Class TypeScript + Dual CJS & ESM** — supports default imports (`import litedate from 'lite-date'`), tree-shakeable named imports, dynamic `import()`, legacy `litedate` namespace, and CommonJS `require()`.
- **Safe & Flexible Parsing** — accepts `Date` objects, Unix ms timestamps, `DD/MM/YYYY`, `YYYY-MM-DD` (local calendar date without UTC timezone shift), and ISO 8601 strings; rejects invalid calendar rollovers (e.g., `31/02/2023`).
- **Complete Everyday Toolkit**:
  - **Formatting & IANA Timezones**: `formatDate` (with `[escaped]` literals), `formatInTimeZone`, `relativeTime`, `now`, `utc`.
  - **Immutable Arithmetic**: `add`, `subtract`, and dedicated `Seconds` / `Minutes` / `Hours` / `Days` / `Weeks` / `Months` / `Years` helpers with end-of-month & leap-day clamping.
  - **Comparisons & Predicates**: `diff`, `isBefore`, `isAfter`, `isSameDay`, `isBetween`, `isToday`, `isYesterday`, `isTomorrow`, `isWeekend`, `isLeapYear`, `minDate`, `maxDate`, `isValidDate`.
  - **Calendar Boundaries**: `startOfDay` / `endOfDay`, `startOfWeek` / `endOfWeek`, `startOfMonth` / `endOfMonth`, `startOfYear` / `endOfYear`.
  - **Timestamps & Calendar Info**: `timestamp`, `unix`, `day`, `month`, `timezone`, `tzoffset`, `daysInMonth`, `quarter`, `dayOfYear`, `weekOfYear`.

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

litedate.formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
litedate.formatDate('2026-12-18T18:30:00', 'dddd, MMM DD [at] hh:mm A'); // 'Friday, Dec 18 at 06:30 PM'
litedate.formatInTimeZone('2026-12-18T13:13:48Z', 'Asia/Kolkata', 'YYYY-MM-DD HH:mm'); // '2026-12-18 18:43'
litedate.addMonths('2026-01-31', 1); // Date -> 2026-02-28 (clamped)
litedate.diff('2026-12-25', '2026-12-18', 'days'); // 7
litedate.relativeTime(litedate.subtractHours(new Date(), 2)); // '2 hours ago'
```

### TypeScript / ES Modules (Named Tree-Shakeable Imports)

```ts
import {
  formatDate,
  formatInTimeZone,
  addDays,
  addMonths,
  diff,
  startOfMonth,
  endOfMonth,
  isValidDate,
  unix,
  type DateInput,
} from 'lite-date';

const input: DateInput = '20/02/2023';
if (isValidDate(input)) {
  formatDate(input, 'YYYY-MM-DD'); // '2023-02-20'
}
addDays('2023-02-20', 2); // Date -> 2023-02-22
addMonths('2024-01-31', 1); // Date -> 2024-02-29
diff('2026-04-15', '2026-01-15', 'months'); // 3
startOfMonth('2026-12-18'); // 2026-12-01 00:00:00.000
endOfMonth('2026-12-18'); // 2026-12-31 23:59:59.999
formatInTimeZone('2026-12-18T13:13:48Z', 'America/New_York', 'hh:mm A'); // '08:13 AM'
unix(); // POSIX Unix seconds
```

### Dynamic ES Module Import

```ts
const litedate = await import('lite-date');

litedate.formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
litedate.addDays('2023-02-20', 2);
```

### CommonJS

```js
// Direct require / destructuring
const litedate = require('lite-date');
const { formatDate, addDays, subtractDays, diff, utc } = require('lite-date');

formatDate('20/02/2023', 'YYYY-MM-DD'); // '2023-02-20'
addDays('2023-02-20', 2);
subtractDays('2023-02-20', 5);
diff('2026-12-25', '2026-12-18', 'days'); // 7
utc();

// Legacy v0.0.x namespace style (fully supported)
litedate.litedate.now();
```

---

## API Reference

All date arguments accept `DateInput = Date | string | number`.

### Parsing & Validation

| Function | Signature | Description |
| :--- | :--- | :--- |
| `parseDate` | `parseDate(input: DateInput): Date` | Parses a `Date`, Unix ms timestamp, `DD/MM/YYYY`, `YYYY-MM-DD`, or ISO string into a fresh, validated `Date`. |
| `isValidDate` | `isValidDate(input: unknown): input is DateInput` | Returns `true` if `input` parses to a valid calendar date; never throws. |

### Formatting & Timezone

| Function | Signature | Description |
| :--- | :--- | :--- |
| `formatDate` | `formatDate(date: DateInput, format: string): string` | Formats a date in local time using template tokens. |
| `formatInTimeZone` | `formatInTimeZone(date: DateInput, timeZone: string, format: string): string` | Formats a date in any IANA time zone (e.g., `'UTC'`, `'Asia/Kolkata'`, `'America/New_York'`). |
| `relativeTime` | `relativeTime(date: DateInput, baseDate?: DateInput, locale?: string): string` | Formats human-readable relative time (`'2 hours ago'`, `'yesterday'`, `'in 5 minutes'`). |
| `now` | `now(date?: DateInput): string` | Returns `YYYY-MM-DD HH:mm:ss:<epochMs>` for the current or given date. |
| `utc` | `utc(date?: DateInput): string` | Returns ISO 8601 UTC string (`YYYY-MM-DDTHH:mm:ss.sssZ`). |

#### Supported `formatDate` & `formatInTimeZone` Tokens

| Token | Output | Example |
| :--- | :--- | :--- |
| `YYYY` | 4-digit year | `2026` |
| `YY` | 2-digit year | `26` |
| `MMMM` | Full month name | `December` |
| `MMM` | Short month name | `Dec` |
| `MM` | 2-digit month (`01`–`12`) | `12` |
| `DD` | 2-digit day of month (`01`–`31`) | `18` |
| `dddd` | Full weekday name | `Friday` |
| `ddd` | Short weekday name | `Fri` |
| `HH` | 2-digit 24-hour clock (`00`–`23`) | `18` |
| `hh` | 2-digit 12-hour clock (`01`–`12`) | `06` |
| `mm` | 2-digit minutes (`00`–`59`) | `43` |
| `ss` | 2-digit seconds (`00`–`59`) | `48` |
| `SSS` | 3-digit milliseconds (`000`–`999`) | `042` |
| `A` / `a` | Meridiem (`AM`/`PM`, `am`/`pm`) | `PM` / `pm` |
| `[text]` | Escaped literal text | `[at]` -> `at` |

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

### Comparisons & Predicates

| Function | Signature | Description |
| :--- | :--- | :--- |
| `diff` | `diff(dateA: DateInput, dateB: DateInput, unit?: DateUnit): number` | Signed difference `dateA - dateB` in the requested unit (default `'milliseconds'`). |
| `isBefore` / `isAfter` | `(dateA: DateInput, dateB: DateInput) => boolean` | Strict chronological comparisons. |
| `isSameDay` | `isSameDay(dateA: DateInput, dateB: DateInput): boolean` | Checks if two dates fall on the same local calendar day. |
| `isBetween` | `isBetween(date: DateInput, start: DateInput, end: DateInput, inclusive?: boolean): boolean` | Checks whether `date` lies between `start` and `end` (inclusive by default). |
| `isToday` / `isYesterday` / `isTomorrow` | `(date: DateInput, referenceDate?: DateInput) => boolean` | Relative local calendar day checks. |
| `isWeekend` | `isWeekend(date?: DateInput): boolean` | Returns `true` for Saturday or Sunday. |
| `isLeapYear` | `isLeapYear(yearOrDate: number \| Date \| string): boolean` | Returns `true` if the year or date is in a leap year. |
| `minDate` / `maxDate` | `(...dates: readonly DateInput[]) => Date` | Returns the earliest or latest `Date` from the given inputs. |

### Calendar Boundaries

| Function | Signature | Description |
| :--- | :--- | :--- |
| `startOfDay` / `endOfDay` | `(date?: DateInput) => Date` | `00:00:00.000` / `23:59:59.999` local time. |
| `startOfWeek` / `endOfWeek` | `(date?: DateInput, weekStartsOn?: WeekStartDay) => Date` | Week start/end (`0` = Sunday default, `1` = Monday ISO). |
| `startOfMonth` / `endOfMonth` | `(date?: DateInput) => Date` | First / last instant of the month. |
| `startOfYear` / `endOfYear` | `(date?: DateInput) => Date` | Jan 1 `00:00:00.000` / Dec 31 `23:59:59.999`. |

### Timestamps & Calendar Info

| Function | Signature | Description |
| :--- | :--- | :--- |
| `timestamp` | `timestamp(date?: DateInput): number` | Unix timestamp in milliseconds. |
| `unix` | `unix(date?: DateInput): number` | Unix timestamp in whole seconds (POSIX / JWT). |
| `day` | `day(date?: DateInput): DayName` | Full English weekday name (`'Sunday'`–`'Saturday'`). |
| `month` | `month(date?: DateInput, locale?: string): string` | Full month name (with optional BCP 47 locale). |
| `timezone` | `timezone(): string` | Runtime IANA time zone name. |
| `tzoffset` | `tzoffset(date?: DateInput): string` | Local UTC offset in hours (e.g., `'+ 5.5'`, `'- 5'`, `'+ 0'`). |
| `daysInMonth` | `daysInMonth(date?: DateInput): number` | Number of days in the month (`28`, `29`, `30`, or `31`). |
| `quarter` | `quarter(date?: DateInput): Quarter` | Calendar quarter (`1`–`4`). |
| `dayOfYear` | `dayOfYear(date?: DateInput): number` | 1-based day of year (`1`–`366`). |
| `weekOfYear` | `weekOfYear(date?: DateInput): number` | ISO 8601 week number (`1`–`53`). |

---

## Error Handling

- Throws `RangeError` for invalid or out-of-range dates (e.g., `'31/02/2023'`, `'not-a-date'`, `new Date('invalid')`, `NaN`) or invalid IANA time zones.
- Throws `TypeError` for invalid argument types (e.g., non-string `format`, non-finite numeric amounts, or `null`/`undefined` date input).

---

## Development

```bash
npm install
npm run build              # Build dual CJS + ESM outputs into lib/
npm test                   # Build, verify TypeScript exports, and run ESM & CJS tests
npm run typecheck          # Strict TypeScript check on src/
npm run typecheck:exports  # Verify default, named, and dynamic TS imports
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
