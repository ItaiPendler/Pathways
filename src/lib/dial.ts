export const PAUSES_AFTER_NUMBER = 2;
export const PAUSES_BETWEEN_KEYS = 1;

const PAUSE = ',';

// tel: link that dials the number, waits, then presses the keys.
export const buildDialLink = (phoneNumber: string, path: readonly string[]): string => {
  const number = phoneNumber.replace(/[\s-]/g, '');
  if (path.length === 0) return `tel:${number}`;
  const keys = path.map((key) => (key === '#' ? '%23' : key));
  return `tel:${number}${PAUSE.repeat(PAUSES_AFTER_NUMBER)}${keys.join(PAUSE.repeat(PAUSES_BETWEEN_KEYS))}`;
};
