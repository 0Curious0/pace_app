import { sql } from 'drizzle-orm';
import { check, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';

/** Optional labels for filtering projects. Projects exist without them. */
export const categories = sqliteTable(
  'categories',
  {
    categoryId: primaryId('category_id'),
    name: text('name').notNull(),
    description: text('description'),
    ...timestamps,
  },
  (t) => [check('chk_categories_name', sql`length(trim(${t.name})) > 0`)]
);
