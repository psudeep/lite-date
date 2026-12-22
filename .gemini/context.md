# `lite-date` — Project Context

## Overview

`lite-date` is a minimal, zero-dependency TypeScript/Node.js npm package created by Prashant Sudeep (`psudeep`) as a lightweight alternative to `moment.js` for common date formatting, UTC/timezone inspection, and calendar day arithmetic.

- **Package Name**: `lite-date`
- **Repository**: `https://github.com/psudeep/lite-date`
- **License**: ISC
- **Runtime Dependencies**: None (0)
- **Supported Node.js Versions**: `>=20.0.0` (Node 20 LTS, Node 22 LTS, Node 24 LTS, and all newer LTS releases)
- **Module Formats**: Dual CommonJS (`lib/cjs`) and ES Modules (`lib/esm`) via `package.json` `exports`

## Modernization History (v0.0.5 -> v1.0.0)

Originally built against Node.js `v16.13.1`, TypeScript ES5 target, and deprecated TSLint:

- Removed accidental runtime dependency `tsd` and unused `merge2`, making the package truly zero-dependency.
- Migrated from deprecated `tslint` to ESLint v10 flat config (`eslint.config.mjs`) + `typescript-eslint` + Prettier v3.
- Upgraded TypeScript compilation target from `ES5` to `ES2022` with `strict: true` and dual CJS + ESM emit (`tsconfig.cjs.json` and `tsconfig.esm.json`).
- Fixed runtime bugs where string inputs documented in `README.md` (`'20/02/2023'`, `'2023-02-20'`) threw `TypeError` in `formatDate`, `addDays`, and `subtractDays`.
- Fixed single-occurrence token replacement in `formatDate` and timezone-shift issues when parsing date-only `YYYY-MM-DD` strings.
- Added comprehensive ESM & CJS test suites using Node's built-in `node:test` runner and a GitHub Actions CI matrix across Node `20.x`, `22.x`, `24.x`, and `lts/*`.
- Expanded in `v1.1.0` with zero-dependency epoch conversions (`src/date/epoch.ts`), IST/UTC/IANA timezone conversions (`src/date/timezone.ts`), week & business-day helpers (`src/date/week.ts`), and duration/time utilities (`src/date/duration.ts`).
- Expanded in `v1.2.0` with typed `DateParseError`, strict validators (`src/date/validators.ts`), bounded `Intl` locale dictionary caching (`src/date/locale-cache.ts`), locale-safe `formatDate` <-> `parseDate` round-trip support verified across 15 locales (`tests/roundtrip.test.mjs`), `safeParseDate`, `parseISOStrict`, locale helpers (`src/date/locale.ts`), and `exactOptionalPropertyTypes: true`.

## Build Architecture

The build uses pure `tsc` with zero external bundler dependencies:

1. `npm run clean` deletes `lib/`.
2. `npm run build:cjs` compiles `src/` to `lib/cjs/` using `tsconfig.cjs.json` (`"module": "CommonJS"`).
3. `npm run build:esm` compiles `src/` to `lib/esm/` using `tsconfig.esm.json` (`"module": "ES2022"`).
4. `npm run build:meta` runs `scripts/emit-package-types.mjs` to write `lib/cjs/package.json` (`{"type":"commonjs"}`) and `lib/esm/package.json` (`{"type":"module"}`).

All relative imports inside `src/` use explicit `.js` extensions (`./date/index.js`, `./date.js`) so both TypeScript ESM output and CommonJS output resolve cleanly without rewriting import specifiers.

## Verification Checklist

Before committing or releasing any change:

1. `npm run lint` — 0 errors, 0 warnings
2. `npm run format:check` — Prettier clean
3. `npm run typecheck` — strict TypeScript clean
4. `npm test` — builds CJS + ESM and passes all `tests/**/*.test.mjs` and `tests/**/*.test.cjs`
5. `npm pack --dry-run` — confirms only `lib/**/*`, `README.md`, and `package.json` are included
