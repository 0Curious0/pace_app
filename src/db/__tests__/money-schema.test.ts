import type { DatabaseSync } from 'node:sqlite';

import { count, insert, openTestDb } from '../testing/open-test-db';

let db: DatabaseSync;

beforeEach(() => {
  db = openTestDb('money');
});

afterEach(() => {
  db.close();
});

const addCategory = (overrides = {}) =>
  insert(db, 'categories', {
    category_id: 'cat-food',
    name: 'Food',
    transaction_type: 'EXPENSE',
    ...overrides,
  });

const addPerson = (overrides = {}) =>
  insert(db, 'people', { person_id: 'p-me', name: 'Me', is_current_user: 0, ...overrides });

const addRecurring = (overrides = {}) =>
  insert(db, 'recurring_transactions', {
    recurring_transaction_id: 'rec-1',
    amount_minor: 1000,
    transaction_type: 'EXPENSE',
    category_id: 'cat-food',
    start_at: 0,
    interval_value: 1,
    interval_unit: 'MONTH',
    next_due_at: 0,
    ...overrides,
  });

const addShared = (overrides = {}) =>
  insert(db, 'shared_transactions', {
    shared_transaction_id: 'sh-1',
    total_amount_minor: 3000,
    occurred_at: 0,
    category_id: 'cat-food',
    ...overrides,
  });

const addTransaction = (overrides = {}) =>
  insert(db, 'transactions', {
    transaction_id: 't-1',
    amount_minor: 500,
    transaction_type: 'EXPENSE',
    occurred_at: 0,
    category_id: 'cat-food',
    ...overrides,
  });

describe('categories', () => {
  it('rejects an unknown transaction_type', () => {
    expect(() => addCategory({ transaction_type: 'TRANSFER' })).toThrow(/chk_categories_type/);
  });

  it('rejects a blank name', () => {
    expect(() => addCategory({ name: '   ' })).toThrow(/chk_categories_name/);
  });

  it('keeps names unique per type but allows the same name under another type', () => {
    addCategory();

    expect(() => addCategory({ category_id: 'cat-dup' })).toThrow(/UNIQUE constraint failed/);
    expect(() =>
      addCategory({ category_id: 'cat-inc', transaction_type: 'INCOME' })
    ).not.toThrow();
  });

  it('defaults is_system to false', () => {
    addCategory();

    expect(count(db, 'categories', 'is_system = 0')).toBe(1);
  });

  it("defaults the icon to 'other' and the icon color to 'plum'", () => {
    addCategory();

    expect(count(db, 'categories', "icon = 'other' AND icon_color = 'plum'")).toBe(1);
  });

  it('stores a chosen icon and icon color', () => {
    addCategory({ icon: 'groceries', icon_color: 'coral' });

    expect(count(db, 'categories', "icon = 'groceries' AND icon_color = 'coral'")).toBe(1);
  });

  it.each(['icon', 'icon_color'])('requires %s', (column) => {
    expect(() => addCategory({ [column]: null })).toThrow(/NOT NULL constraint failed/);
  });
});

describe('people', () => {
  it('rejects a blank name', () => {
    expect(() => addPerson({ name: '' })).toThrow(/chk_people_name/);
  });

  it('allows only one current user', () => {
    addPerson({ is_current_user: 1 });

    expect(() => addPerson({ person_id: 'p-2', name: 'Me too', is_current_user: 1 })).toThrow(
      /UNIQUE constraint failed/
    );
  });

  it('allows many non-current people', () => {
    addPerson({ person_id: 'p-1', name: 'Asha' });

    expect(() => addPerson({ person_id: 'p-2', name: 'Ravi' })).not.toThrow();
  });
});

describe('recurring_transactions', () => {
  beforeEach(addCategory);

  it('accepts a valid rule and applies defaults', () => {
    addRecurring();

    expect(count(db, 'recurring_transactions', 'occurrences_created = 0 AND is_active = 1')).toBe(1);
  });

  it.each([
    ['amount_minor', 0, /chk_recurring_amount/],
    ['interval_value', 0, /chk_recurring_interval_value/],
    ['interval_unit', 'YEAR', /chk_recurring_interval_unit/],
    ['end_after_occurrences', 0, /chk_recurring_end_after/],
    ['occurrences_created', -1, /chk_recurring_occurrences/],
    ['transaction_type', 'TRANSFER', /chk_recurring_type/],
  ])('rejects invalid %s', (column, value, error) => {
    expect(() => addRecurring({ [column]: value })).toThrow(error);
  });

  it('blocks deleting a category that a rule uses', () => {
    addRecurring();

    expect(() => db.exec("DELETE FROM categories WHERE category_id = 'cat-food'")).toThrow(
      /FOREIGN KEY constraint failed/
    );
  });
});

describe('shared_transactions', () => {
  beforeEach(addCategory);

  it('rejects a non-positive total', () => {
    expect(() => addShared({ total_amount_minor: 0 })).toThrow(/chk_shared_transactions_total/);
  });
});

