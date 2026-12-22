import { integer, text } from 'drizzle-orm/sqlite-core';
import * as Crypto from 'expo-crypto';

/** UUID v4 text primary key, generated in app code on insert. */
export const primaryId = (columnName: string) =>
  text(columnName)
    .primaryKey()
    .$defaultFn(() => Crypto.randomUUID());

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
