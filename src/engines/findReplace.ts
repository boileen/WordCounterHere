export type Match = { start: number; end: number };

/** Literal search with UTF-16 offsets suitable for a textarea selection. */
export function findMatches(text: string, query: string, caseSensitive: boolean, wholeWord: boolean): Match[] {
  if (!query) return [];
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const expression = new RegExp(escaped, caseSensitive ? 'gu' : 'giu');
  const matches: Match[] = [];
  const isWord = (value: string) => /[\p{L}\p{M}\p{N}_]/u.test(value);
  for (const match of text.matchAll(expression)) {
    const start = match.index;
    const end = start + match[0].length;
    const previousUnit = text.charCodeAt(start - 1);
    const beforeStart = previousUnit >= 0xdc00 && previousUnit <= 0xdfff ? Math.max(0, start - 2) : Math.max(0, start - 1);
    const before = text.slice(beforeStart, start);
    const nextPoint = text.codePointAt(end);
    const after = nextPoint === undefined ? '' : String.fromCodePoint(nextPoint);
    if (wholeWord && ((before && isWord(before)) || (after && isWord(after)))) continue;
    matches.push({ start, end });
  }
  return matches;
}

export function replaceMatches(text: string, matches: Match[], replacement: string): string {
  let result = text;
  for (let index = matches.length - 1; index >= 0; index--) {
    const match = matches[index];
    result = result.slice(0, match.start) + replacement + result.slice(match.end);
  }
  return result;
}
