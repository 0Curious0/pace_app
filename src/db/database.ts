import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import * as moneySchema from './schema/money';
import * as progressSchema from './schema/progress';

export const MONEY_DATABASE_NAME = 'money.db';
export const PROGRESS_DATABASE_NAME = 'progress.db';

/**
 * Enable WAL journaling and foreign key constraints on a SQLite connection.
 */
export function configureDatabase(sqliteDb: Pick<SQLiteDatabase, 'execSync'>): void {
  sqliteDb.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
}

export const moneyExpoDb = openDatabaseSync(MONEY_DATABASE_NAME);
configureDatabase(moneyExpoDb);
export const moneyDb = drizzle(moneyExpoDb, { schema: moneySchema });

export const progressExpoDb = openDatabaseSync(PROGRESS_DATABASE_NAME);
configureDatabase(progressExpoDb);
export const progressDb = drizzle(progressExpoDb, { schema: progressSchema });
