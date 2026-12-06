import { words } from './counting';

export function toTitleCase(text: string) {
  return text.toLowerCase().replace(/(^|[^\p{L}\p{N}'])([\p{L}])/gu, (m, sep, ch) => sep + ch.toUpperCase());
}
export function toSentenceCase(text: string) {
  return text.toLowerCase().replace(/(^\s*|[.!?]\s+)([\p{L}])/gu, (m, sep, ch) => sep + ch.toUpperCase());
}
export function toSlug(text: string) {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}
export function toSnake(text: string) { return toSlug(text).replace(/-/g, '_'); }
export function toCamel(text: string) { const s = toSlug(text).split('-').filter(Boolean); return s.map((p, i) => i ? p.charAt(0).toUpperCase() + p.slice(1) : p).join(''); }

export type DiffPart = { type: 'same' | 'add' | 'remove'; value: string };
export const MAX_DIFF_TOKENS = 5000;
export const MAX_DIFF_CELLS = 1000000;
export function diffWords(a: string, b: string): DiffPart[] {
  const aw = a.match(/\S+|\s+/g) || [];
  const bw = b.match(/\S+|\s+/g) || [];
  const n = aw.length, m = bw.length;
  if (n + m > MAX_DIFF_TOKENS || (n + 1) * (m + 1) > MAX_DIFF_CELLS) throw new RangeError('Texts are too large to compare.');
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = aw[i] === bw[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffPart[] = [];
  let i = 0, j = 0;
  const push = (type: DiffPart['type'], value: string) => { const last = out[out.length - 1]; if (last && last.type === type) last.value += value; else out.push({ type, value }); };
  while (i < n && j < m) {
    if (aw[i] === bw[j]) { push('same', aw[i]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { push('remove', aw[i]); i++; }
    else { push('add', bw[j]); j++; }
  }
  while (i < n) push('remove', aw[i++]);
  while (j < m) push('add', bw[j++]);
  return out;
}

const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');
export const MAX_LOREM_WORDS = 10000;
export function makeLorem({ paragraphs = 2, sentencesPerParagraph = 4, wordsPerSentence = 10, startWithLorem = true }: { paragraphs?: number; sentencesPerParagraph?: number; wordsPerSentence?: number; startWithLorem?: boolean; }) {
  if (![paragraphs, sentencesPerParagraph, wordsPerSentence].every(n => Number.isSafeInteger(n) && n > 0)) throw new RangeError('Use positive whole numbers for generation settings.');
  if (paragraphs * sentencesPerParagraph * Math.max(3, wordsPerSentence) > MAX_LOREM_WORDS) throw new RangeError('Reduce the settings to generate at most 10,000 words.');
  let idx = 0;
  const takeWord = () => { const w = LOREM[idx % LOREM.length]; idx++; return w; };
  const makeSentence = (first: boolean) => {
    const count = Math.max(3, wordsPerSentence);
    const arr = Array.from({ length: count }, () => takeWord());
    if (first && startWithLorem) { arr[0] = 'Lorem'; arr[1] = 'ipsum'; arr[2] = arr[2] || 'dolor'; }
    arr[0] = arr[0].charAt(0).toUpperCase() + arr[0].slice(1);
    return arr.join(' ') + '.';
  };
  return Array.from({ length: Math.max(1, paragraphs) }, (_, p) => Array.from({ length: Math.max(1, sentencesPerParagraph) }, (_, s) => makeSentence(p === 0 && s === 0)).join(' ')).join('\n\n');
}

export function keywordRows(text: string) {
  const tokens = words(text).map((t) => t.text.normalize('NFC').toLocaleLowerCase());
  const total = tokens.length || 1;
  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  return Array.from(counts.entries()).sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])).slice(0, 20).map(([word, count]) => ({ word, count, density: (count / total) * 100 }));
}
