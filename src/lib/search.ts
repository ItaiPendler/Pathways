import type { MenuNode, PhoneLine } from '../types';

const FINAL_LETTERS: Record<string, string> = {
  'ך': 'כ',
  'ם': 'מ',
  'ן': 'נ',
  'ף': 'פ',
  'ץ': 'צ',
};

// Hebrew points and cantillation marks (niqqud).
const HEBREW_MARKS = /[\u0591-\u05C7]/;

interface Normalized {
  text: string;
  map: number[]; // map[i] = index in the original string of normalized char i
}

// Lowercases, drops niqqud, folds final letters and collapses whitespace.
const normalize = (original: string): Normalized => {
  let text = '';
  const map: number[] = [];
  let lastWasSpace = true; // also trims leading whitespace
  for (let i = 0; i < original.length; i += 1) {
    const char = original[i];
    if (HEBREW_MARKS.test(char)) continue;
    if (/\s/.test(char)) {
      if (!lastWasSpace) {
        text += ' ';
        map.push(i);
      }
      lastWasSpace = true;
      continue;
    }
    lastWasSpace = false;
    const lower = char.toLowerCase();
    text += FINAL_LETTERS[lower] ?? (lower.length === 1 ? lower : char);
    map.push(i);
  }
  if (text.endsWith(' ')) {
    text = text.slice(0, -1);
    map.pop();
  }
  return { text, map };
};

export const normalizeText = (value: string): string => normalize(value).text;

const tokens = (query: string): string[] => normalizeText(query).split(' ').filter(Boolean);

// Every word of the query must appear somewhere in the text, as part of a word.
export const matchesQuery = (text: string, query: string): boolean => {
  const words = tokens(query);
  if (words.length === 0) return false;
  const haystack = normalizeText(text);
  return words.every((word) => haystack.includes(word));
};

// Ranges [start, end) in the original text, for bolding the matching parts.
export const getMatchRanges = (text: string, query: string): [number, number][] => {
  const words = tokens(query);
  if (words.length === 0) return [];
  const { text: haystack, map } = normalize(text);
  const ranges: [number, number][] = [];
  for (const word of words) {
    let from = haystack.indexOf(word);
    while (from !== -1) {
      ranges.push([map[from], map[from + word.length - 1] + 1]);
      from = haystack.indexOf(word, from + 1);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([...range]);
    }
  }
  return merged;
};

export interface SearchResult {
  lineId: string;
  node: MenuNode;
  path: string[]; // keys to press to reach the option
  parentLabels: string[]; // labels of the menus it sits in, outermost first
}

export interface SearchGroup {
  line: Pick<PhoneLine, 'id' | 'label' | 'phoneNumber'>;
  isCurrent: boolean;
  results: SearchResult[];
}

const searchTree = (line: PhoneLine, query: string): SearchResult[] => {
  const results: SearchResult[] = [];
  const visit = (level: MenuNode[], path: string[], parentLabels: string[]) => {
    for (const node of level) {
      const nodePath = [...path, node.key];
      if (matchesQuery(node.label, query) || (node.note && matchesQuery(node.note, query))) {
        results.push({ lineId: line.id, node, path: nodePath, parentLabels });
      }
      visit(node.children, nodePath, [...parentLabels, node.label]);
    }
  };
  visit(line.tree, [], []);
  return results;
};

// Searches labels and notes across all numbers; the current number comes first.
export const searchCompany = (
  lines: readonly PhoneLine[],
  query: string,
  currentLineId?: string
): SearchGroup[] => {
  if (tokens(query).length === 0) return [];
  const groups = lines
    .map((line) => ({
      line: { id: line.id, label: line.label, phoneNumber: line.phoneNumber },
      isCurrent: line.id === currentLineId,
      results: searchTree(line, query),
    }))
    .filter((group) => group.results.length > 0);
  return [...groups.filter((g) => g.isCurrent), ...groups.filter((g) => !g.isCurrent)];
};
