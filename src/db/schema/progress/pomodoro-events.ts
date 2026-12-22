import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { projects } from './projects';

export const POMODORO_OUTCOMES = ['COMPLETED', 'INTERRUPTED'] as const;
export type PomodoroOutcome = (typeof POMODORO_OUTCOMES)[number];

/**
 * One work interval (breaks are not stored). Duration is `end_at - start_at`.
 * Its `time_sessions` row points back here through `time_sessions.pomodoro_event_id`.
 */
export const pomodoroEvents = sqliteTable(
  'pomodoro_events',
  {
    pomodoroEventId: primaryId('pomodoro_event_id'),
    projectId: text('project_id').references(() => projects.projectId, { onDelete: 'cascade' }),
    startAt: integer('start_at', { mode: 'timestamp_ms' }).notNull(),
    endAt: integer('end_at', { mode: 'timestamp_ms' }).notNull(),
    outcome: text('outcome', { enum: POMODORO_OUTCOMES }).notNull(),
    ...timestamps,
  },
  (t) => [
    index('idx_pomodoro_events_start').on(t.startAt),
    index('idx_pomodoro_events_project').on(t.projectId),
    check('chk_pomodoro_events_range', sql`${t.endAt} > ${t.startAt}`),
    check('chk_pomodoro_events_outcome', sql`${t.outcome} IN ('COMPLETED', 'INTERRUPTED')`),
  ]
);
