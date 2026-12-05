import { describe, expect, it } from 'vitest';
import { buildDialLink } from './dial';

describe('buildDialLink', () => {
  it('adds two pauses and one between keys', () => {
    expect(buildDialLink('*2401', ['2', '4', '1'])).toBe('tel:*2401,,2,4,1');
  });

  it('strips dashes and spaces', () => {
    expect(buildDialLink('1-800 123-456', ['1'])).toBe('tel:1800123456,,1');
  });

  it('returns just the number for an empty path', () => {
    expect(buildDialLink('03-1234567', [])).toBe('tel:031234567');
  });

  it('keeps * and encodes #', () => {
    expect(buildDialLink('*2401', ['*', '1', '#'])).toBe('tel:*2401,,*,1,%23');
  });

  it('keeps the + of international numbers', () => {
    expect(buildDialLink('+972-3-1234567', ['0'])).toBe('tel:+97231234567,,0');
  });
});
