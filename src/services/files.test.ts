import { describe, expect, it } from 'vitest';
import { isSupportedTextFile, MAX_FILE_BYTES, readTextFile } from './files';

describe('local file import', () => {
  it('accepts TXT and Markdown and strips a UTF-8 BOM', async () => {
    expect(await readTextFile(new File([new Uint8Array([0xef, 0xbb, 0xbf, 65])], 'draft.txt'))).toBe('A');
    expect(isSupportedTextFile(new File(['# hi'], 'draft.md'))).toBe(true);
    expect(isSupportedTextFile(new File(['text'], 'report.pdf', { type: 'text/plain' }))).toBe(false);
  });

  it('rejects malformed UTF-8 and oversized files', async () => {
    await expect(readTextFile(new File([new Uint8Array([0xff])], 'bad.txt'))).rejects.toThrow('UTF-8');
    await expect(readTextFile(new File([new Uint8Array(MAX_FILE_BYTES + 1)], 'large.txt'))).rejects.toThrow('5 MiB');
  });
});
