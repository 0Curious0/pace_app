import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { categories, TRANSACTION_TYPES } from './categories';
import { recurringTransactions } from './recurring-transactions';
import { sharedTransactions } from './shared-transactions';

/**
 * `transaction_type` is copied from the category by the app, never chosen independently.
 * A shared transaction links to its full-amount `EXPENSE` and to each settlement `INCOME`/`EXPENSE`
 * through `shared_transaction_id`; deleting the shared transaction removes them all.
 */
export const transactions = sqliteTable(
  'transactions',
  {
    transactionId: primaryId('transaction_id'),
    amountMinor: integer('amount_minor').notNull(),
    transactionType: text('transaction_type', { enum: TRANSACTION_TYPES }).notNull(),
    occurredAt: integer('occurred_at', { mode: 'timestamp_ms' }).notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.categoryId, { onDelete: 'restrict' }),
    description: text('description'),
    recurringTransactionId: text('recurring_transaction_id').references(
      () => recurringTransactions.recurringTransactionId,
      { onDelete: 'set null' }
    ),
    sharedTransactionId: text('shared_transaction_id').references(
      () => sharedTransactions.sharedTransactionId,
      { onDelete: 'cascade' }
    ),
    ...timestamps,
  },
  (t) => [
    index('idx_transactions_occurred_at').on(t.occurredAt),
    index('idx_transactions_category_date').on(t.categoryId, t.occurredAt),
    index('idx_transactions_type_date').on(t.transactionType, t.occurredAt),
    index('idx_transactions_shared').on(t.sharedTransactionId),
    index('idx_transactions_recurring').on(t.recurringTransactionId),
    check('chk_transactions_amount', sql`${t.amountMinor} > 0`),
    check('chk_transactions_type', sql`${t.transactionType} IN ('INCOME', 'EXPENSE')`),
  ]
);
