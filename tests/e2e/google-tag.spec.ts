import { expect, test } from '@playwright/test';

for (const route of ['/', '/character-counter', '/blog/', '/blog/how-many-pages-is-1000-words/']) {
  test(`Google tag is included once on ${route}`, async ({ page }) => {
    const requests: string[] = [];
    await page.route('https://www.googletagmanager.com/**', async route => {
      requests.push(route.request().url());
      await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
    });
    await page.goto(route);
    await expect.poll(() => requests.length).toBe(1);
    expect(requests[0]).toContain('id=GTM-P2KQ8NPP');
    await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]')).toHaveCount(1);
    expect(await page.evaluate(() => Array.isArray((window as unknown as { dataLayer: unknown }).dataLayer))).toBe(true);
  });
}
