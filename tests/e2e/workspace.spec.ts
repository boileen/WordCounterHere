import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const articles: { slug: string; title: string; tool: string }[] = JSON.parse(readFileSync('src/content/articles.json', 'utf8'));

test('editor controls, draft consent and local import', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('hello world');
  await expect(page.getByText('2 words', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(page.getByText('Text details', { exact: true })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Text details', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click({ trial: true });
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(editor).toHaveValue('');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue('hello world');
  expect(await page.evaluate(() => localStorage.getItem('wch:draft:v1'))).toBeNull();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Local draft: off' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('wch:draft:v1'))).toContain('hello world');
  await page.getByRole('button', { name: 'Local draft: on' }).click();
  expect(await page.evaluate(() => localStorage.getItem('wch:draft:v1'))).toBeNull();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('input[type=file]').setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: Buffer.from('Imported words') });
  await expect(editor).toHaveValue('Imported words');
});

test('mobile layout has no horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Word Counter & Text Analyzer' })).toBeVisible();
  const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  await expect(page.getByRole('textbox', { name: 'Writing editor' })).toBeInViewport();
  await expect(page.getByLabel('Live counts')).toBeVisible();
  await page.getByText('More statistics').click();
  await expect(page.getByText('Characters without whitespace', { exact: true })).toBeVisible();
});

test('diff shows counts and non-color-only additions', async ({ page }) => {
  await page.goto('/text-diff-checker');
  await page.getByRole('textbox', { name: 'Original text' }).fill('a b');
  await page.getByRole('textbox', { name: 'Changed text' }).fill('a c');
  await expect(page.locator('ins')).toHaveText('c');
  await expect(page.locator('del')).toHaveText('b');
});

test('case conversion respects the selection and can be undone', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('hello world');
  await editor.evaluate((element: HTMLTextAreaElement) => { element.focus(); element.setSelectionRange(6, 11); element.dispatchEvent(new Event('select', { bubbles: true })); });
  await page.getByText('More actions').click();
  await page.getByRole('button', { name: 'Uppercase' }).click();
  await expect(editor).toHaveValue('hello WORLD');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue('hello world');
});

test('find and replace is literal, respects options and supports undo and redo', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('Cat cat cats a.b a.b');
  await page.getByText('More actions').click();
  await page.getByRole('button', { name: 'Find & replace' }).click();
  await page.getByLabel('Find', { exact: true }).fill('cat');
  await page.getByLabel('Whole word').check();
  await expect(page.getByText('2 matches', { exact: false })).toBeVisible();
  await page.getByLabel('Match case').check();
  await expect(page.getByText('1 match', { exact: false })).toBeVisible();
  await page.getByLabel('Find', { exact: true }).fill('a.b');
  await page.getByLabel('Replace with').fill('$&');
  await page.getByRole('button', { name: 'Replace all' }).click();
  await expect(editor).toHaveValue('Cat cat cats $& $&');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue('Cat cat cats a.b a.b');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(editor).toHaveValue('Cat cat cats $& $&');
});

test('focus mode hides navigation and settings update the editor', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('one two three');
  await editor.evaluate((element: HTMLTextAreaElement) => { element.focus(); element.setSelectionRange(4, 7); });
  await page.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Available tools' })).toHaveCount(0);
  await expect(editor).toHaveValue('one two three');
  expect(await editor.evaluate((element: HTMLTextAreaElement) => [element.selectionStart, element.selectionEnd])).toEqual([4, 7]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Available tools' })).toHaveCount(1);
  await page.getByText('More actions').click();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Font size (px)').fill('22');
  await expect(editor).toHaveCSS('font-size', '22px');
  await page.getByLabel('Reading speed (words/min)').fill('200');
  await expect(page.getByText('200 wpm')).toBeVisible();
});

test('history covers imported text and new edits invalidate redo', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('original');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('input[type=file]').setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: Buffer.from('imported') });
  await expect(editor).toHaveValue('imported');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue('original');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(editor).toHaveValue('imported');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await editor.fill('new edit');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(editor).toHaveValue('new edit');
});

test('find navigation selects the next and previous occurrences', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill('red blue red');
  await page.getByText('More actions').click();
  await page.getByRole('button', { name: 'Find & replace' }).click();
  await page.getByLabel('Find', { exact: true }).fill('red');
  await page.getByRole('button', { name: 'Next match' }).click();
  expect(await editor.evaluate((element: HTMLTextAreaElement) => [element.selectionStart, element.selectionEnd])).toEqual([9, 12]);
  await page.getByRole('button', { name: 'Previous match' }).click();
  expect(await editor.evaluate((element: HTMLTextAreaElement) => [element.selectionStart, element.selectionEnd])).toEqual([0, 3]);
  await page.getByRole('button', { name: 'Replace one' }).click();
  await expect(editor).toHaveValue(' blue red');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue('red blue red');
});

