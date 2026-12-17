# AGENTS.md

## What this is

Weather CLI app (goal stated in `README.md`, written in Spanish): an interactive
console app where the user picks options from a menu (default city, list of saved cities,
search/add, delete, set default, 7-day forecast, °C/°F settings, exit) and, ultimately,
ships as a compiled executable binary.

- Entry point: `src/index.ts` (real app — loads config, renders menu, dispatches to actions).
- Stack: **Bun** + **OpenMeteo** (no framework, no tests yet, no CI).
- The two-step HTTP flow is documented in `README.md`: geocoding
  (`geocoding-api.open-meteo.com/v1/search`) → forecast (`api.open-meteo.com/v1/forecast`).
- Source is split into layers under `src/`: `actions/` (menu operations),
  `presentation/` (menu, input, output), `storage/` (cities/settings persistence),
  `types/`, `api/` (OpenMeteo), `utils/` (format, constants, colors).
- Persisted data lives in the user config dir (`%APPDATA%/weather-cli`, etc.) as
  `cities.json` + `settings.json`; a legacy single `config.json` is migrated on startup.

## Commands

- Run: `bun run start` (or `bun run src/index.ts`)
- Dev (watch): `bun run dev`
- Build binary: `bun run build` → `bun build --compile src/index.ts --outfile weather-cli`
- Typecheck: `bun check` (there is no `typecheck` script in `package.json`). Verified passing.
- Tests: none exist yet; when adding them use `bun test` (`bun:test`), not jest/vitest.
- Install deps: `bun install` (lockfile is `bun.lock`).

## Conventions that are easy to miss

- **Bun-only toolchain.** Use `bun`, `bunx`, `bun test`, `bun build` — never
  `node`, `npm`, `npx`, `yarn`, `pnpm`, `vite`, `express`. `bun-instructions.md` has the
  full Bun ruleset (Bun APIs, built-ins like `Bun.file`/`Bun.serve`, auto-loaded `.env` —
  don't add dotenv). It's a Cursor-format rules file, so read it explicitly; nothing else
  loads it automatically.
- **User-facing text is Spanish** (menu labels, prompts, README). Keep new UI strings in
  Spanish to match the target menu in `README.md`.
- TS config is strict with `noUncheckedIndexedAccess` and `verbatimModuleSyntax`; typecheck
  with `bun check`, not `tsc`.
- No lint/format tooling is configured — don't invent one unless asked.
- Puedes usar `@bun-instructions` para obtener instrucciones de Bun.
