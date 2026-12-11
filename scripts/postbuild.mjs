import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const dist = 'dist';
const index = readFileSync(`${dist}/index.html`, 'utf8');
const articles = JSON.parse(readFileSync('src/content/articles.json', 'utf8'));
const sitePages = JSON.parse(readFileSync('src/content/sitePages.json', 'utf8'));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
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

// Include readable article content in the initial HTML, not just an empty SPA shell.
function writeBlogPage(path, title, description, body) {
  const dir = `${dist}/${path}`;
  mkdirSync(dir, { recursive: true });
  const canonical = `https://wordcounterhere.com/${path}/`;
  const html = index
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)} | WordCounterHere</title><link rel="canonical" href="${canonical}" />`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace('<div id="root"></div>', `<div id="root"><main>${body}</main></div>`);
  writeFileSync(`${dir}/index.html`, html);
}

for (const page of sitePages) {
  const sections = page.sections.map(section => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('');
  writeBlogPage(page.slug, page.title, page.description, `<article><h1>${escapeHtml(page.title)}</h1>${sections}</article>`);
  if (page.draft) {
    const file = `${dist}/${page.slug}/index.html`;
    writeFileSync(file, readFileSync(file, 'utf8').replace('</head>', '<meta name="robots" content="noindex" /></head>'));
  }
}
writeBlogPage('contact', 'Contact us', 'Contact Omega Pi Technologies about WordCounterHere.', '<h1>Contact us</h1><p>Email <a href="mailto:omegapitechnologies@gmail.com">omegapitechnologies@gmail.com</a>. The contact form requires JavaScript and server configuration.</p>');

const blogList = `<h1>The writing blog</h1><p>Practical answers to common questions about writing and word counts.</p><ul>${articles.map(article => `<li><a href="/blog/${escapeHtml(article.slug)}/">${escapeHtml(article.title)}</a> — ${escapeHtml(article.description)}</li>`).join('')}</ul>`;
writeBlogPage('blog', 'The writing blog', 'Practical guides to word counts, page lengths, reading and speaking time.', blogList);
for (const article of articles) {
  const content = article.content.map(block => {
    if (block.type === 'heading') return `<h2>${escapeHtml(block.text)}</h2>`;
    if (block.type === 'table') return `<table><tbody>${block.rows.map((row, index) => `<tr>${row.map(cell => index === 0 && article.category === 'Pages' ? `<th scope="col">${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    return `<p>${escapeHtml(block.text)}</p>`;
  }).join('');
  const related = articles.filter(item => item.slug !== article.slug && item.category === article.category).slice(0, 3);
  const links = `<p><a href="${escapeHtml(article.tool)}">Open related tool</a></p>${related.length ? `<h2>Related guides</h2><ul>${related.map(item => `<li><a href="/blog/${escapeHtml(item.slug)}/">${escapeHtml(item.title)}</a></li>`).join('')}</ul>` : ''}`;
  writeBlogPage(`blog/${article.slug}`, article.title, article.description, `<article><h1>${escapeHtml(article.title)}</h1>${content}${links}</article>`);
}
const sitemapPaths = ['', ...routes.map(route => route.path), ...sitePages.filter(page => !page.draft).map(page => page.slug), 'contact', 'blog', ...articles.map(article => `blog/${article.slug}`)];
writeFileSync(`${dist}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapPaths.map(path => `<url><loc>https://wordcounterhere.com/${path ? `${path}/` : ''}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(`${dist}/robots.txt`, 'User-agent: *\nAllow: /\nSitemap: https://wordcounterhere.com/sitemap.xml\n');

if (!existsSync(`${dist}/404.html`)) {
  writeFileSync(`${dist}/404.html`, '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found</title></head><body><h1>Page not found</h1><a href="/">Home</a></body></html>');
}
console.log(`Postbuild: created ${routes.length} tool route shells and ${articles.length + 1} static blog pages.`);
