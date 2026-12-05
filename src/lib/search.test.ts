import { describe, expect, it } from 'vitest';
import type { PhoneLine } from '../types';
import { getMatchRanges, matchesQuery, normalizeText, searchCompany } from './search';
import { node } from './testUtils';

const line = (id: string, label: string, tree: PhoneLine['tree']): PhoneLine => ({
  id,
  label,
  phoneNumber: `*${id}`,
  tree,
  updatedAt: {} as PhoneLine['updatedAt'],
});

describe('normalizeText', () => {
  it('folds final letters, lowercases and collapses spaces', () => {
    expect(normalizeText('  שלום   עולם ')).toBe(normalizeText('שלוֹם עולם'));
    expect(normalizeText('ABC  def')).toBe('abc def');
    expect(normalizeText('חיוך')).toBe(normalizeText('חיוכ'));
  });

  it('removes niqqud', () => {
    expect(normalizeText('שָׁלוֹם')).toBe(normalizeText('שלום'));
  });
});

describe('matchesQuery', () => {
  it('matches any part of a word, ignoring final letters', () => {
    expect(matchesQuery('כרטיסי אשראי', 'אשר')).toBe(true);
    expect(matchesQuery('הסכם', 'הסכמ')).toBe(true);
    expect(matchesQuery('הסכמים', 'הסכם')).toBe(true);
    expect(matchesQuery('פרטיים', 'פרטיימ')).toBe(true);
  });

  it('requires every word of the query', () => {
    expect(matchesQuery('כרטיסי אשראי', 'כרטיסי אשראי')).toBe(true);
    expect(matchesQuery('כרטיסי אשראי', 'כרטיסי ביטוח')).toBe(false);
  });

  it('never matches an empty query', () => {
    expect(matchesQuery('כרטיסי אשראי', '   ')).toBe(false);
  });
});

describe('getMatchRanges', () => {
  it('returns ranges in the original text', () => {
    expect(getMatchRanges('כרטיסי אשראי', 'אשר')).toEqual([[7, 10]]);
  });

  it('maps through niqqud', () => {
    expect(getMatchRanges('שָׁלוֹם', 'שלום')).toEqual([[0, 7]]);
  });

  it('merges overlapping matches', () => {
    expect(getMatchRanges('abcd', 'ab bc')).toEqual([[0, 3]]);
  });
});

describe('searchCompany', () => {
  const lines = [
    line('1', 'פרטיים', [node('1', 'אשראי', 'submenu', [node('2', 'חיוב אשראי')])]),
    line('2', 'עסקים', [node('3', 'עסקאות', 'end'), node('4', 'סליקת אשראי', 'agent')]),
  ];

  it('searches every depth and every number, grouped by number', () => {
    const groups = searchCompany(lines, 'אשראי');
    expect(groups.map((g) => g.line.id)).toEqual(['1', '2']);
    expect(groups[0].results.map((r) => r.path)).toEqual([['1'], ['1', '2']]);
    expect(groups[0].results[1].parentLabels).toEqual(['אשראי']);
  });

  it('puts the current number first', () => {
    const groups = searchCompany(lines, 'אשראי', '2');
    expect(groups.map((g) => g.line.id)).toEqual(['2', '1']);
    expect(groups[0].isCurrent).toBe(true);
  });

  it('searches notes too', () => {
    const withNote = [line('1', 'x', [{ ...node('1', 'שירות'), note: 'יבקשו תעודת זהות' }])];
    expect(searchCompany(withNote, 'זהות')[0].results).toHaveLength(1);
  });

  it('returns nothing for an empty query or no match', () => {
    expect(searchCompany(lines, '')).toEqual([]);
    expect(searchCompany(lines, 'ביטוח')).toEqual([]);
  });
});
