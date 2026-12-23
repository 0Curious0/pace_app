import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { people } from './people';
import { sharedTransactions } from './shared-transactions';
import { transactions } from './transactions';

/**
 * An amount `from_person_id` owes `to_person_id`. `settled_at` is NULL until marked paid; marking
 * it paid also creates an `INCOME` (owed to the user) or `EXPENSE` (owed by the user) transaction,
 * stored in `settlement_transaction_id`. Flipping back to due deletes that transaction and clears
 * both columns. If the transaction is deleted directly, the link clears and the app also clears
 * `settled_at`.
 */
export const dueTransactions = sqliteTable(
  'due_transactions',
  {
    dueTransactionId: primaryId('due_transaction_id'),
    fromPersonId: text('from_person_id')
      .notNull()
      .references(() => people.personId, { onDelete: 'restrict' }),
    toPersonId: text('to_person_id')
      .notNull()
      .references(() => people.personId, { onDelete: 'restrict' }),
    amountMinor: integer('amount_minor').notNull(),
    description: text('description'),
    occurredAt: integer('occurred_at', { mode: 'timestamp_ms' }).notNull(),
    settledAt: integer('settled_at', { mode: 'timestamp_ms' }),
    sharedTransactionId: text('shared_transaction_id').references(
      () => sharedTransactions.sharedTransactionId,
      { onDelete: 'cascade' }
    ),
    settlementTransactionId: text('settlement_transaction_id').references(
      () => transactions.transactionId,
      { onDelete: 'set null' }
    ),
    ...timestamps,
  },
  (t) => [
    index('idx_dues_from_person').on(t.fromPersonId),
    index('idx_dues_to_person').on(t.toPersonId),
    index('idx_dues_shared_transaction').on(t.sharedTransactionId),
    index('idx_dues_settlement_transaction').on(t.settlementTransactionId),
    check('chk_dues_amount', sql`${t.amountMinor} > 0`),
    check('chk_dues_distinct_people', sql`${t.fromPersonId} <> ${t.toPersonId}`),
  ]
);
