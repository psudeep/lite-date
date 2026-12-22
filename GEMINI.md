---
description: Project guidelines, architecture, commands, and conventions for the lite-date npm package.
---

# `lite-date` — Project Guide (`GEMINI.md`)

`lite-date` is a fast, **zero-dependency**, lightweight date and time utility library for Node.js and TypeScript. It ships dual **CommonJS** and **ESM** builds with full TypeScript declarations and targets **Node.js 20, 22, 24, and all active/future LTS releases** (`engines.node: ">=20.0.0"`).

## Core Principles

1. **Zero Runtime Dependencies**: Never add packages to `dependencies` in `package.json`. Keep the published tarball minimal, fast to install, and free of transitive supply-chain alerts.
2. **Strict TypeScript**: `strict: true`, `exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`, explicit return types on exported functions, and zero `any`.
3. **Immutability & Determinism**: Never mutate caller-supplied `Date` instances. Time-sensitive helpers accept optional reference/date parameters so callers and tests stay deterministic.
4. **Universal Import Ergonomics & Backward Compatibility**:
   - Default TypeScript / ESM import: `import litedate from 'lite-date'`
   - Tree-shakeable named imports: `import { formatDate, addMonths, diff } from 'lite-date'`
   - Dynamic ESM import: `const litedate = await import('lite-date')`
   - Legacy namespace export: `import { litedate } from 'lite-date'` / `require('lite-date').litedate`
   - Direct CommonJS: `const litedate = require('lite-date')`
5. **Dual CJS & ESM Parity**: Every public function and type must resolve cleanly from both `require('lite-date')` and `import ... from 'lite-date'` across Node 20, 22, 24, and newer LTS versions.

## Repository Layout

```text
lite-date/
├── src/
│   ├── index.ts                # Public entrypoint (default export, `litedate` namespace, top-level named exports, types)
│   └── date/
│       ├── index.ts            # Barrel re-export for all public date modules
│       ├── types.ts            # Shared types (`DateInput`, `DayName`, `DateUnit`, `SafeParseResult`, `FormatDateOptions`, `ParseDateOptions`, etc.)
│       ├── errors.ts           # Typed `DateParseError` class & `DateParseErrorCode` union
│       ├── validators.ts       # `assertValidTimeZone`, `assertValidOffset`, `getISOWeeksInYear`, `assertValidISOWeek`, `assertNoCalendarRollover`
│       ├── locale-cache.ts     # Bounded LRU `Intl` dictionary cache, `normalizeLocaleText`, `normalizeLocaleDigits`
│       ├── parse.ts            # `parseDate` (standard + locale pattern round-trip), `safeParseDate`, `parseISOStrict`, `isValidDate`
│       ├── format.ts           # `formatDate` (locale + timezone + dayPeriod + ISO week + offset tokens), `now`, `utc`, `relativeTime`
│       ├── locale.ts           # `formatLocaleDate`, `getMonthNames`, `getWeekdayNames`, `getLocaleWeekStart`, `isValidLocale`
│       ├── timezone.ts         # `utcToIST`, `istToUTC`, `toIST`, `toUTC`, `convertTimeZone`, `parseInTimeZone`, `formatInTimeZone`, `toISOStringWithOffset`, `getTimeZoneOffset*`, `resolveTimeZone`, `isValidTimeZone`
│       ├── epoch.ts            # `dateToEpoch`, `toEpochSeconds`, `toEpochMs`, `fromEpoch`, `epochToTimestamp`
│       ├── arithmetic.ts       # `add`, `subtract`, `add/subtractSeconds..Years`
│       ├── compare.ts          # `diff`, `isBefore`, `isAfter`, `isSameDay/Month/Year`, `isBetween`, `clampDate`, `isToday..Tomorrow`, `isWeekend`, `isLeapYear`, `minDate`, `maxDate`
│       ├── boundaries.ts       # `startOf/endOfDay`, `Week`, `Month`, `Year`, `eachDayOfInterval`
│       ├── week.ts             # `isWeekday`, `isSameWeek`, `getWeekDates`, `getWeekRange`, `weekOfMonth`, `weeksInYear`, `add/subtract/diffBusinessDays`, `next/previousDayOfWeek`
│       ├── duration.ts         # `parseDuration`, `formatDuration`, `toMilliseconds`, `toSeconds`, `timeOfDay`, `setTime`
│       └── info.ts             # `timestamp`, `unix`, `day`, `month`, `timezone`, `tzoffset`, `daysInMonth`, `quarter`, `dayOfYear`, `weekOfYear`
├── tests/
│   ├── date.test.mjs           # ESM core test suite using built-in `node:test`
│   ├── roundtrip.test.mjs      # 15-locale automated round-trip & strict validation matrix
│   ├── browser.test.mjs        # Isolated VM browser CDN bundle verification
│   ├── cjs.test.cjs            # CommonJS compatibility test suite
│   └── types.test.ts           # TypeScript `NodeNext` consumer export verification
├── scripts/
│   ├── build-browser.mjs       # Builds minified IIFE browser bundle (`lib/browser/lite-date.min.js`)
│   └── emit-package-types.mjs  # Emits lib/cjs/package.json and lib/esm/package.json markers
├── lib/                        # Build artifacts (gitignored; published to npm via `files`)
├── .github/
│   ├── dependabot.yml          # Weekly npm & GitHub Actions update automation
│   └── workflows/
│       ├── ci.yml              # CI matrix (Node 20.x, 22.x, 24.x, lts/*)
│       └── release.yml         # Tag-triggered npm publish with `--provenance`
├── .gemini/                    # Project context, rules, specialized agents, and engineering memory
├── GEMINI.md                   # This file (always-on workspace instructions)
├── SECURITY.md                 # Vulnerability disclosure policy
├── CONTRIBUTING.md             # Contributor workflow & standards
├── CHANGELOG.md                # Release history
└── eslint.config.mjs           # ESLint v10 flat config with typescript-eslint + Prettier
```

## Development Commands

| Command | Purpose |
| :--- | :--- |
| `npm run build` | Clean `lib/`, compile CJS + ESM outputs, emit sub-package `type` markers |
| `npm run typecheck` | Run strict TypeScript type checking on `src/` |
| `npm run typecheck:exports` | Verify built `package.json` `exports` against `tests/types.test.ts` |
| `npm test` | Build package, typecheck exports, and run ESM + CJS test suites via `node --test` |
| `npm run lint` | Run ESLint across `src/`, `tests/`, and `scripts/` |
| `npm run format` | Format source, tests, and scripts with Prettier |
| `npm run format:check` | Verify formatting in CI without modifying files |
| `npm pack --dry-run` | Preview exact tarball contents before publishing to npm |

## Additional Context in `.gemini/`

- **Project Context**: `.gemini/context.md`
- **Rules**: `.gemini/rules/coding-standards.md`, `.gemini/rules/node-compatibility.md`, `.gemini/rules/release-and-api.md`
- **Agent Personas**: `.gemini/agents/maintainer.md`, `.gemini/agents/reviewer.md`, `.gemini/agents/release-manager.md`
- **Engineering Memory**: `.gemini/memory/architecture-decisions.md`, `.gemini/memory/known-quirks.md`
