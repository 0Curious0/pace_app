import { index, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { timestamps } from '../shared';
import { categories } from './categories';
import { projects } from './projects';

/** Many-to-many junction between projects and categories. */
export const projectCategories = sqliteTable(
  'project_categories',
  {
    projectId: text('project_id')
      .notNull()
      .references(() => projects.projectId, { onDelete: 'cascade' }),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.categoryId, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.categoryId] }),
    index('idx_project_categories_category').on(t.categoryId),
  ]
);
