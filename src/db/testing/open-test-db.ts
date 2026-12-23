import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

export type DbModule = 'money' | 'progress';

const STATEMENT_BREAKPOINT = '--> statement-breakpoint';

/**
 * Open an in-memory SQLite database with the committed migrations for `module` applied
 * and foreign keys on, matching the app's connection setup.
 * Regenerate the migrations (`drizzle-kit generate`) after changing a schema, or tests run against stale SQL.
 */
export function openTestDb(module: DbModule): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');

  const migrationsDir = join(process.cwd(), 'drizzle', module);
  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    for (const statement of readFileSync(join(migrationsDir, file), 'utf8').split(STATEMENT_BREAKPOINT)) {
      db.exec(statement);
    }
  }
  return db;
}

/** Insert one row. `created_at` and `updated_at` default to 0 so tests only state what matters. */
export function insert(db: DatabaseSync, table: string, row: Record<string, SQLInputValue>): void {
  const values = { created_at: 0, updated_at: 0, ...row };
  const columns = Object.keys(values);
  const placeholders = columns.map(() => '?').join(', ');
  db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`).run(
    ...Object.values(values)
  );
}

/** Count the rows of `table`, optionally filtered by a `WHERE` clause. */
export function count(db: DatabaseSync, table: string, where = '1 = 1'): number {
  const row = db.prepare(`SELECT count(*) AS n FROM ${table} WHERE ${where}`).get() as { n: number };
  return row.n;
}
