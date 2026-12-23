# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

`AGENTS.md` holds the project rules (Expo docs-first policy, "think out loud", ask before guessing schema/product behaviour, work component-wise). Follow it. This file only adds commands and architecture.

## Workflow

Work file by file and function by function. Do not change more than one file without the user's explicit permission: name the next file and the planned change, then wait for approval. Ask one question at a time, with a recommendation. Keep `AGENTS.md` and `CLAUDE.md` in sync: when one changes, update the other in the same task.

## Commands

The repo uses npm (`package-lock.json`), so use `npx`, not `bunx`.

```bash
npm start              # expo start (dev server)
npm run ios | android | web
npm run lint           # expo lint
npm run typecheck      # tsc for the app, then tsc -p tsconfig.test.json for the db tests
npm test               # jest (preset jest-expo)
npx jest src/constants/__tests__/theme.test.ts          # single test file
npx jest -t "resolves all four"                          # single test by name
npx expo install <pkg> # always use this to add dependencies (SDK-compatible versions)
npx drizzle-kit generate --config drizzle.money.config.ts      # after changing src/db/schema/money
npx drizzle-kit generate --config drizzle.progress.config.ts   # after changing src/db/schema/progress
```

Run lint and typecheck before declaring a task done.

Expo SDK is **58** (`expo ~58.1`, RN 0.88, React 19.3). Check the matching versioned docs before touching Expo APIs.

## Architecture

**One binary, two modules.** The app hosts a Money tracker and a Progress tracker. Each is an Expo Router group under `src/app/`: `(money)` and `(progress)`. Each group has its own `_layout.tsx` (a headerless `Stack`). `src/app/index.tsx` redirects to `/(money)`.

**Module and theme state is in React context, not the router.** `src/context/app-context.tsx` (`AppProvider` / `useAppContext`) holds `activeModule`, `themePreference` (`light | dark | system`), the resolved `colorMode`, and the derived `theme`. Two things follow:
- Switching modules needs two steps: `toggleModule()` updates context, then `router.replace(...)` changes the route group. `ModuleSwitchButton` (`src/components/module-switch-button.tsx`) does both and is rendered once in the root layout, floating above the `Stack`. A new way to switch modules must keep the context and the route in sync.
- `activeModule` is not derived from the URL. Deep-linking straight into `(progress)` will not update the theme unless something syncs them.

**Theming.** `src/constants/theme.ts` defines four themes (`moneyLight`, `moneyDark`, `progressLight`, `progressDark`), built by `getTheme(module, mode)` and `resolveThemeName`. Each theme carries `colors` and `fonts`. Components read the theme through `useTheme()` (`src/hooks/use-theme.ts`) and should not hardcode colors or font names. Money uses Poppins. Progress uses Bricolage Grotesque for display text, Space Grotesk for body text, and Space Mono for monospace. All fonts are registered in `src/constants/fonts.ts` (`APP_FONTS`). The root layout loads them with `useFonts` and holds the splash screen until they finish or error.

