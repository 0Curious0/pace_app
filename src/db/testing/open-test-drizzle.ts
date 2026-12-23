import Database from 'better-sqlite3';
import { jest } from '@jest/globals';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { join } from 'node:path';

import * as moneySchema from '../schema/money';
import * as progressSchema from '../schema/progress';

// Under jest-expo, `expo-crypto`'s native module is stubbed and `randomUUID()` returns undefined,
// which would leave row ids empty. Use Node's implementation so generated ids are real UUIDs.
// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock('expo-crypto', () => ({ randomUUID: () => require('node:crypto').randomUUID() }));

function openMigrated<TSchema extends Record<string, unknown>>(
  module: 'money' | 'progress',
  schema: TSchema
) {
  const client = new Database(':memory:');
  client.pragma('foreign_keys = ON');
  const db = drizzle(client, { schema });
  migrate(db, { migrationsFolder: join(process.cwd(), 'drizzle', module) });
  return db;
}

/** In-memory Money database with the committed migrations applied. Close with `db.$client.close()`. */
export const openTestMoneyDb = () => openMigrated('money', moneySchema);

/** In-memory Progress database with the committed migrations applied. Close with `db.$client.close()`. */
export const openTestProgressDb = () => openMigrated('progress', progressSchema);
