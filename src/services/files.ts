const TEXT_EXTENSIONS = /\.(txt|md|markdown)$/i;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function isSupportedTextFile(file: File) {
  return TEXT_EXTENSIONS.test(file.name);
}

export async function readTextFile(file: File): Promise<string> {
  if (!isSupportedTextFile(file)) {
    throw new Error('This file type is not supported yet. Please use a TXT or Markdown file.');
  }
  if (file.size > MAX_FILE_BYTES) throw new Error('This file exceeds the 5 MiB import limit. Please choose a smaller file.');
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as UTF-8 text. Please save it as UTF-8 and try again.');
  }
}

export function downloadText(filename: string, text: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
