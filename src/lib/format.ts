import { he } from '../strings/he';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

const UNITS: ReadonlyArray<[number, Intl.RelativeTimeFormatUnit]> = [
  [YEAR, 'year'],
  [MONTH, 'month'],
  [DAY, 'day'],
  [HOUR, 'hour'],
  [MINUTE, 'minute'],
];

// "לפני 3 ימים", "אתמול", "עכשיו".
export const formatRelativeTime = (date: Date, now: Date = new Date()): string => {
  const formatter = new Intl.RelativeTimeFormat('he', { numeric: 'auto' });
  const seconds = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
  for (const [size, unit] of UNITS) {
    if (seconds >= size) return formatter.format(-Math.floor(seconds / size), unit);
  }
  return formatter.format(0, 'second');
};

// "*1234 ואז 2, 1"
export const formatPathForCopy = (phoneNumber: string, keys: readonly string[]): string =>
  keys.length === 0 ? phoneNumber : he.result.copyText(phoneNumber, keys.join(', '));
