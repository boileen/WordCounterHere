import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const dist = 'dist';
const index = readFileSync(`${dist}/index.html`, 'utf8');
const routes = [
  { path: 'character-counter', title: 'Character Counter | WordCounterHere', description: 'Count characters, words and more in your browser.' },
  { path: 'readability-checker', title: 'Readability Checker | WordCounterHere', description: 'Check readability with an approximate English score in your browser.' },
  { path: 'keyword-density-checker', title: 'Keyword Density Checker | WordCounterHere', description: 'Find keyword frequency and density in your text locally.' },
  { path: 'case-converter', title: 'Case Converter | WordCounterHere', description: 'Convert text case locally in your browser.' },
  { path: 'text-diff-checker', title: 'Text Diff Checker | WordCounterHere', description: 'Compare two texts and see differences locally.' },
  { path: 'words-to-pages', title: 'Words to Pages | WordCounterHere', description: 'Estimate pages from word count locally in your browser.' },
  { path: 'reading-time-calculator', title: 'Reading Time Calculator | WordCounterHere', description: 'Estimate reading and speaking time locally.' },
  { path: 'lorem-ipsum-generator', title: 'Lorem Ipsum Generator | WordCounterHere', description: 'Generate lorem ipsum placeholder text locally.' },
];

for (const route of routes) {
  const dir = `${dist}/${route.path}`;
  mkdirSync(dir, { recursive: true });
  const html = index
    .replace(/<title>.*?<\/title>/, `<title>${route.title}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${route.description}" />`);
  writeFileSync(`${dir}/index.html`, html);
}

if (!existsSync(`${dist}/404.html`)) {
  writeFileSync(`${dist}/404.html`, '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found</title></head><body><h1>Page not found</h1><a href="/">Home</a></body></html>');
}
console.log(`Postbuild: created ${routes.length} route HTML file(s).`);
