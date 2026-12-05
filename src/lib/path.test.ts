import { describe, expect, it } from 'vitest';
import { decodePath, encodePath, pathSearch } from './path';

describe('path encoding', () => {
  it('joins keys with commas and encodes #', () => {
    expect(encodePath(['2', '#', '*'])).toBe('2,%23,*');
  });

  it('round-trips', () => {
    const keys = ['2', '1', '#', '*', '0'];
    expect(decodePath(encodePath(keys))).toEqual(keys);
  });

  it('decodes a value that was already decoded', () => {
    expect(decodePath('2,#')).toEqual(['2', '#']);
  });

  it('drops anything that is not a keypad key', () => {
    expect(decodePath('2,x,12,%ZZ,3')).toEqual(['2', '3']);
  });

  it('handles missing values', () => {
    expect(decodePath(null)).toEqual([]);
    expect(decodePath('')).toEqual([]);
  });

  it('builds a query string only when there is a path', () => {
    expect(pathSearch([])).toBe('');
    expect(pathSearch(['2', '#'])).toBe('?path=2,%23');
  });
});
