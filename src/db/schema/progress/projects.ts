import { sql } from 'drizzle-orm';
import { check, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';

export const projects = sqliteTable(
  'projects',
  {
    projectId: primaryId('project_id'),
    name: text('name').notNull(),
    /** `#RRGGBB`; the app picks one when creating a project. */
    color: text('color').notNull(),
    ...timestamps,
  },
  (t) => [
    check('chk_projects_name', sql`length(trim(${t.name})) > 0`),
    check(
      'chk_projects_color',
      sql`${t.color} GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'`
    ),
  ]
);
