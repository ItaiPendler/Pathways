import type { MenuNode } from '../types';

export const node = (
  key: string,
  label: string,
  after: MenuNode['after'] = 'end',
  children: MenuNode[] = []
): MenuNode => ({ id: `id-${key}-${label}`, key, label, after, children });

// 1 -> submenu (2 -> end, 4 -> submenu (1 -> agent)), 0 -> agent
export const sampleTree = (): MenuNode[] => [
  node('1', 'כרטיסי אשראי', 'submenu', [
    node('2', 'חיוב בכרטיס'),
    node('4', 'מסגרת', 'submenu', [node('1', 'נציג מסגרת', 'agent')]),
  ]),
  node('0', 'נציג', 'agent'),
];
