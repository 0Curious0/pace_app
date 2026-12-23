import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';

export const TRANSACTION_TYPES = ['INCOME', 'EXPENSE'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const categories = sqliteTable(
  'categories',
  {
    categoryId: primaryId('category_id'),
    name: text('name').notNull(),
    transactionType: text('transaction_type', { enum: TRANSACTION_TYPES }).notNull(),
    /** Seeded "Settlement" categories; the app blocks editing and deleting them. */
    isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(false),
    /** App-defined icon key (for example `groceries`); the UI maps it to a glyph, unknown keys fall back. */
    icon: text('icon').notNull().default('other'),
    /** Theme palette key for the icon tile background (for example `plum`); the glyph is always white. */
    iconColor: text('icon_color').notNull().default('plum'),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('uq_categories_type_name').on(t.transactionType, t.name),
    check('chk_categories_type', sql`${t.transactionType} IN ('INCOME', 'EXPENSE')`),
    check('chk_categories_name', sql`length(trim(${t.name})) > 0`),
  ]
);
