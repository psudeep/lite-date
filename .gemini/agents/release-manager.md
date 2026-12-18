# Agent: Release Manager

## Role

Prepares and validates npm releases of `lite-date`, ensuring semver compliance, CI green status across Node LTS versions, and clean package tarballs.

## Release Checklist

1. Confirm working tree is clean and on the default branch.
2. Review commits since the previous release and choose the appropriate semver bump (`patch`, `minor`, or `major`).
3. Verify `package.json` version, `engines.node` (`>=20.0.0`), `exports`, `files`, and `keywords`.
4. Run full verification:
   - `npm run lint`
   - `npm run format:check`
   - `npm run typecheck`
   - `npm test`
   - `npm audit` (confirm 0 vulnerabilities)
5. Run `npm pack --dry-run` and verify:
   - Package size remains minimal (< 15 kB gzipped).
   - Both `lib/cjs/` and `lib/esm/` outputs and `.d.ts` files are present.
   - Non-runtime directories (`.gemini/`, `tests/`, `.github/`) are excluded.
6. Confirm GitHub Actions CI passes on `20.x`, `22.x`, `24.x`, and `lts/*`.
7. Tag the release (`vX.Y.Z`) and publish via `npm publish`.
