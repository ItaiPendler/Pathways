import { describe, expect, it } from 'vitest';
import { MAX_OPTIONS_PER_LEVEL, MAX_TREE_DEPTH } from '../config/limits';
import type { MenuNode } from '../types';
import { node, sampleTree } from './testUtils';
import {
  isDuplicatePhoneNumber,
  validateCompanyName,
  validatePhoneNumber,
  validateLineInput,
  validateTree,
  wouldWipeMenu,
} from './validation';

describe('validateLineInput', () => {
  it('returns no errors for a good number and label', () => {
    expect(validateLineInput({ phoneNumber: '*1234', label: 'עסקים' })).toEqual({});
  });

  it('reports each bad field', () => {
    expect(validateLineInput({ phoneNumber: 'abc', label: ' ' })).toEqual({
      phoneNumber: 'invalid_chars',
      label: 'required',
    });
  });

  it('rejects a number the company already has', () => {
    const existing = [{ id: 'a', phoneNumber: '03-1234567' }];
    expect(validateLineInput({ phoneNumber: '031234567', label: 'x' }, existing)).toEqual({
      phoneNumber: 'duplicate',
    });
  });
});

describe('text and phone validation', () => {
  it('validates company names', () => {
    expect(validateCompanyName('  ')).toBe('required');
    expect(validateCompanyName('א'.repeat(61))).toBe('too_long');
    expect(validateCompanyName('בנק לאומי')).toBeNull();
  });

  it('validates phone numbers', () => {
    expect(validatePhoneNumber('')).toBe('required');
    expect(validatePhoneNumber('12')).toBe('too_short');
    expect(validatePhoneNumber('1'.repeat(21))).toBe('too_long');
    expect(validatePhoneNumber('03-abc')).toBe('invalid_chars');
    expect(validatePhoneNumber('*2401')).toBeNull();
    expect(validatePhoneNumber('+972-3-1234567')).toBeNull();
  });

  it('detects the same number written differently', () => {
    const lines = [{ id: 'a', phoneNumber: '03-123 4567' }];
    expect(isDuplicatePhoneNumber('031234567', lines)).toBe(true);
    expect(isDuplicatePhoneNumber('031234567', lines, 'a')).toBe(false);
    expect(isDuplicatePhoneNumber('*2401', lines)).toBe(false);
  });
});

describe('validateTree', () => {
  it('accepts a valid tree', () => {
    expect(validateTree(sampleTree())).toEqual([]);
  });

  it('flags an empty submenu on its key', () => {
    expect(validateTree([node('1', 'תפריט', 'submenu')])).toEqual([
      { code: 'empty_submenu', path: ['1'], field: 'children' },
    ]);
  });

  it('flags children under an option that ends', () => {
    const bad: MenuNode[] = [node('1', 'סוף', 'end', [node('2', 'x')])];
    expect(validateTree(bad).map((e) => e.code)).toContain('unexpected_children');
  });

  it('flags duplicate keys, bad keys and missing labels', () => {
    const codes = validateTree([node('1', 'א'), node('1', 'ב'), node('x', 'ג'), node('2', ' ')]).map(
      (e) => e.code
    );
    expect(codes).toEqual(['duplicate_key', 'invalid_key', 'required']);
  });

  it('flags too many options on one level', () => {
    const level = Array.from({ length: MAX_OPTIONS_PER_LEVEL + 1 }, (_, i) => node('1', `o${i}`));
    expect(validateTree(level).map((e) => e.code)).toContain('too_many_options');
  });

  it('flags a tree that is too deep', () => {
    let tree: MenuNode[] = [node('1', 'עלה')];
    for (let depth = 1; depth <= MAX_TREE_DEPTH; depth += 1) {
      tree = [node('1', `רמה ${depth}`, 'submenu', tree)];
    }
    expect(validateTree(tree).map((e) => e.code)).toContain('too_deep');
  });

  it('allows exactly the maximum depth', () => {
    let tree: MenuNode[] = [node('1', 'עלה')];
    for (let depth = 1; depth < MAX_TREE_DEPTH; depth += 1) {
      tree = [node('1', `רמה ${depth}`, 'submenu', tree)];
    }
    expect(validateTree(tree)).toEqual([]);
  });
});

describe('wouldWipeMenu', () => {
  it('only blocks emptying a menu that has options', () => {
    expect(wouldWipeMenu(sampleTree(), [])).toBe(true);
    expect(wouldWipeMenu([], [])).toBe(false);
    expect(wouldWipeMenu(sampleTree(), sampleTree())).toBe(false);
  });
});
