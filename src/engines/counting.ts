/** Shared counting rules, version 1. See docs/counting.md for limitations. */
export const COUNTING_VERSION = 1;

type Token = { text: string; start: number; end: number };

function segments(text: string, granularity: 'word' | 'sentence' | 'grapheme', locale?: string) {
  if (typeof Intl.Segmenter !== 'function') return null;
  return Array.from(new Intl.Segmenter(locale, { granularity }).segment(text));
}

export function words(text: string, locale?: string): Token[] {
  const segmented = segments(text, 'word', locale);
  const tokens: Token[] = segmented
    ? segmented.filter((part) => part.isWordLike).map((part) => ({ text: part.segment, start: part.index, end: part.index + part.segment.length }))
    : Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu), (match) => ({ text: match[0], start: match.index!, end: match.index! + match[0].length }));

  const joined: Token[] = [];
  for (const token of tokens) {
    const previous = joined[joined.length - 1];
    if (previous && /^['’\-]$/u.test(text.slice(previous.end, token.start))) {
      previous.text = text.slice(previous.start, token.end);
      previous.end = token.end;
    } else {
      joined.push({ ...token });
    }
  }
  return joined;
}

export function countText(text: string, locale?: string) {
  const tokens = words(text, locale);
  const graphemeSegments = segments(text, 'grapheme', locale);
  // The code-point fallback is deterministic but may split combined characters.
  const graphemes = graphemeSegments ? graphemeSegments.map((part) => part.segment) : Array.from(text);
  const sentenceSegments = segments(text, 'sentence', locale);
  const sentences = sentenceSegments
    ? sentenceSegments.filter((part) => words(part.segment, locale).length > 0).length
    : text.split(/(?<=[.!?。！？])\s*/u).filter((part) => words(part, locale).length > 0).length;
  const lineBreaks = (text.match(/\r\n|\r|\n/g) || []).length;
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const paragraphs = normalized.trim() ? normalized.split(/\n[ \t]*\n+/).filter((part) => part.trim()).length : 0;

  return {
    words: tokens.length,
    characters: graphemes.length,
    charactersWithoutWhitespace: graphemes.filter((part) => !/^\s+$/u.test(part)).length,
    codePoints: Array.from(text).length,
    utf16Units: text.length,
    utf8Bytes: new TextEncoder().encode(text).length,
    letters: (text.match(/\p{L}/gu) || []).length,
    digits: (text.match(/\p{Nd}/gu) || []).length,
    sentences,
    paragraphs,
    lineBreaks,
    lines: text.length ? lineBreaks + 1 : 0,
    uniqueWords: new Set(tokens.map((token) => token.text.normalize('NFC').toLocaleLowerCase(locale))).size,
  };
}
