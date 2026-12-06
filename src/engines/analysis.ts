import { countText, words } from './counting';

const STOPWORDS = new Set(['a','about','after','again','all','also','am','an','and','any','are','as','at','be','because','been','before','but','by','can','could','did','do','does','for','from','get','go','had','has','have','he','her','here','him','his','how','i','if','in','into','is','it','its','just','like','me','more','most','my','no','not','now','of','on','one','only','or','other','our','out','over','said','she','so','some','than','that','the','their','them','then','there','these','they','this','to','too','up','us','very','was','we','were','what','when','which','who','will','with','would','you','your']);

export function estimateSyllables(word: string) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  if (clean.length <= 3) return 1;
  let s = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');
  const matches = s.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches?.length ?? 1);
}

export function readingTimeMinutes(wordCount: number, wpm: number) {
  if (wordCount <= 0 || wpm <= 0) return 0;
  return wordCount / wpm;
}

export function formatDuration(totalMinutes: number) {
  if (totalMinutes <= 0) return '0 sec';
  const totalSeconds = Math.round(totalMinutes * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins <= 0) return `${secs} sec`;
  return secs ? `${mins} min ${secs} sec` : `${mins} min`;
}

export function readability(text: string) {
  const tokens = words(text).map((t) => t.text).filter((t) => /[A-Za-z]/.test(t));
  const sentenceCount = countText(text, 'en').sentences;
  const wordCount = tokens.length;
  if (wordCount < 100 || sentenceCount < 3) return { score: null, label: 'Not enough text', note: 'At least 100 English words and 3 sentences are needed for this estimate.' };
  if (tokens.length !== words(text).length || /[^\p{Script=Latin}\p{M}\p{N}\p{P}\p{Z}\s]/u.test(text)) return { score: null, label: 'Language unsupported', note: 'This estimate is intended for English prose. Language is not automatically verified.' };
  const syllables = tokens.reduce((sum, token) => sum + estimateSyllables(token), 0);
  const score = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount);
  const rounded = Math.round(score * 10) / 10;
  const label = rounded >= 90 ? 'Very easy' : rounded >= 80 ? 'Easy' : rounded >= 70 ? 'Fairly easy' : rounded >= 60 ? 'Plain English' : rounded >= 50 ? 'Fairly difficult' : rounded >= 30 ? 'Difficult' : 'Very difficult';
  return { score: rounded, label, note: 'Approximate estimate for English text only; language is not automatically verified.' };
}

export function topKeywords(text: string, limit = 8) {
  const counts = new Map<string, number>();
  for (const token of words(text)) {
    const key = token.text.normalize('NFC').toLocaleLowerCase();
    if (key.length < 2 || STOPWORDS.has(key) || /^\d+$/.test(key)) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([word, count]) => ({ word, count }));
}
