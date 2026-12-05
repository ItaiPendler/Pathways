import { describe, expect, it } from 'vitest';
import {
  addNode,
  countDescendants,
  deleteNode,
  findNodeByKeys,
  freeKeys,
  getLevel,
  moveNode,
  resolvePath,
  updateNode,
} from './tree';
import { node, sampleTree } from './testUtils';

describe('tree reading', () => {
  it('finds nodes and levels by keys', () => {
    const tree = sampleTree();
    expect(findNodeByKeys(tree, ['1', '4', '1'])?.label).toBe('נציג מסגרת');
    expect(findNodeByKeys(tree, ['9'])).toBeUndefined();
    expect(getLevel(tree, [])).toBe(tree);
    expect(getLevel(tree, ['1'])?.map((n) => n.key)).toEqual(['2', '4']);
    expect(getLevel(tree, ['0'])).toBeUndefined();
  });

  it('lists free keys', () => {
    expect(freeKeys(sampleTree())).toEqual(['2', '3', '4', '5', '6', '7', '8', '9', '*', '#']);
  });

  it('counts descendants', () => {
    expect(countDescendants(sampleTree()[0])).toBe(3);
    expect(countDescendants(sampleTree()[1])).toBe(0);
  });
});

describe('resolvePath', () => {
  it('stops at the deepest valid level for an invalid key', () => {
    const resolved = resolvePath(sampleTree(), ['1', '9', '2']);
    expect(resolved.keys).toEqual(['1']);
    expect(resolved.level.map((n) => n.key)).toEqual(['2', '4']);
    expect(resolved.result).toBeNull();
  });

  it('reports a result when the path ends on end/agent', () => {
    const resolved = resolvePath(sampleTree(), ['1', '4', '1']);
    expect(resolved.result?.label).toBe('נציג מסגרת');
    expect(resolved.keys).toEqual(['1', '4', '1']);
    expect(resolved.level.map((n) => n.key)).toEqual(['1']);
  });

  it('stops at a result even if the path continues', () => {
    expect(resolvePath(sampleTree(), ['0', '1']).keys).toEqual(['0']);
  });

  it('resolves an empty path to the top level', () => {
    const tree = sampleTree();
    expect(resolvePath(tree, []).level).toBe(tree);
  });
});

describe('tree editing', () => {
  it('adds without mutating the original', () => {
    const tree = sampleTree();
    const before = JSON.stringify(tree);
    const next = addNode(tree, ['1'], node('5', 'חדש'));
    expect(JSON.stringify(tree)).toBe(before);
    expect(getLevel(next, ['1'])?.map((n) => n.key)).toEqual(['2', '4', '5']);
  });

  it('rejects a used key or a missing parent', () => {
    expect(() => addNode(sampleTree(), [], node('1', 'x'))).toThrow();
    expect(() => addNode(sampleTree(), ['0'], node('1', 'x'))).toThrow();
  });

  it('clears children when an option stops being a submenu', () => {
    const next = updateNode(sampleTree(), [], '1', { after: 'end' });
    expect(findNodeByKeys(next, ['1'])?.children).toEqual([]);
  });

  it('moves an option to a free key only', () => {
    const next = moveNode(sampleTree(), ['1'], '2', '3');
    expect(getLevel(next, ['1'])?.map((n) => n.key)).toEqual(['3', '4']);
    expect(() => moveNode(sampleTree(), ['1'], '2', '4')).toThrow();
  });

  it('deletes an option with everything under it', () => {
    const next = deleteNode(sampleTree(), [], '1');
    expect(next.map((n) => n.key)).toEqual(['0']);
  });
});
