import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { categories, TRANSACTION_TYPES } from './categories';

export const INTERVAL_UNITS = ['DAY', 'WEEK', 'MONTH'] as const;
export type IntervalUnit = (typeof INTERVAL_UNITS)[number];

/**
 * A rule that creates transactions on a schedule. The series ends at whichever of
 * `end_after_occurrences` / `end_date` comes first; the app then deletes the rule.
 * `is_active = false` means the user paused it.
 */
export const recurringTransactions = sqliteTable(
  'recurring_transactions',
  {
    recurringTransactionId: primaryId('recurring_transaction_id'),
    amountMinor: integer('amount_minor').notNull(),
    transactionType: text('transaction_type', { enum: TRANSACTION_TYPES }).notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.categoryId, { onDelete: 'restrict' }),
    description: text('description'),
    startAt: integer('start_at', { mode: 'timestamp_ms' }).notNull(),
    intervalValue: integer('interval_value').notNull(),
    intervalUnit: text('interval_unit', { enum: INTERVAL_UNITS }).notNull(),
    nextDueAt: integer('next_due_at', { mode: 'timestamp_ms' }).notNull(),
    endAfterOccurrences: integer('end_after_occurrences'),
    /** End of the last allowed day (local 23:59:59.999). */
    endDate: integer('end_date', { mode: 'timestamp_ms' }),
    occurrencesCreated: integer('occurrences_created').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    ...timestamps,
  },
  (t) => [
    index('idx_recurring_next_due').on(t.nextDueAt),
    check('chk_recurring_amount', sql`${t.amountMinor} > 0`),
    check('chk_recurring_type', sql`${t.transactionType} IN ('INCOME', 'EXPENSE')`),
    check('chk_recurring_interval_value', sql`${t.intervalValue} > 0`),
    check('chk_recurring_interval_unit', sql`${t.intervalUnit} IN ('DAY', 'WEEK', 'MONTH')`),
    check(
      'chk_recurring_end_after',
      sql`${t.endAfterOccurrences} IS NULL OR ${t.endAfterOccurrences} > 0`
    ),
    check('chk_recurring_occurrences', sql`${t.occurrencesCreated} >= 0`),
  ]
);
