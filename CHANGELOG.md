# Changelog

All notable changes to `lite-date` are documented here.

## [1.1.0] - 2026-12-22

### Added
- **Epoch <-> Timestamp / Date conversions** (`src/date/epoch.ts`): `dateToEpoch`, `toEpochSeconds`, `toEpochMs`, `fromEpoch` (auto seconds/ms detection), and `epochToTimestamp`.
- **Timezone conversions (IST, UTC, aliases & IANA)** (`src/date/timezone.ts`): `utcToIST`, `istToUTC`, `toIST`, `toUTC`, `convertTimeZone`, `parseInTimeZone`, `toISOStringWithOffset`, `getTimeZoneOffset`, `getTimeZoneOffsetMinutes`, `resolveTimeZone`, `isValidTimeZone`, and `TIMEZONE_ALIASES`.
- **Week & business-day utilities** (`src/date/week.ts`): `isWeekday`, `isSameWeek`, `getWeekDates`, `getWeekRange`, `weekOfMonth`, `weeksInYear`, `addBusinessDays`, `subtractBusinessDays`, `diffBusinessDays`, `nextDayOfWeek`, and `previousDayOfWeek`.
- **Time, duration & interval utilities** (`src/date/duration.ts`, `compare.ts`, `boundaries.ts`): `parseDuration`, `formatDuration`, `toMilliseconds`, `toSeconds`, `timeOfDay`, `setTime`, `isSameMonth`, `isSameYear`, `clampDate`, and `eachDayOfInterval`.

### Changed
- Updated `formatInTimeZone` to accept timezone aliases (`'IST'`, `'UTC'`, `'EST'`, `'PST'`, etc.) in addition to full IANA identifiers.
- Fixed `diff(..., 'months')` end-of-month clamping consistency with `addMonths()` (e.g., `diff(addMonths('2026-01-31', 1), '2026-01-31', 'months') === 1`).
- Updated `README.md` to showcase synchronous top-of-file TypeScript/ESM and CommonJS imports.

## [1.0.0] - 2026-12-18

### Fixed
- **Zero runtime dependencies**: Removed accidental `tsd` runtime dependency (which pulled in 118 transitive dependencies and triggered 6 Socket.dev supply chain alerts in `0.0.6`).
- Fixed `formatDate`, `addDays`, and `subtractDays` throwing `TypeError` when given string inputs like `'20/02/2023'` or `'2023-02-20'`.
- Fixed `formatDate` replacing only the first occurrence of repeated tokens.
- Fixed UTC timezone shift when parsing date-only `YYYY-MM-DD` strings.
- Fixed `tzoffset()` returning `'- 0'` instead of `'+ 0'` for UTC.
- Fixed `now()` timestamp drift by deriving formatted time and epoch ms from a single `Date` snapshot.

### Added
- **Node.js 20, 22, 24, and LTS support** (`engines.node: ">=20.0.0"`), dual CommonJS + ESM builds (`exports`), and strict TypeScript declarations.
- **TypeScript default & dynamic import support**: `import litedate from 'lite-date'`, `import { formatDate } from 'lite-date'`, `await import('lite-date')`, and CommonJS `require('lite-date')`.
- **Parsing & Validation**: `parseDate`, `isValidDate`.
- **Formatting & Timezone**: `formatInTimeZone`, `relativeTime`, plus `formatDate` tokens `YY`, `MMM`, `MMMM`, `ddd`, `dddd`, `hh`, `SSS`, `A`, `a`, and `[escaped]` literals.
- **Arithmetic**: `add`, `subtract`, `addSeconds`/`subtractSeconds`, `addMinutes`/`subtractMinutes`, `addHours`/`subtractHours`, `addWeeks`/`subtractWeeks`, `addMonths`/`subtractMonths` (with end-of-month clamping), `addYears`/`subtractYears` (with leap-day clamping).
- **Comparisons & Predicates**: `diff`, `isBefore`, `isAfter`, `isSameDay`, `isBetween`, `isToday`, `isYesterday`, `isTomorrow`, `isWeekend`, `isLeapYear`, `minDate`, `maxDate`.
- **Calendar Boundaries**: `startOfDay`/`endOfDay`, `startOfWeek`/`endOfWeek`, `startOfMonth`/`endOfMonth`, `startOfYear`/`endOfYear`.
- **Calendar & Timestamp Info**: `unix`, `daysInMonth`, `quarter`, `dayOfYear`, `weekOfYear`.
- Built-in `node:test` test suites (ESM, CommonJS, and TypeScript type verification), GitHub Actions CI matrix, Dependabot, npm provenance release workflow, `SECURITY.md`, `CONTRIBUTING.md`, `GEMINI.md`, and `.gemini/`.

### Changed
- Replaced deprecated `tslint` with ESLint v10 flat config (`eslint.config.mjs`) + `typescript-eslint` + Prettier v3.
- Upgraded TypeScript target from `ES5` to `ES2022` with `strict: true`.
