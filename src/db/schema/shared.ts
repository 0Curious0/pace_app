import { integer, text } from 'drizzle-orm/sqlite-core';

/**
 * UUID v4 text primary key, generated in app code on insert.
 * `expo-crypto` is required lazily so `drizzle-kit` (plain Node) can load this schema.
 */
export const primaryId = (columnName: string) =>
  text(columnName)
    .primaryKey()
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    .$defaultFn(() => (require('expo-crypto') as typeof import('expo-crypto')).randomUUID());

/** `created_at` / `updated_at` as unix epoch milliseconds. `updated_at` refreshes on every Drizzle update. */
export const timestamps = {
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
};
