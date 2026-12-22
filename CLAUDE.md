# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

`AGENTS.md` holds the project rules (Expo docs-first policy, "think out loud", ask before guessing schema/product behaviour, work component-wise). Follow it. This file only adds commands and architecture.

## Workflow

Work file by file and function by function. Do not change more than one file without the user's explicit permission: name the next file and the planned change, then wait for approval.

## Commands

The repo uses npm (`package-lock.json`), so use `npx`, not `bunx`.

```bash
npm start              # expo start (dev server)
npm run ios | android | web
npm run lint           # expo lint
npm run typecheck      # tsc --noEmit
npm test               # jest (preset jest-expo)
npx jest src/constants/__tests__/theme.test.ts          # single test file
npx jest -t "resolves all four"                          # single test by name
npx expo install <pkg> # always use this to add dependencies (SDK-compatible versions)
```

Run lint and typecheck before declaring a task done.

Expo SDK is **58** (`expo ~58.1`, RN 0.88, React 19.3). Check the matching versioned docs before touching Expo APIs.

## Architecture

**One binary, two modules.** The app hosts a Money tracker and a Progress tracker. Each is an Expo Router group under `src/app/`: `(money)` and `(progress)`. Each group has its own `_layout.tsx` (a headerless `Stack`). `src/app/index.tsx` redirects to `/(money)`.

**Module and theme state is in React context, not the router.** `src/context/app-context.tsx` (`AppProvider` / `useAppContext`) holds `activeModule`, `themePreference` (`light | dark | system`), the resolved `colorMode`, and the derived `theme`. Two things follow:
- Switching modules needs two steps: `toggleModule()` updates context, then `router.replace(...)` changes the route group. `ModuleSwitchButton` (`src/components/module-switch-button.tsx`) does both and is rendered once in the root layout, floating above the `Stack`. A new way to switch modules must keep the context and the route in sync.
- `activeModule` is not derived from the URL. Deep-linking straight into `(progress)` will not update the theme unless something syncs them.

**Theming.** `src/constants/theme.ts` defines four themes (`moneyLight`, `moneyDark`, `progressLight`, `progressDark`), built by `getTheme(module, mode)` and `resolveThemeName`. Each theme carries `colors` and `fonts`. Components read the theme through `useTheme()` (`src/hooks/use-theme.ts`) and should not hardcode colors or font names. Money uses Poppins. Progress uses Bricolage Grotesque for display text, Space Grotesk for body text, and Space Mono for monospace. All fonts are registered in `src/constants/fonts.ts` (`APP_FONTS`). The root layout loads them with `useFonts` and holds the splash screen until they finish or error.

**Data layer.** Local SQLite through `expo-sqlite` with Drizzle ORM. `src/db/database.ts` opens `pace.db` synchronously at import time, enables WAL and foreign keys, and exports `db` (Drizzle) and `expoDb` (raw). `src/db/schema.ts` is still empty on purpose: tables are added only after the user approves them, so ask before adding any. `drizzle.config.ts` targets `./drizzle` for migrations with `driver: 'expo'`. `babel.config.js` and `metro.config.js` are set up to import `.sql` files (`babel-plugin-inline-import` plus a `sql` source extension) for Drizzle's Expo migrations. Cloud sync is planned but not part of the MVP.

**Config notes.** `app.json` enables `typedRoutes` and the React Compiler (`reactCompiler`), so skip manual `useMemo`/`useCallback` in new code unless there is a reason. Web output is `server`. `ios/` and `android/` do not exist (Continuous Native Generation), so change native config through `app.json` and plugins. Path alias `@/*` maps to `src/*` (also configured in the Jest `moduleNameMapper`).

## Tests

Jest with `jest-expo`. Tests sit next to the code in `__tests__/` folders, for example `src/constants/__tests__/theme.test.ts`.