**Data layer: two separate SQLite databases.** Money and Progress each have their own file (`money.db`, `progress.db`), Drizzle instance, schema folder, drizzle config and migrations. Nothing crosses between them, so there are no cross-database foreign keys, and both modules can have a `categories` table.
- `src/db/database.ts` opens both synchronously at import time (WAL and foreign keys on) and exports `moneyDb` / `progressDb` (Drizzle, typed with their schema) plus the raw `moneyExpoDb` / `progressExpoDb`.
- Schemas: one file per table in `src/db/schema/money/` and `src/db/schema/progress/`, each folder re-exported by its `index.ts`. `src/db/schema/shared.ts` has the `primaryId()` and `timestamps` helpers used by every table.
- Migrations: generated into `drizzle/money` and `drizzle/progress` and committed. Regenerate after any schema change. `DatabaseProvider` (`src/db/database-provider.tsx`, wrapped around `AppProvider` in the root layout) applies both with `useMigrations` on every launch. Drizzle records applied migrations, so after the first launch it only applies new ones. If a migration fails it shows an error and does not render the app. `babel.config.js` and `metro.config.js` handle the `.sql` imports in `migrations.js`.
- Schema conventions: UUID text primary keys from `expo-crypto` (`require`d lazily inside `primaryId`, because `drizzle-kit` loads the schema in plain Node, where a top-level `expo-crypto` import crashes on `__DEV__`; do not turn it into a normal import). Dates are unix epoch milliseconds (`integer({ mode: 'timestamp_ms' })`). Every table has `created_at` and `updated_at` (`updated_at` refreshes on Drizzle updates). Money amounts are positive integers in minor units, in one app-wide currency, and direction comes from `transaction_type`. Enums are uppercase text with a matching `CHECK` constraint. Money `categories` carry `icon` (an app-defined key such as `groceries`, default `other`) and `icon_color` (a theme palette key such as `plum`, default `plum`); the UI maps both to a glyph and a tile color per theme, the glyph is always white, and the user can change either at any time. Neither has a `CHECK`. Schema changes need the user's approval first.
- Migrations and `CHECK`s: SQLite cannot add a `CHECK` to an existing table, so `drizzle-kit` rebuilds the table (create, copy, drop, rename). That rebuild copies columns that do not exist yet in the old table and drops a table other tables reference, so it fails. Put every `CHECK` in the table's first migration. Add later columns without a `CHECK` so the migration is a plain `ALTER TABLE ... ADD`, and read each generated migration before trusting it (a rebuild shows `__new_<table>` and `DROP TABLE`). A rebuild also fails or silently deletes data: Drizzle runs migrations in a transaction, where `PRAGMA foreign_keys=OFF` does nothing, so dropping a parent table deletes its `CASCADE` children and is blocked by `RESTRICT` children. `drizzle-kit` can also drop `ON DELETE ...` from an `ALTER TABLE ... ADD` of a foreign-key column; if so, hand-edit that one line of the unapplied migration and add a test that fails without the edit. While the app has not shipped, squash instead: delete `drizzle/<module>`, regenerate one fresh `0000`, and wipe the simulator's app data (it remembers the old migrations). Once anyone else has the app installed, only add migrations on top.
- Rules the database enforces: see the constraints in the schema files. Rules it cannot enforce are left to app code (the logic layer, not yet written): a transaction's `transaction_type` is copied from its category; a category's type cannot change once used; shared-transaction shares sum to the total; the seeded "Settlement" categories and the user's `people` row (`is_current_user`) are protected; settling a due creates an `INCOME`/`EXPENSE` transaction linked to the same shared transaction; recurring-rule catch-up (every missed run, dated at its due date, anchored on `start_at`'s day for month steps) runs in one DB transaction, and the rule is deleted when its series ends.
- Money model in brief: the user always pays shared bills in full (full-amount `EXPENSE`, linked by `transactions.shared_transaction_id`); the other people's shares become `due_transactions`. A due can be flipped between Paid and Due: marking it paid stamps `settled_at` and creates the `INCOME`/`EXPENSE` transaction, stored in `due_transactions.settlement_transaction_id` (`ON DELETE SET NULL`); flipping back deletes that transaction and clears both columns, and deleting the transaction directly also clears `settled_at` (app code). Category deletion is blocked by default (RESTRICT); a confirmed "delete everything" is app code.
- Progress model in brief: `time_sessions` holds all tracked time. `pomodoro_events` are single work intervals (breaks are not stored). A Pomodoro session points at its event through `time_sessions.pomodoro_event_id` (the only link). Deleting a project cascades to its sessions and events. A running timer is not in the database: it lives in the `expo-sqlite/kv-store` keys `active_timer` and `pomodoro_cycle` (breaks taken in the current cycle), and a row is written only when the timer stops. Elapsed time is `now - started_at`, so backgrounding does not matter.
- UI decisions (the schema wins over the Figma designs where they disagree): shared bills are always paid by the user, so shared rows never say "Added by"; a row's subtitle lists the other people involved, without the user. The Shared tab has a slim two-option bar, **Shared** | **Due**; the Due view holds the people list with their due amounts and "Add person", and a person opens the detail screen. Each due row has a Paid/Due status flag (avoid the word "Settle" in labels) and the person screen has an "All settled" button. Category tiles use the category's `icon` and `icon_color` with a white glyph. "Available balance" is total income minus total expenses (no opening balance). The transaction details sheet always shows the time.
- Money display: amounts are integers in minor units, formatted by `formatMoney` / `formatSignedMoney` in `src/lib/money.ts`. They take an optional `MoneyFormat` (`{ symbol, grouping }`, grouping `INTERNATIONAL` = 1,234,567 or `INDIAN` = 12,34,567). The currency and grouping are a user setting (planned: kv-store plus a settings context and a `useFormatMoney()` hook, chosen on the Profile screen); until then `DEFAULT_MONEY_FORMAT` (`$`, international) applies. Changing it only changes display and never converts stored amounts. Screens should not pass a format themselves once the hook exists. For signed display the caller passes `-amount` for an expense and `+amount` for income, since stored amounts are positive.
- Palette: Money themes use the Figma palette in `src/constants/theme.ts`. Besides the base colors, themes carry `plum`, `lightPlum`, `onPlum` and `green`; a category's `icon_color` key resolves through them so tiles change between light and dark. Progress theme values for those four tokens, and `border`, `success`, `warning` and `danger` in Money, are placeholders.
- Cloud sync is planned but not part of the MVP.

