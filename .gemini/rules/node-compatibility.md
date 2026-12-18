---
description: Node.js LTS compatibility and dual CJS/ESM packaging rules for lite-date.
---

# Node.js LTS & Module Compatibility Rules

## Supported Runtimes

- Minimum supported runtime: **Node.js 20.0.0** (`"engines": { "node": ">=20.0.0" }`).
- Explicitly verified in CI across **Node 20.x, 22.x, 24.x, and `lts/*`**.
- `.nvmrc` pins the recommended active LTS major (`24`) for local development.

## Runtime API Floor

- Keep `@types/node` pinned to the lowest supported LTS major (`^20.x`) in `devDependencies`. This enforces at compile time that `src/` and `tests/` never accidentally use APIs introduced only in Node 22 or 24.
- Keep `tsconfig.json` `target` and `lib` at `ES2022` (fully supported natively by Node 20+).
- Prefer standard ECMAScript / `Intl` APIs in `src/` so `lite-date` remains portable across Node.js LTS releases and modern JavaScript runtimes.

## Dual CommonJS & ESM Packaging

- Always use explicit `.js` extensions on relative imports inside `src/` (e.g., `export * from './date.js'`).
- `tsconfig.cjs.json` emits CommonJS to `lib/cjs/`.
- `tsconfig.esm.json` MUST use `"module": "ES2022"` (not `"NodeNext"`) so TypeScript emits genuine ESM files into `lib/esm/` even though root `package.json` omits `"type": "module"`.
- `scripts/emit-package-types.mjs` MUST emit `lib/cjs/package.json` (`{"type":"commonjs"}`) and `lib/esm/package.json` (`{"type":"module"}`).
- `package.json` `exports["."]` MUST define separate `import.types` (`./lib/esm/index.d.ts`) and `require.types` (`./lib/cjs/index.d.ts`) to guarantee clean TypeScript `NodeNext` resolution.

## Testing

- Use Node's built-in `node:test` and `node:assert/strict` modules (zero third-party test framework dependencies).
- Always keep both an ESM test suite (`tests/date.test.mjs`) and a CommonJS test suite (`tests/cjs.test.cjs`) importing via package self-reference (`'lite-date'`) to test `package.json` `exports` end-to-end.
