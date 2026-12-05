import { describe, expect, it } from 'vitest';
import { formatPathForCopy, formatRelativeTime } from './format';

describe('formatRelativeTime', () => {
  const now = new Date('2026-06-10T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const DAY = 24 * 60 * 60 * 1000;

  it('says how many days ago', () => {
    expect(formatRelativeTime(ago(3 * DAY), now)).toBe('לפני 3 ימים');
  });

  it('uses natural words for yesterday', () => {
    expect(formatRelativeTime(ago(DAY), now)).toBe('אתמול');
  });

  it('uses larger units for older dates', () => {
    expect(formatRelativeTime(ago(400 * DAY), now)).toBe('השנה שעברה');
  });

  it('treats a time slightly in the future as now', () => {
    expect(formatRelativeTime(ago(-5000), now)).toBe(formatRelativeTime(now, now));
  });
});

describe('formatPathForCopy', () => {
  it('writes the number, then the keys', () => {
    expect(formatPathForCopy('*1234', ['2', '1'])).toBe('*1234 ואז 2, 1');
  });

  it('keeps # and * as they are', () => {
    expect(formatPathForCopy('*1234', ['#', '*'])).toBe('*1234 ואז #, *');
  });

  it('returns just the number for an empty path', () => {
    expect(formatPathForCopy('*1234', [])).toBe('*1234');
  });
});
