import { expect, test } from '@playwright/test';

const routes = ['/', '/character-counter', '/readability-checker', '/keyword-density-checker', '/case-converter', '/text-diff-checker', '/words-to-pages', '/reading-time-calculator', '/lorem-ipsum-generator', '/blog/', '/blog/how-many-pages-is-1000-words/'];

for (const width of [320, 390, 768, 1440]) {
  test(`pages fit a ${width}px viewport`, async ({ page }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('h1'), `${route}: page heading`).toBeVisible();
      const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
      expect(dimensions.content, `${route}: horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
      if (width < 1024) await expect(page.getByRole('button', { name: 'Open tool menu' }), `${route}: mobile menu`).toBeVisible();
      else await expect(page.getByRole('navigation', { name: 'Available tools' }), `${route}: desktop navigation`).toBeVisible();
    }
  });
}
