import { DEFAULT_MONEY_FORMAT, type DigitGrouping, type MoneyFormat } from './money';

/** The part of the `expo-sqlite/kv-store` API used here. Tests pass an in-memory fake. */
export interface SyncKeyValueStore {
  getItemSync(key: string): string | null;
  setItemSync(key: string, value: string): void;
}

export const MONEY_FORMAT_KEY = 'money_format';

const GROUPINGS: readonly DigitGrouping[] = ['INTERNATIONAL', 'INDIAN'];
const MAX_SYMBOL_LENGTH = 4;

function isMoneyFormat(value: unknown): value is MoneyFormat {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { symbol, grouping } = value as Record<string, unknown>;
  return (
    typeof symbol === 'string' &&
    symbol.trim().length > 0 &&
    symbol.length <= MAX_SYMBOL_LENGTH &&
    GROUPINGS.includes(grouping as DigitGrouping)
  );
}

/** The saved format, or `DEFAULT_MONEY_FORMAT` when nothing valid is stored. */
export function loadMoneyFormat(store: SyncKeyValueStore): MoneyFormat {
  const raw = store.getItemSync(MONEY_FORMAT_KEY);
  if (raw === null) {
    return DEFAULT_MONEY_FORMAT;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isMoneyFormat(parsed)
      ? { symbol: parsed.symbol, grouping: parsed.grouping }
      : DEFAULT_MONEY_FORMAT;
  } catch {
    return DEFAULT_MONEY_FORMAT;
  }
}

/** Save the format; throws if it is not a valid `MoneyFormat`. */
export function saveMoneyFormat(format: MoneyFormat, store: SyncKeyValueStore): void {
  if (!isMoneyFormat(format)) {
    throw new RangeError(`Invalid money format: ${JSON.stringify(format)}`);
  }
  store.setItemSync(MONEY_FORMAT_KEY, JSON.stringify(format));
}
