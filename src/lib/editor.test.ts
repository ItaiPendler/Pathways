import { describe, expect, it } from 'vitest';
import {
  changedKeys,
  commitOption,
  countChanges,
  invalidKeys,
  levelByIds,
  normalizeTree,
  OptionDraft,
} from './editor';
import { node, sampleTree } from './testUtils';
import { deleteNode } from './tree';
import { validateTree } from './validation';

const draft = (overrides: Partial<OptionDraft> = {}): OptionDraft => ({
  key: '5',
  label: 'חדש',
  note: '',
  after: 'end',
  ...overrides,
});

describe('commitOption', () => {
  it('adds a new option with a trimmed label and no empty note', () => {
    const next = commitOption([], [], null, draft({ label: '  חדש  ' }), 'new-id');
    expect(next).toEqual([{ id: 'new-id', key: '5', label: 'חדש', after: 'end', children: [] }]);
  });

  it('edits, moves and clears the note of an existing option', () => {
    const tree = [{ ...node('2', 'ישן'), note: 'הערה' }];
    const next = commitOption(tree, [], '2', draft({ key: '7', label: 'חדש' }), 'x');
    expect(next[0]).toMatchObject({ id: tree[0].id, key: '7', label: 'חדש', after: 'end' });
    expect(normalizeTree(next)[0]).not.toHaveProperty('note');
  });

  it('drops the children when an option stops being a submenu', () => {
    const tree = sampleTree();
    const next = commitOption(tree, [], '1', draft({ key: '1', label: 'כרטיסי אשראי' }), 'x');
    expect(next.find((n) => n.key === '1')?.children).toEqual([]);
  });

  it('adds into a submenu', () => {
    const next = commitOption(sampleTree(), ['1'], null, draft({ key: '5' }), 'x');
    expect(next[0].children.map((n) => n.key)).toEqual(['2', '4', '5']);
  });
});

describe('change tracking', () => {
  it('sees no changes in an untouched menu', () => {
    expect(countChanges(sampleTree(), sampleTree())).toBe(0);
    expect(changedKeys(sampleTree(), sampleTree()).size).toBe(0);
  });

  it('counts added, edited and removed options', () => {
    const saved = sampleTree();
    const edited = commitOption(
      saved,
      [],
      '0',
      draft({ key: '0', label: 'נציג שירות', after: 'agent' }),
      'x'
    );
    expect(countChanges(saved, edited)).toBe(1);
    expect(countChanges(saved, deleteNode(saved, [], '0'))).toBe(1);
    expect(countChanges(saved, commitOption(saved, [], null, draft({ key: '9' }), 'n'))).toBe(1);
  });

  it('marks a parent key as changed when something below it changed', () => {
    const saved = sampleTree();
    const next = deleteNode(saved, ['1'], '2');
    expect(changedKeys(saved, next)).toEqual(new Set(['1']));
    expect(changedKeys(levelByIds(saved, [saved[0]]), next[0].children).size).toBe(0);
  });

  it('is not changed by whitespace-only differences once normalized', () => {
    const saved = sampleTree();
    const spaced = commitOption(
      saved,
      [],
      '0',
      draft({ key: '0', label: ' נציג ', after: 'agent' }),
      'x'
    );
    expect(countChanges(normalizeTree(saved), normalizeTree(spaced))).toBe(0);
  });
});

describe('invalidKeys', () => {
  it('marks the key on the current level that leads to a problem', () => {
    const tree = [node('1', 'א', 'submenu', [node('2', '')]), node('3', 'ב', 'submenu')];
    const errors = validateTree(tree);
    expect(invalidKeys(errors, [])).toEqual(new Set(['1', '3']));
    expect(invalidKeys(errors, ['1'])).toEqual(new Set(['2']));
  });
});
