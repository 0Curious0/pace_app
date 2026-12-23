/** `INTERNATIONAL` groups digits in threes (1,234,567); `INDIAN` groups the last three, then twos (12,34,567). */
export type DigitGrouping = 'INTERNATIONAL' | 'INDIAN';

export interface MoneyFormat {
  symbol: string;
  grouping: DigitGrouping;
}

/** Used until the user picks a currency in settings. */
export const DEFAULT_MONEY_FORMAT: MoneyFormat = { symbol: '$', grouping: 'INTERNATIONAL' };

const MINOR_UNITS_PER_MAJOR = 100;

function assertMinorUnits(amountMinor: number): void {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new RangeError(`Amount must be an integer number of minor units, got ${amountMinor}`);
  }
}

function groupDigits(digits: string, grouping: DigitGrouping): string {
  if (grouping === 'INTERNATIONAL') {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  if (digits.length <= 3) {
    return digits;
  }
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${head},${digits.slice(-3)}`;
}

/** Format the absolute value, for example `$1,234.50`. */
function formatAbsolute(amountMinor: number, { symbol, grouping }: MoneyFormat): string {
  const absolute = Math.abs(amountMinor);
  const major = Math.floor(absolute / MINOR_UNITS_PER_MAJOR);
  const minor = String(absolute % MINOR_UNITS_PER_MAJOR).padStart(2, '0');
  return `${symbol}${groupDigits(String(major), grouping)}.${minor}`;
}

/** `$1,629.50`, or `-$64.20` for a negative amount. Zero has no sign. */
export function formatMoney(amountMinor: number, format: MoneyFormat = DEFAULT_MONEY_FORMAT): string {
  assertMinorUnits(amountMinor);
  const text = formatAbsolute(amountMinor, format);
  return amountMinor < 0 ? `-${text}` : text;
}

/** Like `formatMoney`, but a positive amount gets an explicit `+` (`+$4,850.00`). Zero has no sign. */
export function formatSignedMoney(
  amountMinor: number,
  format: MoneyFormat = DEFAULT_MONEY_FORMAT
): string {
  assertMinorUnits(amountMinor);
  return amountMinor > 0 ? `+${formatAbsolute(amountMinor, format)}` : formatMoney(amountMinor, format);
}
