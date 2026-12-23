import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type * as moneySchema from './schema/money';
import type * as progressSchema from './schema/progress';

/**
 * Synchronous Drizzle database types shared by the app (`expo-sqlite`) and tests (`better-sqlite3`).
 * Data-layer functions take these, so they never depend on a specific driver.
 */
export type MoneyDb = BaseSQLiteDatabase<'sync', any, typeof moneySchema>;
export type ProgressDb = BaseSQLiteDatabase<'sync', any, typeof progressSchema>;
