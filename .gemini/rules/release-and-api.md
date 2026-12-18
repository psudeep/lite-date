---
description: Public API contract, backward compatibility, and npm release rules for lite-date.
---

# Release & API Contract Rules

## Backward Compatibility

- **Dual export style**: Keep both:
  1. Legacy namespace export: `const { litedate } = require('lite-date')` / `import { litedate } from 'lite-date'`
  2. Top-level named exports: `const { formatDate } = require('lite-date')` / `import { formatDate } from 'lite-date'`
- **Additive-only evolution**: Never remove or rename an exported function or break an existing return format without a major semver bump and migration note in `README.md`.
- **Published files hygiene**: Keep `package.json` `"files"` scoped strictly to `["lib/**/*", "README.md"]`. Never publish `.gemini/`, `tests/`, `.github/`, or `scripts/` to the npm tarball.

## Pre-Publish Gate

`prepublishOnly` enforces:
1. `npm run lint`
2. `npm run typecheck`
3. `npm test`

Additionally, verify `npm pack --dry-run` before publishing to inspect tarball contents and size.
