# Known Quirks & Engineering Memory

## Backward-Compatibility Details

1. **`now()` return format**:
   - Returns `YYYY-MM-DD HH:mm:ss:<epochMs>` (e.g. `2026-12-18 18:43:48:1797600000000`).
   - Note that the trailing segment is full Unix epoch milliseconds (`date.getTime()`), NOT 3-digit sub-second milliseconds. This matches `v0.0.5` behavior and is preserved intentionally.
2. **`tzoffset()` return format**:
   - Returns `"+ 5.5"`, `"- 5"`, `"+ 0"` (sign, space, decimal hours).
   - Fixed a subtle `v0.0.5` quirk where UTC (`offset === 0`) produced `"- 0"` instead of `"+ 0"`.
3. **Dual Export Names**:
   - Legacy `v0.0.5` users accessed functions via `const { litedate } = require('lite-date')` (note lowercase `litedate`).
   - `v1.0.0` keeps `litedate` AND also exports all functions directly at the top level.

## Build & Tooling Gotchas

1. **`tsconfig.esm.json` module setting**:
   - Because the root `package.json` intentionally omits `"type": "module"` (to keep CommonJS as the default root mode while publishing dual CJS+ESM), setting `"module": "NodeNext"` in `tsconfig.esm.json` causes `tsc` to emit CommonJS files into `lib/esm/`!
   - Always keep `"module": "ES2022"` and `"moduleResolution": "Bundler"` in `tsconfig.esm.json`.
2. **ESLint on `.cjs` test files**:
   - `eslint.config.mjs` explicitly disables `@typescript-eslint/no-require-imports` for `**/*.cjs` so `tests/cjs.test.cjs` can test CommonJS `require('lite-date')`.
3. **Format tokens & literal escaping**:
   - `formatDate` and `formatInTimeZone` support `YYYY`, `YY`, `MMMM`, `MMM`, `MM`, `DD`, `dddd`, `ddd`, `HH`, `hh`, `mm`, `ss`, `SSS`, `A`, and `a`.
   - Escape literal text inside square brackets (`[at]`, `[T]`, `[UTC]`) so letters like `a` or `A` inside words are not replaced as meridiem tokens.
4. **End-of-month & leap-day clamping**:
   - `addMonths` and `addYears` clamp dates to the last valid day of the target month (e.g., `2026-01-31` + 1 month -> `2026-02-28`, `2024-02-29` + 1 year -> `2025-02-28`) rather than rolling into March.
