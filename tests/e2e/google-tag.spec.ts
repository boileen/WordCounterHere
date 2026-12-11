import { expect, test } from '@playwright/test';

for (const path of ['/', '/character-counter', '/blog/', '/blog/how-many-pages-is-1000-words/']) {
  test(`Google tag on ${path} waits for visitor consent`, async ({ page }) => {
    const requests: string[] = [];
    await page.route('https://www.googletagmanager.com/**', async route => {
      requests.push(route.request().url());
      await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
    });
    await page.goto(path);
    await expect(page.getByRole('region', { name: 'Privacy choices' })).toBeVisible();
    expect(requests).toHaveLength(0);
    await page.getByRole('button', { name: 'Decline optional services' }).click();
    await page.reload();
    await expect(page.getByRole('region', { name: 'Privacy choices' })).toHaveCount(0);
    expect(requests).toHaveLength(0);
    await page.getByRole('button', { name: 'Privacy choices', exact: true }).click();
    await page.getByRole('button', { name: 'Accept Google services' }).click();
    await expect.poll(() => requests.length).toBe(1);
    expect(requests[0]).toContain('id=GTM-P2KQ8NPP');
    await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]')).toHaveCount(1);
    await page.getByRole('button', { name: 'Privacy choices', exact: true }).click();
    await page.getByRole('button', { name: 'Decline optional services' }).click();
    await expect(page.getByRole('region', { name: 'Privacy choices' })).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('wch:google-consent:v1'))).toBe('declined');
    await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]')).toHaveCount(0);
    expect(requests).toHaveLength(1);
  });
}
