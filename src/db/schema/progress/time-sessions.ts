import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { primaryId, timestamps } from '../shared';
import { pomodoroEvents } from './pomodoro-events';
import { projects } from './projects';

export const SESSION_SOURCE_TYPES = ['MANUAL', 'REGULAR_TIMER', 'POMODORO'] as const;
export type SessionSourceType = (typeof SESSION_SOURCE_TYPES)[number];

/**
 * Tracked time. Duration is `end_at - start_at`. The row is written when a timer stops;
 * a running timer lives in the `active_timer` key-value entry.
 */
export const timeSessions = sqliteTable(
  'time_sessions',
  {
    timeSessionId: primaryId('time_session_id'),
    projectId: text('project_id').references(() => projects.projectId, { onDelete: 'cascade' }),
    startAt: integer('start_at', { mode: 'timestamp_ms' }).notNull(),
    endAt: integer('end_at', { mode: 'timestamp_ms' }).notNull(),
    sourceType: text('source_type', { enum: SESSION_SOURCE_TYPES }).notNull(),
    /** The only link between a session and its Pomodoro event; set exactly when `source_type = 'POMODORO'`. */
    pomodoroEventId: text('pomodoro_event_id').references(() => pomodoroEvents.pomodoroEventId, {
      onDelete: 'cascade',
    }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('uq_time_sessions_pomodoro_event').on(t.pomodoroEventId),
    index('idx_time_sessions_start').on(t.startAt),
    index('idx_time_sessions_project_start').on(t.projectId, t.startAt),
    check('chk_time_sessions_range', sql`${t.endAt} > ${t.startAt}`),
    check(
      'chk_time_sessions_source',
      sql`${t.sourceType} IN ('MANUAL', 'REGULAR_TIMER', 'POMODORO')`
    ),
    check(
      'chk_time_sessions_pomodoro_link',
      sql`(${t.sourceType} = 'POMODORO') = (${t.pomodoroEventId} IS NOT NULL)`
    ),
  ]
);
