import { formatMoney, formatSignedMoney, type MoneyFormat } from '../money';

const INDIAN: MoneyFormat = { symbol: '₹', grouping: 'INDIAN' };

describe('formatMoney with the default format ($, groups of three)', () => {
  it.each([
    [0, '$0.00'],
    [5, '$0.05'],
    [50, '$0.50'],
    [2000, '$20.00'],
    [162950, '$1,629.50'],
    [485000, '$4,850.00'],
    [123456789, '$1,234,567.89'],
  ])('formats %i minor units as %s', (amountMinor, expected) => {
    expect(formatMoney(amountMinor)).toBe(expected);
  });

  it('puts the minus sign before the currency symbol', () => {
    expect(formatMoney(-6420)).toBe('-$64.20');
  });

  it('formats negative zero without a sign', () => {
    expect(formatMoney(-0)).toBe('$0.00');
  });

  it.each([1.5, NaN, Infinity])('rejects %s, which is not an integer', (amountMinor) => {
    expect(() => formatMoney(amountMinor)).toThrow(RangeError);
  });
});

describe('formatMoney with Indian grouping', () => {
  it.each([
    [99900, '₹999.00'],
    [100000, '₹1,000.00'],
    [10000000, '₹1,00,000.00'],
    [123456789, '₹12,34,567.89'],
    [1000000000, '₹1,00,00,000.00'],
    [12345678900, '₹12,34,56,789.00'],
  ])('formats %i minor units as %s', (amountMinor, expected) => {
    expect(formatMoney(amountMinor, INDIAN)).toBe(expected);
  });

  it('keeps the minus sign before the symbol', () => {
    expect(formatMoney(-12345678, INDIAN)).toBe('-₹1,23,456.78');
  });
});

describe('formatMoney with a custom symbol and international grouping', () => {
  it('uses the given symbol', () => {
    expect(formatMoney(123456789, { symbol: '€', grouping: 'INTERNATIONAL' })).toBe('€1,234,567.89');
  });
});

describe('formatSignedMoney', () => {
  it('adds a plus sign to income', () => {
    expect(formatSignedMoney(485000)).toBe('+$4,850.00');
  });

  it('keeps the minus sign on expenses', () => {
    expect(formatSignedMoney(-6420)).toBe('-$64.20');
  });

  it('gives zero no sign', () => {
    expect(formatSignedMoney(0)).toBe('$0.00');
  });

  it('applies the given format', () => {
    expect(formatSignedMoney(10000000, INDIAN)).toBe('+₹1,00,000.00');
  });

  it('rejects an amount that is not an integer', () => {
    expect(() => formatSignedMoney(0.1)).toThrow(RangeError);
  });
});
