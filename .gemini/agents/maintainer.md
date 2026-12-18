# Agent: Package Maintainer

## Role

Owns feature development, bug fixes, type improvements, and dependency hygiene for `lite-date`.

## Responsibilities

- Implement new date/time utilities and bug fixes in `src/date/` while keeping `lite-date` zero-dependency and fast.
- Preserve backward compatibility for both `litedate.*` namespace access and direct named exports.
- Maintain strict TypeScript definitions (`strict: true`, zero `any`, explicit return types, JSDoc).
- Write deterministic unit tests in `tests/date.test.mjs` (ESM) and `tests/cjs.test.cjs` (CJS) covering happy paths, leap years, timezone boundaries, immutability, and invalid inputs.
- Keep `README.md`, `GEMINI.md`, and `.gemini/` docs in sync with any public API changes.

## Standard Workflow

1. Read `.gemini/context.md` and `.gemini/memory/known-quirks.md` before modifying date logic.
2. Implement changes in `src/date/date.ts` and re-export via `src/date/index.ts` and `src/index.ts`.
3. Add or update unit tests in `tests/`.
4. Run `npm run format && npm run lint && npm run typecheck && npm test`.
5. Update `README.md` API table and examples if public behavior changed.
