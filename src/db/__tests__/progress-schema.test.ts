import type { DatabaseSync } from 'node:sqlite';

import { count, insert, openTestDb } from '../testing/open-test-db';

let db: DatabaseSync;

beforeEach(() => {
  db = openTestDb('progress');
});

afterEach(() => {
  db.close();
});

const addProject = (overrides = {}) =>
  insert(db, 'projects', { project_id: 'proj-1', name: 'Reading', color: '#1aF0c3', ...overrides });

const addCategory = (overrides = {}) =>
  insert(db, 'categories', { category_id: 'cat-1', name: 'Learning', ...overrides });

const addEvent = (overrides = {}) =>
  insert(db, 'pomodoro_events', {
    pomodoro_event_id: 'ev-1',
    start_at: 1000,
    end_at: 2000,
    outcome: 'COMPLETED',
    ...overrides,
  });

const addSession = (overrides = {}) =>
  insert(db, 'time_sessions', {
    time_session_id: 'ts-1',
    start_at: 1000,
    end_at: 2000,
    source_type: 'MANUAL',
    ...overrides,
  });

describe('projects', () => {
  it('accepts a #RRGGBB color in any letter case', () => {
    expect(() => addProject({ color: '#1aF0c3' })).not.toThrow();
  });

  it.each(['red', '#fff', '#12345G', '1aF0c3', '#1aF0c3ff'])('rejects color %s', (color) => {
    expect(() => addProject({ color })).toThrow(/chk_projects_color/);
  });

  it('requires a color', () => {
    expect(() => addProject({ color: null })).toThrow(/NOT NULL constraint failed/);
  });

  it('rejects a blank name', () => {
    expect(() => addProject({ name: '  ' })).toThrow(/chk_projects_name/);
  });

  it('allows duplicate names', () => {
    addProject();

    expect(() => addProject({ project_id: 'proj-2' })).not.toThrow();
  });
});

describe('categories', () => {
  it('rejects a blank name', () => {
    expect(() => addCategory({ name: '' })).toThrow(/chk_categories_name/);
  });

  it('treats the description as optional', () => {
    expect(() => addCategory({ description: null })).not.toThrow();
  });
});

describe('project_categories', () => {
  beforeEach(() => {
    addProject();
    addCategory();
    insert(db, 'project_categories', { project_id: 'proj-1', category_id: 'cat-1' });
  });

  it('links a project to a category only once', () => {
    expect(() =>
      insert(db, 'project_categories', { project_id: 'proj-1', category_id: 'cat-1' })
    ).toThrow(/UNIQUE constraint failed/);
  });

  it('removes the link when the project is deleted but keeps the category', () => {
    db.exec("DELETE FROM projects WHERE project_id = 'proj-1'");

    expect(count(db, 'project_categories')).toBe(0);
    expect(count(db, 'categories')).toBe(1);
  });

  it('removes the link when the category is deleted but keeps the project', () => {
    db.exec("DELETE FROM categories WHERE category_id = 'cat-1'");

    expect(count(db, 'project_categories')).toBe(0);
    expect(count(db, 'projects')).toBe(1);
  });
});

describe('pomodoro_events', () => {
  it('accepts both outcomes', () => {
    expect(() => addEvent({ outcome: 'COMPLETED' })).not.toThrow();
    expect(() => addEvent({ pomodoro_event_id: 'ev-2', outcome: 'INTERRUPTED' })).not.toThrow();
  });

  it('rejects an unknown outcome', () => {
    expect(() => addEvent({ outcome: 'PAUSED' })).toThrow(/chk_pomodoro_events_outcome/);
  });

  it.each([1000, 500])('rejects end_at %i that is not after start_at', (endAt) => {
    expect(() => addEvent({ end_at: endAt })).toThrow(/chk_pomodoro_events_range/);
  });

  it('allows an event with no project', () => {
    expect(() => addEvent({ project_id: null })).not.toThrow();
  });
});

describe('time_sessions', () => {
  it('rejects an unknown source_type', () => {
    expect(() => addSession({ source_type: 'STOPWATCH' })).toThrow(/chk_time_sessions_source/);
  });

  it.each([1000, 500])('rejects end_at %i that is not after start_at', (endAt) => {
    expect(() => addSession({ end_at: endAt })).toThrow(/chk_time_sessions_range/);
  });

  it('allows a session with no project', () => {
    expect(() => addSession({ project_id: null })).not.toThrow();
  });

  describe('Pomodoro link', () => {
    beforeEach(() => addEvent());

    it('accepts a POMODORO session that points at an event', () => {
      expect(() =>
        addSession({ source_type: 'POMODORO', pomodoro_event_id: 'ev-1' })
      ).not.toThrow();
    });

    it('rejects a POMODORO session with no event', () => {
      expect(() => addSession({ source_type: 'POMODORO' })).toThrow(/chk_time_sessions_pomodoro_link/);
    });

    it.each(['MANUAL', 'REGULAR_TIMER'])('rejects a %s session that points at an event', (sourceType) => {
      expect(() => addSession({ source_type: sourceType, pomodoro_event_id: 'ev-1' })).toThrow(
        /chk_time_sessions_pomodoro_link/
      );
    });

    it('allows only one session per event', () => {
      addSession({ source_type: 'POMODORO', pomodoro_event_id: 'ev-1' });

      expect(() =>
        addSession({ time_session_id: 'ts-2', source_type: 'POMODORO', pomodoro_event_id: 'ev-1' })
      ).toThrow(/UNIQUE constraint failed/);
    });

    it('deletes the session when its event is deleted', () => {
      addSession({ source_type: 'POMODORO', pomodoro_event_id: 'ev-1' });

      db.exec("DELETE FROM pomodoro_events WHERE pomodoro_event_id = 'ev-1'");

      expect(count(db, 'time_sessions')).toBe(0);
    });
  });

  it('deletes sessions and events when their project is deleted', () => {
    addProject();
    addEvent({ project_id: 'proj-1' });
    addSession({ project_id: 'proj-1', source_type: 'POMODORO', pomodoro_event_id: 'ev-1' });
    addSession({ time_session_id: 'ts-2', project_id: 'proj-1' });
    addSession({ time_session_id: 'ts-other', project_id: null });

    db.exec("DELETE FROM projects WHERE project_id = 'proj-1'");

    expect(count(db, 'time_sessions')).toBe(1);
    expect(count(db, 'pomodoro_events')).toBe(0);
  });
});
