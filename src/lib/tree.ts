import type { MenuNode } from '../types';
import { KEYPAD_KEYS } from '../config/limits';

export type KeyPath = readonly string[];

export interface ResolvedPath {
  keys: string[]; // the valid part of the requested path
  chain: MenuNode[]; // the option pressed at each step
  level: MenuNode[]; // the menu to show (the parent menu when the path ends on a result)
  result: MenuNode | null; // set when the path ends on an "end" / "agent" option
}

const sameKey = (key: string) => (node: MenuNode) => node.key === key;

export const isKeypadKey = (key: string): boolean => (KEYPAD_KEYS as readonly string[]).includes(key);

export const findNodeByKeys = (tree: MenuNode[], keys: KeyPath): MenuNode | undefined => {
  let level = tree;
  let node: MenuNode | undefined;
  for (const key of keys) {
    node = level.find(sameKey(key));
    if (!node) return undefined;
    level = node.children;
  }
  return node;
};

// Returns the menu level at `keys`, or undefined if the path doesn't lead to a submenu.
export const getLevel = (tree: MenuNode[], keys: KeyPath): MenuNode[] | undefined => {
  if (keys.length === 0) return tree;
  const node = findNodeByKeys(tree, keys);
  return node && node.after === 'submenu' ? node.children : undefined;
};

// An invalid key stops at the deepest valid level instead of failing.
export const resolvePath = (tree: MenuNode[], keys: KeyPath): ResolvedPath => {
  const resolved: ResolvedPath = { keys: [], chain: [], level: tree, result: null };
  for (const key of keys) {
    const node = resolved.level.find(sameKey(key));
    if (!node) break;
    resolved.keys.push(key);
    resolved.chain.push(node);
    if (node.after === 'submenu') {
      resolved.level = node.children;
    } else {
      resolved.result = node;
      break;
    }
  }
  return resolved;
};

export const usedKeys = (level: MenuNode[]): string[] => level.map((node) => node.key);

export const freeKeys = (level: MenuNode[]): string[] => {
  const used = new Set(usedKeys(level));
  return KEYPAD_KEYS.filter((key) => !used.has(key));
};

// Counts every option below `node`, not including `node` itself.
export const countDescendants = (node: MenuNode): number =>
  node.children.reduce((total, child) => total + 1 + countDescendants(child), 0);

export const countNodes = (tree: MenuNode[]): number =>
  tree.reduce((total, node) => total + 1 + countDescendants(node), 0);

const updateLevel = (
  tree: MenuNode[],
  parentKeys: KeyPath,
  change: (level: MenuNode[]) => MenuNode[]
): MenuNode[] => {
  if (parentKeys.length === 0) return change(tree);
  const [key, ...rest] = parentKeys;
  const index = tree.findIndex(sameKey(key));
  if (index === -1 || tree[index].after !== 'submenu') {
    throw new Error(`No submenu at key "${key}"`);
  }
  const parent = tree[index];
  const next = [...tree];
  next[index] = { ...parent, children: updateLevel(parent.children, rest, change) };
  return next;
};

export const addNode = (tree: MenuNode[], parentKeys: KeyPath, node: MenuNode): MenuNode[] =>
  updateLevel(tree, parentKeys, (level) => {
    if (level.some(sameKey(node.key))) throw new Error(`Key "${node.key}" is already used`);
    return [...level, node];
  });

export type NodePatch = Partial<Pick<MenuNode, 'label' | 'note' | 'after' | 'children'>>;

// Options that end the path never keep children.
export const updateNode = (
  tree: MenuNode[],
  parentKeys: KeyPath,
  key: string,
  patch: NodePatch
): MenuNode[] =>
  updateLevel(tree, parentKeys, (level) => {
    if (!level.some(sameKey(key))) throw new Error(`No option on key "${key}"`);
    return level.map((node) => {
      if (node.key !== key) return node;
      const updated = { ...node, ...patch };
      return updated.after === 'submenu' ? updated : { ...updated, children: [] };
    });
  });

export const moveNode = (
  tree: MenuNode[],
  parentKeys: KeyPath,
  fromKey: string,
  toKey: string
): MenuNode[] =>
  updateLevel(tree, parentKeys, (level) => {
    if (!level.some(sameKey(fromKey))) throw new Error(`No option on key "${fromKey}"`);
    if (fromKey !== toKey && level.some(sameKey(toKey))) {
      throw new Error(`Key "${toKey}" is already used`);
    }
    return level.map((node) => (node.key === fromKey ? { ...node, key: toKey } : node));
  });

export const deleteNode = (tree: MenuNode[], parentKeys: KeyPath, key: string): MenuNode[] =>
  updateLevel(tree, parentKeys, (level) => {
    if (!level.some(sameKey(key))) throw new Error(`No option on key "${key}"`);
    return level.filter((node) => node.key !== key);
  });
