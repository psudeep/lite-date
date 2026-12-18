---
description: TypeScript, immutability, validation, and formatting standards for lite-date.
---

# Coding Standards

## TypeScript & Typing

- **Strict mode always**: Never relax `strict`, `noUncheckedIndexedAccess`, or `isolatedModules` in `tsconfig.json`.
- **Zero `any`**: Never use `any` in `src/`. Use explicit domain types (`DateInput`, `DayName`) or `unknown` with runtime narrowing.
- **Explicit return types**: Every exported function in `src/` must declare an explicit return type (`@typescript-eslint/explicit-function-return-type`).
- **JSDoc on exports**: Document every exported function and type with concise JSDoc comments so generated `.d.ts` files provide rich editor IntelliSense.

## Function Design & Immutability

- **Never mutate caller inputs**: Always clone `Date` instances via `parseDate()` before performing date arithmetic (`setDate`, etc.).
- **Validate at boundaries**:
  - Invalid calendar dates (e.g., `'31/02/2023'`, `'2023-02-30'`, `new Date('invalid')`, `NaN`) must throw `RangeError`.
  - Wrong argument types (e.g., non-string `format`, non-finite `days`, `null`/`undefined` date input) must throw `TypeError`.
- **Deterministic optional date parameter**: Functions reading the current clock (`now`, `timestamp`, `month`, `tzoffset`, `day`, `utc`) should accept an optional `date?: DateInput` so they are trivially unit-testable without global clock mocks.
- **Single-pass token replacement**: In `formatDate`, always use a single regex pass so token values cannot be accidentally re-matched by later replacements.
- **No `console.log` or dead code** in `src/`.

## Dependencies & Style

- **Zero runtime dependencies**: Do not add anything to `dependencies` in `package.json`.
- **Formatting**: Run `npm run format` (Prettier) and `npm run lint` (ESLint) before finishing any code edit.