test('generator rejects excessive output without replacing the existing text', async ({ page }) => {
  await page.goto('/lorem-ipsum-generator');
  const output = page.getByRole('textbox', { name: 'Generated text' });
  const original = await output.inputValue();
  await page.getByLabel('Paragraphs', { exact: true }).fill('100');
  await page.getByLabel('Sentences per paragraph').fill('100');
  await page.getByLabel('Words per sentence').fill('100');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();
  await expect(page.getByText('Reduce the settings to generate at most 10,000 words.')).toBeVisible();
  await expect(output).toHaveValue(original);
});

test('typing and local edits do not send document text or save it by default', async ({ page }) => {
  const sentinel = 'privateSentinelAlpha739';
  const requests: string[] = [];
  page.on('request', request => requests.push(`${request.url()} ${request.postData() ?? ''}`));
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Writing editor' });
  await editor.fill(sentinel);
  await page.getByText('More actions').click();
  await page.getByRole('button', { name: 'Uppercase' }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(editor).toHaveValue(sentinel);
  expect(requests.some(request => request.toLowerCase().includes(sentinel.toLowerCase()))).toBe(false);
  const storage = await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }));
  expect(storage.toLowerCase()).not.toContain(sentinel.toLowerCase());
});

test('navigation opens one dropdown at a time and closes on Escape or outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Available tools' });
  const counting = nav.getByRole('button', { name: 'Counting Tools' });
  const writing = nav.getByRole('button', { name: 'Writing & Analysis' });
  await counting.click();
  await expect(counting).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('link', { name: 'Character Counter' })).toBeVisible();
  await writing.click();
  await expect(counting).toHaveAttribute('aria-expanded', 'false');
  await expect(nav.getByRole('link', { name: 'Character Counter' })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Readability Checker' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(writing).toHaveAttribute('aria-expanded', 'false');
  await expect(writing).toBeFocused();
  await counting.click();
  await page.mouse.click(1300, 180);
  await expect(counting).toHaveAttribute('aria-expanded', 'false');
});

test('mobile menu exposes tool categories and navigates to a tool', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open tool menu' });
  await expect(toggle).toBeVisible();
  await toggle.click();
  const menu = page.getByRole('navigation', { name: 'Mobile tools' });
  await menu.getByRole('button', { name: 'Counting Tools' }).click();
  await expect(menu.getByRole('link', { name: 'Character Counter' })).toBeVisible();
  await menu.getByRole('button', { name: 'Text Editing' }).click();
  await expect(menu.getByRole('link', { name: 'Character Counter' })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Case Converter' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await menu.getByRole('button', { name: 'Counting Tools' }).click();
  await menu.getByRole('link', { name: 'Character Counter' }).click();
  await expect(page).toHaveURL(/\/character-counter$/);
  await expect(page.getByRole('heading', { name: 'Character Counter' })).toBeVisible();
  const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport);
});

test('blog index and reviewed articles have working internal links', async ({ page }) => {
  test.setTimeout(240000);
  await page.goto('/blog/');
  await expect(page.getByRole('heading', { name: 'The writing blog' })).toBeVisible();
  expect(articles).toHaveLength(66);
  await expect(page.locator('article')).toHaveCount(articles.length);
  for (const article of articles) {
    await page.goto(`/blog/${article.slug}/`);
    await expect(page.getByRole('heading', { level: 1, name: article.title })).toBeVisible();
    await expect(page.locator(`article a[href="${article.tool}"]`).first()).toBeVisible();
  }
  await page.goto('/blog/how-many-pages-is-1000-words/');
  await expect(page.getByText('The Words to Pages calculator currently starts at 275 words per page.', { exact: false })).toBeVisible();
  await page.goto('/blog/how-to-count-words-in-a-pdf/');
  await expect(page.getByText('WordCounterHere does not currently open PDF files directly.', { exact: false })).toBeVisible();
});

test('mobile navigation links to blog', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open tool menu' }).click();
  await page.getByRole('navigation', { name: 'Mobile tools' }).getByRole('link', { name: 'Blog' }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.getByRole('heading', { name: 'The writing blog' })).toBeVisible();
});

test('site information pages and contact fallback work', async ({ page }) => {
  for (const [route, title] of [['/about/', 'About WordCounterHere'], ['/privacy/', 'Privacy Policy — Draft for Review'], ['/terms/', 'Terms and Conditions — Draft for Review'], ['/contact/', 'Contact us']]) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  await page.route('**/contact-submit.php', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' }));
  await page.getByLabel('Name', { exact: true }).fill('Test User');
  await page.getByLabel('Email', { exact: true }).fill('test@example.com');
  await page.getByLabel('Message', { exact: true }).fill('A test contact message.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toContainText('Please email omegapitechnologies@gmail.com instead');
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('A test contact message.');
});

for (const route of ['/character-counter', '/readability-checker', '/keyword-density-checker', '/case-converter', '/text-diff-checker', '/words-to-pages', '/reading-time-calculator', '/lorem-ipsum-generator']) {
  test(`mobile route ${route} has no horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator('h1')).toBeVisible();
    const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  });
}