**Logic layer (structure agreed, not yet built).** Layers, each importing only from the ones below it:
1. UI (`src/app/`, `src/components/`): screens and forms. Never touches the database.
2. Hooks (`src/hooks/`): connect React state to data functions.
3. Use-cases (`src/data/<module>/`): one function per user action (create a shared transaction, settle a due, recurring catch-up). They validate input, enforce the app-level rules above, and wrap multi-table work in one DB transaction. They throw typed errors with a code; the UI maps codes to messages.
4. Queries (`src/data/<module>/`): single-table reads and writes with no business rules.
5. Database (`src/db/`): schema, migrations, connections, constraints.

Also: pure helpers with no database or React in `src/lib/` (recurring-date math, splitting an amount, money formatting), first-launch seeding in `src/data/bootstrap.ts`, and the kv timer state in `src/data/progress/timer-state.ts`. Layers 3 and 4 are plain functions that take the database as an optional last argument (`createCategory(input, db = moneyDb)`), typed as `MoneyDb` / `ProgressDb` from `src/db/types.ts`, so the app (`expo-sqlite`) and tests (`better-sqlite3`) both fit. The two modules never import each other.

**Config notes.** `app.json` enables `typedRoutes` and the React Compiler (`reactCompiler`), so skip manual `useMemo`/`useCallback` in new code unless there is a reason. Web output is `server`. `ios/` and `android/` do not exist (Continuous Native Generation), so change native config through `app.json` and plugins. Path alias `@/*` maps to `src/*` (also configured in the Jest `moduleNameMapper`).

## Tests

Jest with `jest-expo`. Tests sit next to the code in `__tests__/` folders, for example `src/constants/__tests__/theme.test.ts`.

Database tests (`src/db/__tests__/*-schema.test.ts`) run the committed `drizzle/<module>/*.sql` migrations in an in-memory `node:sqlite` database (`openTestDb` in `src/db/testing/`, kept outside `__tests__` so Jest does not run it as a test). They check constraints, indexes and delete rules against the real migration SQL, so regenerate the migrations after a schema change or the tests run against stale SQL.

`src/db/__tests__/migrations-in-sync.test.ts` runs `drizzle-kit generate` on a scratch copy for each module and fails if the schema has a change with no migration. If it fails, generate the migration and read the SQL. Tests that go through Drizzle (queries and use-cases) use `openTestMoneyDb()` / `openTestProgressDb()` from `src/db/testing/open-test-drizzle.ts`: an in-memory `better-sqlite3` database with the committed migrations applied (close with `db.$client.close()`). That helper also mocks `expo-crypto` with Node's `randomUUID`, because `jest-expo` stubs the native module and `randomUUID()` would return `undefined`, leaving row ids empty. A test that imports the schema without going through that helper needs the same mock. The helper files are excluded from the main `tsconfig.json` and checked by `tsconfig.test.json`, which adds the Node types; keep Node-only code inside `src/db/testing` and `src/db/__tests__` so Node globals do not leak into app code.
