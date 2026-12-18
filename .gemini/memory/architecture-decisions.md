# Architecture Decision Records (ADRs)

## ADR-001: Zero Runtime Dependencies

- **Context**: `v0.0.5` accidentally listed `tsd` (a TypeScript type-testing dev tool) under `dependencies`, bloating installs for a library named `lite-date`.
- **Decision**: Remove all runtime `dependencies`. Use only built-in ECMAScript `Date` and `Intl` APIs.
- **Consequences**: Minimal install footprint (~7 kB tarball), zero transitive runtime vulnerabilities, instant installation.

## ADR-002: Dual CJS + ESM Build via Pure `tsc`

- **Context**: Modern Node.js (20, 22, 24+) applications use both CommonJS (`require`) and ES Modules (`import`), and TypeScript `NodeNext` enforces separate `.d.ts` files per module format.
- **Decision**: Compile `src/` twice with `tsconfig.cjs.json` (`lib/cjs/`) and `tsconfig.esm.json` (`lib/esm/`), then write `package.json` `{"type": ...}` markers via `scripts/emit-package-types.mjs` and expose them via `package.json` `exports`.
- **Consequences**: No third-party bundler (tsup/rollup/esbuild) to maintain; fast, predictable builds with accurate source maps and declaration maps.

## ADR-003: Local Calendar Parsing for `YYYY-MM-DD` and `DD/MM/YYYY`

- **Context**: In JavaScript, `new Date('2023-02-20')` is interpreted as UTC midnight (`2023-02-20T00:00:00Z`), which formats as `2023-02-19` in negative UTC offsets (e.g., Americas). Meanwhile `new Date('20/02/2023')` produces `Invalid Date`.
- **Decision**: `parseDate()` explicitly parses date-only `DD/MM/YYYY` and `YYYY-MM-DD` strings as validated local calendar dates (`new Date(year, month - 1, day)`) and rejects calendar rollovers (like `31/02/2023`). Full ISO timestamps with time/offset continue using native `new Date(str)`.
- **Consequences**: `formatDate('20/02/2023', 'YYYY-MM-DD')` and `addDays('2023-02-20', 2)` behave consistently across all timezones.

## ADR-004: Built-in `node:test` Runner

- **Context**: The repository had no committed test suite (`tests/` was even gitignored).
- **Decision**: Use Node's built-in `node:test` and `node:assert/strict` (stable in Node 20, 22, 24+) and test package self-imports in both `.mjs` and `.cjs`.
- **Consequences**: Zero external test dependencies, sub-100ms test execution, and direct validation of `package.json` `exports`.

## ADR-005: ESLint v10 Flat Config Replacing TSLint

- **Context**: TSLint was deprecated in 2019, and ESLint v9 reached end of support.
- **Decision**: Adopt ESLint v10 flat config (`eslint.config.mjs`) with `@eslint/js`, `typescript-eslint`, and `eslint-config-prettier`.
- **Consequences**: Modern, supported linting with 0 npm audit vulnerabilities and strict TypeScript rules (`no-explicit-any`, `explicit-function-return-type`).
