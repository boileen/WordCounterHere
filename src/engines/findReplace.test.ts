import { describe, expect, it } from 'vitest';
import { findMatches, replaceMatches } from './findReplace';

describe('literal find and replace', () => {
  it('treats special characters literally and replaces without interpolation', () => {
    const matches = findMatches('a.b a.b axb', 'a.b', false, false);
    expect(matches).toHaveLength(2);
    expect(replaceMatches('a.b a.b axb', matches, '$&')).toBe('$& $& axb');
  });
  it('supports case and Unicode word boundaries', () => {
    expect(findMatches('cat Cat cats écat caté', 'cat', false, true)).toHaveLength(2);
    expect(findMatches('cat Cat cats', 'cat', true, true)).toHaveLength(1);
    expect(findMatches('text', '', false, false)).toHaveLength(0);
  });
});
