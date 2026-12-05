import type { MenuNode, NodeAfter } from '../types';
import { addNode, countNodes, KeyPath, moveNode, updateNode } from './tree';
import type { TreeError } from './validation';

// What the option sheet edits before it is applied to the tree.
export interface OptionDraft {
  key: string;
  label: string;
  note: string;
  after: NodeAfter;
}

// Trims text and drops empty notes and children that don't belong, so saved data is clean.
export const normalizeTree = (tree: MenuNode[]): MenuNode[] =>
  tree.map(({ note, ...node }) => {
    const trimmedNote = note?.trim();
    return {
      ...node,
      label: node.label.trim(),
      ...(trimmedNote ? { note: trimmedNote } : {}),
      children: node.after === 'submenu' ? normalizeTree(node.children) : [],
    };
  });

export const commitOption = (
  tree: MenuNode[],
  parentKeys: KeyPath,
  originalKey: string | null,
  draft: OptionDraft,
  newId: string
): MenuNode[] => {
  const label = draft.label.trim();
  const note = draft.note.trim();
  if (originalKey === null) {
    return addNode(tree, parentKeys, {
      id: newId,
      key: draft.key,
      label,
      ...(note ? { note } : {}),
      after: draft.after,
      children: [],
    });
  }
  const moved = originalKey === draft.key ? tree : moveNode(tree, parentKeys, originalKey, draft.key);
  return updateNode(moved, parentKeys, draft.key, {
    label,
    note: note || undefined,
    after: draft.after,
  });
};

const sameFields = (a: MenuNode, b: MenuNode) =>
  a.key === b.key && a.label === b.label && (a.note ?? '') === (b.note ?? '') && a.after === b.after;

const sameLevel = (a: MenuNode[], b: MenuNode[]): boolean => {
  if (a.length !== b.length) return false;
  const byId = new Map(b.map((node) => [node.id, node]));
  return a.every((node) => {
    const other = byId.get(node.id);
    return other !== undefined && sameFields(node, other) && sameLevel(node.children, other.children);
  });
};

// The same menu level in `tree`, found through the ids of the options pressed to get there.
export const levelByIds = (tree: MenuNode[], chain: readonly MenuNode[]): MenuNode[] => {
  let level = tree;
  for (const step of chain) {
    const found = level.find((node) => node.id === step.id);
    if (!found) return [];
    level = found.children;
  }
  return level;
};

// Keys on this level that are new or differ from the saved menu, including anything below them.
export const changedKeys = (savedLevel: MenuNode[], draftLevel: MenuNode[]): Set<string> => {
  const savedById = new Map(savedLevel.map((node) => [node.id, node]));
  const changed = new Set<string>();
  draftLevel.forEach((node) => {
    const before = savedById.get(node.id);
    if (!before || !sameFields(before, node) || !sameLevel(before.children, node.children)) {
      changed.add(node.key);
    }
  });
  return changed;
};

// Added options, removed options and edited options, counted one each.
export const countChanges = (saved: MenuNode[], draft: MenuNode[]): number => {
  const savedById = new Map(saved.map((node) => [node.id, node]));
  const draftIds = new Set(draft.map((node) => node.id));
  let total = saved.filter((node) => !draftIds.has(node.id)).length;
  draft.forEach((node) => {
    const before = savedById.get(node.id);
    if (!before) {
      total += countNodes([node]);
      return;
    }
    if (!sameFields(before, node)) total += 1;
    if (before.after === 'submenu' && node.after === 'submenu') {
      total += countChanges(before.children, node.children);
    }
  });
  return total;
};

const startsWith = (path: readonly string[], prefix: readonly string[]) =>
  prefix.every((key, index) => path[index] === key);

// Keys on the level at `levelKeys` that have a problem on them or somewhere below them.
export const invalidKeys = (errors: TreeError[], levelKeys: KeyPath): Set<string> => {
  const keys = new Set<string>();
  errors.forEach((error) => {
    if (error.path.length > levelKeys.length && startsWith(error.path, levelKeys)) {
      keys.add(error.path[levelKeys.length]);
    }
  });
  return keys;
};

export const errorsAt = (errors: TreeError[], path: KeyPath): TreeError[] =>
  errors.filter(
    (error) => error.path.length === path.length && startsWith(error.path, path)
  );
