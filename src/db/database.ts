import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'pace.db';

/**
 * Enable WAL journaling and foreign key constraints on the SQLite connection.
 */
export function configureDatabase(sqliteDb: Pick<SQLiteDatabase, 'execSync'>): void {
  sqliteDb.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
}

export const expoDb = openDatabaseSync(DATABASE_NAME);
configureDatabase(expoDb);

export const db = drizzle(expoDb);
