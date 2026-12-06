import { describe, expect, it } from 'vitest';
import { diffWords, keywordRows, makeLorem } from './textTools';

describe('tool safety and correctness', () => {
  it('uses all word tokens for keyword density', () => {
    expect(keywordRows('a red red blue').find(row => row.word === 'red')?.density).toBe(50);
    expect(keywordRows('red blue red blue').find(row => row.word === 'red')?.density).toBe(50);
  });
  it('rejects excessive or invalid generation before allocating output', () => {
    expect(() => makeLorem({ paragraphs: 100, sentencesPerParagraph: 100, wordsPerSentence: 100 })).toThrow('10,000');
    expect(() => makeLorem({ paragraphs: 1.5 })).toThrow('whole numbers');
  });
  it('bounds comparisons even when the other input is empty', () => {
    expect(() => diffWords('a '.repeat(3000), '')).toThrow('too large');
    expect(diffWords('a b', 'a c').some(part => part.type === 'add' && part.value === 'c')).toBe(true);
  });
});
