import { describe, expect, it } from 'vitest';
import type { Company } from '../types';
import { findCompanyByPhone, findSimilarCompany } from './companyLookup';

const companies = [
  { name: 'בנק דוגמה', nameEn: 'Demo Bank', lines: [{ phoneNumber: '*2401' }, { phoneNumber: '03-123 4567' }] },
  { name: 'סלולר דוגמה', lines: [{ phoneNumber: '*9999' }] },
] as unknown as Company[];

describe('findSimilarCompany', () => {
  it('finds a company with the same name', () => {
    expect(findSimilarCompany(companies, ' בנק  דוגמה ')?.name).toBe('בנק דוגמה');
  });

  it('finds one whose name contains what was typed', () => {
    expect(findSimilarCompany(companies, 'סלולר')?.name).toBe('סלולר דוגמה');
  });

  it('matches the English name, ignoring case', () => {
    expect(findSimilarCompany(companies, 'demo bank')?.name).toBe('בנק דוגמה');
  });

  it('ignores very short input and unrelated names', () => {
    expect(findSimilarCompany(companies, 'בנ')).toBeUndefined();
    expect(findSimilarCompany(companies, 'חברת מים')).toBeUndefined();
  });
});

describe('findCompanyByPhone', () => {
  it('ignores dashes and spaces', () => {
    expect(findCompanyByPhone(companies, '031234567')?.name).toBe('בנק דוגמה');
  });

  it('returns nothing for a new number or an empty input', () => {
    expect(findCompanyByPhone(companies, '*1111')).toBeUndefined();
    expect(findCompanyByPhone(companies, ' ')).toBeUndefined();
  });
});
