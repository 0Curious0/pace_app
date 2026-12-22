import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { timestamps } from '../shared';
import { people } from './people';
import { sharedTransactions } from './shared-transactions';

/** Each person's share of a shared transaction, including the user's own row. */
export const sharedTransactionParticipants = sqliteTable(
  'shared_transaction_participants',
  {
    sharedTransactionId: text('shared_transaction_id')
      .notNull()
      .references(() => sharedTransactions.sharedTransactionId, { onDelete: 'cascade' }),
    personId: text('person_id')
      .notNull()
      .references(() => people.personId, { onDelete: 'restrict' }),
    shareAmountMinor: integer('share_amount_minor').notNull(),
    ...timestamps,
  },
  (t) => [
    primaryKey({ columns: [t.sharedTransactionId, t.personId] }),
    index('idx_shared_participants_person').on(t.personId),
    check('chk_shared_participants_share', sql`${t.shareAmountMinor} > 0`),
  ]
);
