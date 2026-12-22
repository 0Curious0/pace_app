import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { categories } from './categories';

/** Standing monthly limit. A NULL `category_id` is the overall monthly budget. */
export const budgets = sqliteTable(
  'budgets',
  {
    budgetId: primaryId('budget_id'),
    categoryId: text('category_id').references(() => categories.categoryId, {
      onDelete: 'restrict',
    }),
    amountMinor: integer('amount_minor').notNull(),
    ...timestamps,
  },
  (t) => [
    // NULLs are distinct in SQLite unique indexes, so the overall budget needs its own index.
    uniqueIndex('uq_budgets_overall').on(sql`(1)`).where(sql`${t.categoryId} IS NULL`),
    uniqueIndex('uq_budgets_category').on(t.categoryId).where(sql`${t.categoryId} IS NOT NULL`),
    check('chk_budgets_amount', sql`${t.amountMinor} > 0`),
  ]
);
