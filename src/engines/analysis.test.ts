import { describe, expect, it } from 'vitest';
import { formatDuration, readingTimeMinutes, readability, topKeywords } from './analysis';

describe('analysis', () => {
  it('formats reading time', () => {
    expect(formatDuration(readingTimeMinutes(250, 250))).toBe('1 min');
    expect(formatDuration(readingTimeMinutes(130, 130))).toBe('1 min');
    expect(formatDuration(readingTimeMinutes(0, 250))).toBe('0 sec');
  });

  it('returns no readability score for very short text', () => {
    expect(readability('Too short.').score).toBeNull();
  });

  it('requires at least 100 words and three sentences', () => {
    const sentence = `Simple ${'simple '.repeat(33).trim()}.`;
    expect(readability(`${sentence} ${sentence}`).score).toBeNull();
    expect(readability(`${sentence} ${sentence} ${sentence}`).score).not.toBeNull();
  });

  it('rounds durations from total seconds', () => {
    expect(formatDuration(readingTimeMinutes(500, 130))).toBe('3 min 51 sec');
    expect(formatDuration(readingTimeMinutes(500, 250))).toBe('2 min');
    expect(formatDuration(readingTimeMinutes(1, 1000))).toBe('0 sec');
  });

  it('extracts top keywords', () => {
    const result = topKeywords('Cats cats cats, dogs dogs, and and the.');
    expect(result[0]).toEqual({ word: 'cats', count: 3 });
    expect(result.some((item) => item.word === 'and')).toBe(false);
  });
});
