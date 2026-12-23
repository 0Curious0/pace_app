import { DEFAULT_MONEY_FORMAT, type MoneyFormat } from '../money';
import {
  loadMoneyFormat,
  MONEY_FORMAT_KEY,
  saveMoneyFormat,
  type SyncKeyValueStore,
} from '../money-format-store';

function fakeStore(initial: Record<string, string> = {}): SyncKeyValueStore {
  const data = new Map(Object.entries(initial));
  return {
    getItemSync: (key) => data.get(key) ?? null,
    setItemSync: (key, value) => void data.set(key, value),
  };
}

const INDIAN: MoneyFormat = { symbol: '₹', grouping: 'INDIAN' };

describe('loadMoneyFormat', () => {
  it('returns the default when nothing is saved', () => {
    expect(loadMoneyFormat(fakeStore())).toEqual(DEFAULT_MONEY_FORMAT);
  });

  it('returns what was saved', () => {
    const store = fakeStore();
    saveMoneyFormat(INDIAN, store);

    expect(loadMoneyFormat(store)).toEqual(INDIAN);
  });

  it.each([
    ['not JSON', 'oops'],
    ['not an object', '"₹"'],
    ['a missing grouping', '{"symbol":"₹"}'],
    ['an unknown grouping', '{"symbol":"₹","grouping":"EUROPEAN"}'],
    ['a blank symbol', '{"symbol":"  ","grouping":"INDIAN"}'],
    ['a symbol that is too long', '{"symbol":"RUPEES","grouping":"INDIAN"}'],
    ['a non-string symbol', '{"symbol":5,"grouping":"INDIAN"}'],
  ])('falls back to the default for %s', (_label, raw) => {
    expect(loadMoneyFormat(fakeStore({ [MONEY_FORMAT_KEY]: raw }))).toEqual(DEFAULT_MONEY_FORMAT);
  });

  it('ignores extra saved fields', () => {
    const store = fakeStore({
      [MONEY_FORMAT_KEY]: '{"symbol":"₹","grouping":"INDIAN","extra":true}',
    });

    expect(loadMoneyFormat(store)).toEqual(INDIAN);
  });
});

describe('saveMoneyFormat', () => {
  it('overwrites an earlier choice', () => {
    const store = fakeStore();
    saveMoneyFormat(INDIAN, store);
    saveMoneyFormat(DEFAULT_MONEY_FORMAT, store);

    expect(loadMoneyFormat(store)).toEqual(DEFAULT_MONEY_FORMAT);
  });

  it.each([
    { symbol: '', grouping: 'INDIAN' },
    { symbol: '₹', grouping: 'EUROPEAN' },
  ])('rejects an invalid format %j without saving it', (format) => {
    const store = fakeStore();

    expect(() => saveMoneyFormat(format as MoneyFormat, store)).toThrow(RangeError);
    expect(store.getItemSync(MONEY_FORMAT_KEY)).toBeNull();
  });
});
