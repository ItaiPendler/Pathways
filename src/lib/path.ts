import { isKeypadKey } from './tree';

// "#" becomes %23; the commas between keys stay readable.
export const encodePath = (keys: readonly string[]): string =>
  keys.map(encodeURIComponent).join(',');

// Accepts the value of the `path` query parameter (already decoded or not).
// Anything that isn't a keypad key is dropped.
export const decodePath = (value: string | null | undefined): string[] => {
  if (!value) return [];
  return value
    .split(',')
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .filter(isKeypadKey);
};

export const pathSearch = (keys: readonly string[]): string =>
  keys.length === 0 ? '' : `?path=${encodePath(keys)}`;
