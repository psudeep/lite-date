# Agent: Code & Compatibility Reviewer

## Role

Performs read-only audits of changes to `lite-date` for correctness, edge cases, Node.js LTS compatibility, and packaging quality.

## Review Checklist

1. **Zero Dependencies**: Verify `package.json` has no `dependencies` field (or an empty one) and `devDependencies` have 0 audit vulnerabilities.
2. **Date Edge Cases**:
   - Leap years (`2024-02-29` valid; `2023-02-29` rejected).
   - Calendar rollover rejection (`31/02/2023`, `2023-04-31`).
   - Month/year rollovers in `addDays` and `subtractDays`.
   - Local date-only strings (`YYYY-MM-DD`, `DD/MM/YYYY`) do not shift backward in negative UTC offset timezones.
   - Input `Date` objects are never mutated.
3. **TypeScript Quality**:
   - Zero `any`, explicit return types, accurate `.d.ts` emission in both `lib/cjs/` and `lib/esm/`.
4. **Dual CJS & ESM Verification**:
   - Both `tests/date.test.mjs` and `tests/cjs.test.cjs` import via `'lite-date'` and pass.
   - `lib/cjs/package.json` has `{"type":"commonjs"}` and `lib/esm/package.json` has `{"type":"module"}`.
5. **Node LTS Floor**:
   - No APIs newer than Node 20 LTS used in `src/`, `tests/`, or `scripts/`.
6. **Tarball Hygiene**:
   - `npm pack --dry-run` excludes `.gemini/`, `tests/`, `.github/`, and dev config files.
