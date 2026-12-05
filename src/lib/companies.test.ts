import { describe, expect, it } from 'vitest';
import { filterCompanies, sortCompanies } from './companies';

const companies = [
  { name: 'סלולר דוגמה', nameEn: 'Cellular Demo' },
  { name: 'בנק דוגמה', nameEn: 'Bank Demo' },
  { name: 'חברת חשמל דוגמה' },
];

describe('sortCompanies', () => {
  it('sorts by Hebrew name without changing the input', () => {
    expect(sortCompanies(companies).map((c) => c.name)).toEqual([
      'בנק דוגמה',
      'חברת חשמל דוגמה',
      'סלולר דוגמה',
    ]);
    expect(companies[0].name).toBe('סלולר דוגמה');
  });
});

describe('filterCompanies', () => {
  it('keeps everyone for an empty query', () => {
    expect(filterCompanies(companies, '  ')).toHaveLength(3);
  });

  it('matches part of a Hebrew name', () => {
    expect(filterCompanies(companies, 'חשמל').map((c) => c.name)).toEqual(['חברת חשמל דוגמה']);
  });

  it('matches the English name, ignoring case and extra spaces', () => {
    expect(filterCompanies(companies, '  BANK ').map((c) => c.name)).toEqual(['בנק דוגמה']);
  });

  it('returns nothing when there is no match', () => {
    expect(filterCompanies(companies, 'zzz')).toEqual([]);
  });
});
