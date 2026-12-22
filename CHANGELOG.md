# Changelog

All notable changes to `lite-date` are documented here.

## [1.3.0] - 2026-12-23

### Added
- **Daylight Saving Time (`isDST`) & DST Documentation**: Added `isDST(date?, timeZone?)` supporting Northern & Southern hemispheres and non-DST zones, plus a dedicated **Daylight Saving Time (DST) Behavior** guide in `README.md` detailing calendar-day `addDays` vs. elapsed `addHours(24)` across fall-back and spring-forward transitions.
- **Era Tokens (`G`, `GG`, `GGG`, `GGGG`, `GGGGG`) & BCE/BC Year Round-Trip**: Extracts narrow/short/long eras directly from `Intl.DateTimeFormat` as a single source of truth so formatter and parser never disagree (including `ja-Hira` Hiragana `きげんぜん`/`せいれき` aliases and astronomical negative years like `-43` <-> `0044 BC`).
- **Browser / CDN IIFE Bundle**: Ships minified `lib/browser/lite-date.min.js` (~11.4 kB gzipped, + source map) exposing global `window.litedate`, wired to `unpkg`, `jsdelivr`, and `exports["./browser"]` in `package.json`.
- Added isolated browser VM test suite (`tests/browser.test.mjs`) verifying zero Node-API dependencies, `fr-CA` formatting (`mai 17 23`), and `ja-Hira` BC/AD era round-trips.
- Added **Browser / CDN Usage** documentation (`<script type="module">` and classic `<script src="...">`) to `README.md`.

## [1.2.0] - 2026-12-23

### Added
- **Typed `DateParseError` (`src/date/errors.ts`)**: Extends `RangeError` with machine-readable `.code` (`INVALID_FORMAT`, `INVALID_OFFSET`, `INVALID_ISO_WEEK`, `INVALID_TIMEZONE`, `INVALID_CALENDAR_DATE`, `TOKEN_MISMATCH`).
- **Strict Validators (`src/date/validators.ts`)**: `assertValidTimeZone`, `assertValidOffset` (rejects `+24:00`, `+99:00`, `+05:60`), `getISOWeeksInYear`, `assertValidISOWeek` (rejects week `53` in 52-week years like `2025`), and `assertNoCalendarRollover`.
- **Zero-Dependency `Intl` Locale Cache (`src/date/locale-cache.ts`)**: Lazily extracts and LRU-caches wide/short/narrow months & weekdays, AM/PM meridiems, 24h `dayPeriod` labels (including noon/midnight), and localized numeral systems (`gu`, `hi`, `or`, `ar-SA`, `ckb`, etc.) with Unicode NFC + `.toLocaleLowerCase(locale)` matching (`normalizeLocaleText`, `normalizeLocaleDigits`).
- **Strict Round-Trip Parsing (`src/date/parse.ts`)**: Overloaded `parseDate(input, pattern, options?)`, non-throwing `safeParseDate(...)` returning a discriminated union, and `parseISOStrict(input)`.
- **Locale Helpers (`src/date/locale.ts`)**: `formatLocaleDate`, `getMonthNames`, `getWeekdayNames`, `getLocaleWeekStart`, `isValidLocale`, plus optional `locale` support across `formatDate`, `formatInTimeZone`, `convertTimeZone`, `day`, `formatDuration`, and `timeOfDay`.
- **Extended Formatting & Parsing Tokens**: Added Unicode/TR35 tokens `yyyy`, `dd`, `EEE`, `EEEE`, `b`/`bbbb` (`dayPeriod`), `W`/`WW` (ISO week), and `XXX`/`xxx` (explicit UTC offsets).
- **Automated 15-Locale Round-Trip Test Matrix** (`tests/roundtrip.test.mjs`): Verified across `en-US`, `en-NL`, `gu`, `hi`, `or`, `tr`, `zh-CN`, `es`, `pt-BR`, `fr-CA`, `ar-SA`, `he`, `bg`, `vi`, and `ckb`.

### Changed
- Enabled `exactOptionalPropertyTypes: true` in `tsconfig.json` and `tsconfig.types-test.json`.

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
