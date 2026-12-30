// These tests use the real rs.js, and a real storage server.
const { test, expect } = require('@playwright/test');
const { connect, signUp } = require('./rs-stub/real.cjs');

test('an item made before connecting is there on a fresh browser', async ({ page, browser, baseURL, request, contextOptions }) => {
  const account = await signUp(request, 'http://localhost:8112');
  const items = page => page.locator('.JBXPlayListItem');
  const connected = page => page.locator('.OLSKAppToolbarCloudStatus');

  await page.goto('/play');
  await page.locator('.JBXPlayToggleFormButton').click();
  await page.locator('.JBXPlayFormField').fill('Listen to this later');
  await page.locator('.JBXPlayFormSubmitButton').click();
  await expect(items(page)).toHaveCount(1);
  await page.locator('.OLSKAppToolbarCloudButton').click();
  await connect(page, account);
  await expect(connected(page)).toHaveText('Online');
  await expect(items(page)).toHaveCount(1);

  const context = await browser.newContext({ ...contextOptions, baseURL });
  const fresh = await context.newPage();
  await fresh.goto('/play');
  await fresh.locator('.OLSKAppToolbarCloudButton').click();
  await connect(fresh, account);
  await expect(items(fresh)).toContainText('Listen to this later', { timeout: 40_000 });

  await fresh.locator('.OLSKAppToolbarCloudButton').click();
  await fresh.getByRole('button', { name: 'Disconnect' }).click();
  await expect(items(fresh)).toHaveCount(0);
  await expect(connected(fresh)).toHaveText('');
  await context.close();
});

test('every page works in every language', async ({ page, context }) => {
  await context.route(url => url.hostname !== '127.0.0.1', route => route.fulfill({ body: '' }));
  for (const path of ['/', '/fr', '/guide', '/play', '/play/', '/pt/play', '/es/play']) {
    const errors = [];
    const missing = [];
    page.removeAllListeners('pageerror');
    page.removeAllListeners('response');
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => response.status() >= 400 && missing.push(response.url()));
    await page.goto(path);
    expect({ path, errors, missing }).toEqual({ path, errors: [], missing: [] });
  }
});

test('the app opens without a network', async ({ page, context }) => {
  await page.goto('/play');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  // The service worker keeps what a page asks for, so it needs one visit
  await page.reload();
  await expect(page.locator('.JBXPlayToggleFormButton')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page.locator('.JBXPlayToggleFormButton').click();
  await page.locator('.JBXPlayFormField').fill('On the train');
  await page.locator('.JBXPlayFormSubmitButton').click();
  await expect(page.locator('.JBXPlayListItem')).toContainText('On the train');
});
