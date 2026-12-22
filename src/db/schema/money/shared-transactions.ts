import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { categories } from './categories';

/**
 * A bill the user paid in full and split with other people. The user's `EXPENSE`
 * transaction (full amount) links back through `transactions.shared_transaction_id`.
 */
export const sharedTransactions = sqliteTable(
  'shared_transactions',
  {
    sharedTransactionId: primaryId('shared_transaction_id'),
    totalAmountMinor: integer('total_amount_minor').notNull(),
    occurredAt: integer('occurred_at', { mode: 'timestamp_ms' }).notNull(),
    description: text('description'),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.categoryId, { onDelete: 'restrict' }),
    ...timestamps,
  },
  (t) => [check('chk_shared_transactions_total', sql`${t.totalAmountMinor} > 0`)]
);
