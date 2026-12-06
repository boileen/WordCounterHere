import { describe, expect, it } from 'vitest';
import { countText, words } from './counting';

describe('shared counting', () => {
  it('handles empty and punctuation-only input', () => {
    expect(countText('')).toMatchObject({ words: 0, characters: 0, sentences: 0, paragraphs: 0, lines: 0 });
    expect(countText('... 😃')).toMatchObject({ words: 0, sentences: 0 });
  });

  it('counts visible characters separately from encoded units', () => {
    expect(countText('A😀')).toMatchObject({ characters: 2, codePoints: 2, utf16Units: 3, utf8Bytes: 5 });
    expect(countText('e\u0301')).toMatchObject({ characters: 1, codePoints: 2 });
  });

  it('keeps contractions and hyphenated words together and ignores punctuation', () => {
    expect(words("Well-known isn't 42!").map((word) => word.text)).toEqual(['Well-known', "isn't", '42']);
  });

  it('counts Unicode letters, digits and normalized unique words', () => {
    expect(countText('é e\u0301 العربية ٣')).toMatchObject({ words: 4, uniqueWords: 3, digits: 1 });
    expect(countText('你好 世界', 'zh').words).toBeGreaterThan(0);
  });

  it('treats CRLF as a single break and blank lines as paragraph separators', () => {
    expect(countText('one\r\ntwo\r\n\r\nthree\r\n')).toMatchObject({ lines: 5, lineBreaks: 4, paragraphs: 2 });
  });
});
