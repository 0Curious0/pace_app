import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { people } from './people';
import { sharedTransactions } from './shared-transactions';

/**
 * An amount `from_person_id` owes `to_person_id`. `settled_at` is NULL until settled; settling
 * also creates an `INCOME` (owed to the user) or `EXPENSE` (owed by the user) transaction.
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
    ...timestamps,
  },
  (t) => [
    index('idx_dues_from_person').on(t.fromPersonId),
    index('idx_dues_to_person').on(t.toPersonId),
    index('idx_dues_shared_transaction').on(t.sharedTransactionId),
    check('chk_dues_amount', sql`${t.amountMinor} > 0`),
    check('chk_dues_distinct_people', sql`${t.fromPersonId} <> ${t.toPersonId}`),
  ]
);
