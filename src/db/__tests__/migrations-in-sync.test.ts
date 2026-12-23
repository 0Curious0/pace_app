import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const SCRATCH = join('node_modules', '.cache', 'pace-migration-check');

const listMigrations = (dir: string) => readdirSync(dir).filter((file) => file.endsWith('.sql'));

/**
 * Run `drizzle-kit generate` for a module on a scratch copy of its migrations folder and return
 * the migration files it would add. An empty list means the schema is fully migrated.
 */
function pendingMigrations(module: 'money' | 'progress'): string[] {
  const scratch = join(SCRATCH, module);
  rmSync(join(ROOT, scratch), { recursive: true, force: true });
  mkdirSync(join(ROOT, SCRATCH), { recursive: true });
  cpSync(join(ROOT, 'drizzle', module), join(ROOT, scratch), { recursive: true });
  const before = listMigrations(join(ROOT, scratch));

  try {
    execFileSync(
      join(ROOT, 'node_modules', '.bin', 'drizzle-kit'),
      ['generate', '--dialect', 'sqlite', '--schema', `./src/db/schema/${module}`, '--out', `./${scratch}`],
      { cwd: ROOT, stdio: 'pipe', timeout: 60_000 }
    );
    return listMigrations(join(ROOT, scratch)).filter((file) => !before.includes(file));
  } finally {
    rmSync(join(ROOT, scratch), { recursive: true, force: true });
  }
}

describe('committed migrations cover the schema', () => {
  it.each(['money', 'progress'] as const)(
    '%s: no schema change is missing a migration',
    (module) => {
      expect(existsSync(join(ROOT, 'drizzle', module))).toBe(true);
      // If this fails, run `npx drizzle-kit generate --config drizzle.<module>.config.ts`
      // and read the generated SQL before committing it.
      expect(pendingMigrations(module)).toEqual([]);
    },
    60_000
  );
});
