import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';

/** The account owner (`is_current_user`) and the virtual people the user creates. */
export const people = sqliteTable(
  'people',
  {
    personId: primaryId('person_id'),
    name: text('name').notNull(),
    isCurrentUser: integer('is_current_user', { mode: 'boolean' }).notNull().default(false),
    ...timestamps,
  },
  (t) => [
    // At most one row may be the current user.
    uniqueIndex('uq_people_current_user').on(t.isCurrentUser).where(sql`${t.isCurrentUser} = 1`),
    check('chk_people_name', sql`length(trim(${t.name})) > 0`),
  ]
);