describe('transactions', () => {
  beforeEach(addCategory);

  it('rejects a non-positive amount', () => {
    expect(() => addTransaction({ amount_minor: 0 })).toThrow(/chk_transactions_amount/);
  });

  it('rejects an unknown transaction_type', () => {
    expect(() => addTransaction({ transaction_type: 'TRANSFER' })).toThrow(/chk_transactions_type/);
  });

  it('requires a category', () => {
    expect(() => addTransaction({ category_id: null })).toThrow(/NOT NULL constraint failed/);
  });

  it('blocks deleting a category that has transactions', () => {
    addTransaction();

    expect(() => db.exec("DELETE FROM categories WHERE category_id = 'cat-food'")).toThrow(
      /FOREIGN KEY constraint failed/
    );
  });

  it('keeps transactions but clears the link when a recurring rule is deleted', () => {
    addRecurring();
    addTransaction({ recurring_transaction_id: 'rec-1' });

    db.exec("DELETE FROM recurring_transactions WHERE recurring_transaction_id = 'rec-1'");

    expect(count(db, 'transactions', 'recurring_transaction_id IS NULL')).toBe(1);
  });

  it('deletes linked transactions when their shared transaction is deleted', () => {
    addShared();
    addTransaction({ transaction_id: 't-expense', shared_transaction_id: 'sh-1' });
    addTransaction({
      transaction_id: 't-settlement',
      transaction_type: 'INCOME',
      shared_transaction_id: 'sh-1',
    });
    addTransaction({ transaction_id: 't-unrelated' });

    db.exec("DELETE FROM shared_transactions WHERE shared_transaction_id = 'sh-1'");

    expect(count(db, 'transactions')).toBe(1);
  });
});

describe('budgets', () => {
  beforeEach(addCategory);

  const addBudget = (overrides = {}) =>
    insert(db, 'budgets', { budget_id: 'b-1', amount_minor: 5000, ...overrides });

  it('rejects a non-positive amount', () => {
    expect(() => addBudget({ amount_minor: 0 })).toThrow(/chk_budgets_amount/);
  });

  it('allows only one overall budget', () => {
    addBudget();

    expect(() => addBudget({ budget_id: 'b-2' })).toThrow(/uq_budgets_overall/);
  });

  it('allows only one budget per category', () => {
    addBudget({ category_id: 'cat-food' });

    expect(() => addBudget({ budget_id: 'b-2', category_id: 'cat-food' })).toThrow(
      /UNIQUE constraint failed/
    );
  });

  it('allows an overall budget alongside category budgets', () => {
    addBudget();

    expect(() => addBudget({ budget_id: 'b-2', category_id: 'cat-food' })).not.toThrow();
  });
});

describe('shared_transaction_participants', () => {
  beforeEach(() => {
    addCategory();
    addShared();
    addPerson();
  });

  const addParticipant = (overrides = {}) =>
    insert(db, 'shared_transaction_participants', {
      shared_transaction_id: 'sh-1',
      person_id: 'p-me',
      share_amount_minor: 1000,
      ...overrides,
    });

  it('rejects a non-positive share', () => {
    expect(() => addParticipant({ share_amount_minor: 0 })).toThrow(/chk_shared_participants_share/);
  });

  it('allows a person only once per shared transaction', () => {
    addParticipant();

    expect(() => addParticipant()).toThrow(/UNIQUE constraint failed/);
  });

  it('blocks deleting a person who has a share', () => {
    addParticipant();

    expect(() => db.exec("DELETE FROM people WHERE person_id = 'p-me'")).toThrow(
      /FOREIGN KEY constraint failed/
    );
  });

  it('deletes shares when their shared transaction is deleted', () => {
    addParticipant();

    db.exec("DELETE FROM shared_transactions WHERE shared_transaction_id = 'sh-1'");

    expect(count(db, 'shared_transaction_participants')).toBe(0);
  });
});

describe('due_transactions', () => {
  beforeEach(() => {
    addCategory();
    addShared();
    addPerson();
    addPerson({ person_id: 'p-friend', name: 'Asha' });
  });

  const addDue = (overrides = {}) =>
    insert(db, 'due_transactions', {
      due_transaction_id: 'd-1',
      from_person_id: 'p-friend',
      to_person_id: 'p-me',
      amount_minor: 1000,
      occurred_at: 0,
      ...overrides,
    });

  it('rejects a non-positive amount', () => {
    expect(() => addDue({ amount_minor: 0 })).toThrow(/chk_dues_amount/);
  });

  it('rejects a due from a person to themselves', () => {
    expect(() => addDue({ to_person_id: 'p-friend' })).toThrow(/chk_dues_distinct_people/);
  });

  it('starts unsettled', () => {
    addDue();

    expect(count(db, 'due_transactions', 'settled_at IS NULL')).toBe(1);
  });

  it('starts with no settlement transaction', () => {
    addDue();

    expect(count(db, 'due_transactions', 'settlement_transaction_id IS NULL')).toBe(1);
  });

  it('clears the settlement link when its transaction is deleted', () => {
    addCategory({ category_id: 'cat-settle', name: 'Settlement', transaction_type: 'INCOME' });
    addTransaction({
      transaction_id: 't-settle',
      transaction_type: 'INCOME',
      category_id: 'cat-settle',
    });
    addDue({ settled_at: 1, settlement_transaction_id: 't-settle' });

    db.exec("DELETE FROM transactions WHERE transaction_id = 't-settle'");

    expect(count(db, 'due_transactions', 'settlement_transaction_id IS NULL')).toBe(1);
  });

  it('allows a due with no shared transaction', () => {
    expect(() => addDue({ shared_transaction_id: null })).not.toThrow();
  });

  it('blocks deleting a person who has a due', () => {
    addDue();

    expect(() => db.exec("DELETE FROM people WHERE person_id = 'p-friend'")).toThrow(
      /FOREIGN KEY constraint failed/
    );
  });

  it('deletes dues when their shared transaction is deleted', () => {
    addDue({ shared_transaction_id: 'sh-1' });

    db.exec("DELETE FROM shared_transactions WHERE shared_transaction_id = 'sh-1'");

    expect(count(db, 'due_transactions')).toBe(0);
  });
});
