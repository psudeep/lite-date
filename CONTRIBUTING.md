# Contributing to `lite-date`

Contributions, bug reports, and feature ideas are welcome!

## Principles

- **Zero runtime dependencies**: Never add packages to `dependencies` in `package.json`.
- **Node.js LTS floor**: Keep everything compatible with Node.js `>=20.0.0` (20, 22, 24, and active LTS).
- **Strict TypeScript**: No `any`, explicit return types on all exports, and full JSDoc comments.
- **Immutability**: Never mutate caller-provided `Date` instances.
- **Dual CJS & ESM parity**: Ensure every export works via default import, named import, dynamic `import()`, and CommonJS `require()`.

## Local Workflow

```bash
npm install
npm run format
npm run lint
npm run typecheck
npm test
```

## Pull Request Checklist

1. Add unit tests in `tests/` covering happy paths, invalid inputs, timezone/leap-year edge cases, and immutability.
2. Update `README.md` if adding or modifying public functions.
3. Confirm `npm run lint && npm run format:check && npm run typecheck && npm test` all pass.
