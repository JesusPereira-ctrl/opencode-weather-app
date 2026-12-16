# AGENTS.md

## What this is

Weather CLI app in progress (goal stated in `README.md`, written in Spanish): an interactive
console app where the user picks options from a menu (default city, list of saved cities,
search/add, delete, set default, °C settings, exit) and, ultimately, ships as a compiled
executable binary.

- Entry point: `index.ts` (currently just a stub — `console.log("Hello via Bun!")`).
- Stack: **Bun** + **OpenMeteo** (no framework, no tests yet, no CI).
- The two-step HTTP flow is documented in `README.md`: geocoding
  (`geocoding-api.open-meteo.com/v1/search`) → forecast (`api.open-meteo.com/v1/forecast`).

## Commands

- Run: `bun index.ts`
- Typecheck (the only script): `bun run typecheck` → runs `bun check`. Verified passing.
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
