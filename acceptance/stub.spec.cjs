// These tests run on a stand-in for rs.js, see rs-stub/README.md.
const { test: base, expect } = require('@playwright/test');
const { fixtures } = require('./rs-stub/playwright.cjs');

const test = base.extend(fixtures);
test.use({ rsScript: '**/RSStorage/remotestorage.js' });

// No test may reach a video site
test.beforeEach(async ({ context }) => {
  await context.route(url => url.hostname !== '127.0.0.1', route => route.abort());
});

const folder = '/joybox/jbx_documents/';
const saved = (id, name, more) => ({
  JBXDocumentID: id,
  JBXDocumentName: name,
  JBXDocumentNotes: '',
  JBXDocumentURL: `https://example.com/${ id }`,
  JBXDocumentDidFetch: true,
  JBXDocumentCreationDate: '2026-01-02T03:04:05.000Z',
  JBXDocumentModificationDate: '2026-01-02T03:04:05.000Z',
  ...more,
});

const items = page => page.locator('.JBXPlayListItem');
const nameField = page => page.locator('.JBXPlayDetailFormNameField');
const notice = page => page.locator('.RSReplaced');

async function add(page, text) {
  await page.locator('.JBXPlayToggleFormButton').click();
  await page.locator('.JBXPlayFormField').fill(text);
  await page.locator('.JBXPlayFormSubmitButton').click();
}

test('a new item is saved, and is there after a reload and on a second device', async ({ page, storage, newDevice }) => {
  await page.goto('/play');
  await add(page, 'My song https://www.youtube.com/watch?v=oUFJJNQGwhk');
  await expect(items(page)).toHaveCount(1);
  await expect.poll(() => storage.paths(folder)).toHaveLength(1);

  const [path] = storage.paths(folder);
  await expect.poll(() => storage.json(path)).toMatchObject({
    JBXDocumentID: path.split('/').pop(),
    JBXDocumentNotes: 'My song',
    JBXDocumentURL: 'https://www.youtube.com/watch?v=oUFJJNQGwhk',
    JBXDocumentEmbedURL: 'https://www.youtube-nocookie.com/embed/oUFJJNQGwhk',
    JBXDocumentCreationDate: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
  });

  await page.reload();
  const other = await newDevice();
  await other.goto('/play');
  for (const device of [page, other]) {
    await expect(items(device)).toHaveCount(1);
    await items(device).click();
    await expect(device.locator('.JBXPlayDetailFormNotesField')).toHaveValue('My song');
    await expect(device.locator('.JBXPlayDetailMediaPlayer')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/oUFJJNQGwhk/);
  }
});

test('an edit and a removal reach another device that is open', async ({ page, storage, newDevice }) => {
  await storage.write(folder + 'one', saved('one', 'First'));
  await page.goto('/play');
  const other = await newDevice();
  await other.goto('/play');
  await expect(items(other)).toContainText('First');

  await items(page).click();
  await nameField(page).fill('Second');
  await expect.poll(() => storage.json(folder + 'one').JBXDocumentName).toBe('Second');
  await expect(items(other)).toContainText('Second');

  page.on('dialog', dialog => dialog.accept());
  await page.locator('.JBXPlayDetailToolbarDiscardButton').click();
  await expect.poll(() => storage.paths(folder)).toEqual([]);
  await expect(items(other)).toHaveCount(0);
});

// Makes both sides change the item while this device is offline.
async function conflict(page, storage, change) {
  await storage.write(folder + 'one', saved('one', 'First'));
  await page.goto('/play');
  await items(page).click();
  storage.offline = true;
  await nameField(page).fill('Mine');
  await page.waitForTimeout(800); // the app saves half a second after the last key
  await change();
  storage.offline = false;
  await storage.notify();
}

test('an edit that another device replaced can be taken back', async ({ page, storage }) => {
  await conflict(page, storage, () => storage.write(folder + 'one', saved('one', 'Theirs')));
  await expect(notice(page)).toContainText('“Theirs” was also changed on another device.');
  await expect(items(page)).toContainText('Theirs');
  await expect(nameField(page)).toHaveValue('Theirs');

  await page.reload();
  await expect(items(page)).toContainText('Theirs');
  await notice(page).getByRole('button', { name: 'Use my version' }).click();
  await expect(items(page)).toContainText('Mine');
  await expect.poll(() => storage.json(folder + 'one').JBXDocumentName).toBe('Mine');
  await expect(notice(page)).toHaveCount(0);
});

test('an item removed on another device can be brought back', async ({ page, storage }) => {
  await conflict(page, storage, () => storage.remove(folder + 'one'));
  await expect(notice(page)).toContainText('“Mine” was removed on another device.');
  await expect(items(page)).toHaveCount(0);

  await notice(page).getByRole('button', { name: 'Use my version' }).click();
  await expect(items(page)).toContainText('Mine');
  await expect.poll(() => storage.json(folder + 'one')?.JBXDocumentName).toBe('Mine');
});

test('the notice can be put away', async ({ page, storage }) => {
  await conflict(page, storage, () => storage.write(folder + 'one', saved('one', 'Theirs')));
  await notice(page).getByRole('button', { name: 'Keep it as it is' }).click();
  await expect(notice(page)).toHaveCount(0);
  expect(storage.json(folder + 'one').JBXDocumentName).toBe('Theirs');
  await page.reload();
  await expect(items(page)).toContainText('Theirs');
  await expect(notice(page)).toHaveCount(0);
});

test('a playlist can be shared as a link, and reordered', async ({ page, storage, newDevice }) => {
  await storage.write(folder + 'one', saved('one', 'First'));
  await storage.write(folder + 'two', saved('two', 'Second', { JBXDocumentCreationDate: '2026-01-03T03:04:05.000Z' }));
  await page.goto('/play');
  await expect(items(page)).toHaveCount(2);
  await page.locator('.JBXPlayStashButton').click();
  await items(page).nth(0).click();
  await items(page).nth(1).click();
  await page.locator('.OLSKCatalogStashDoneButton').click();

  const shared = page.locator('.JBXPlayShare .item:not(#ghost)');
  await expect(shared).toHaveCount(2);
  const before = await shared.allInnerTexts();
  await shared.nth(0).locator('button.down').click();
  await expect.poll(() => shared.allInnerTexts()).toEqual(before.reverse());

  const link = await page.locator('.JBXPlayShareLinkField').inputValue();
  const other = await newDevice();
  await other.goto(link);
  await expect(other.locator('.JBXPlayClearInboxButton')).toBeVisible();
  await expect(items(other)).toHaveCount(4);
});

test.describe('without a storage', () => {
  test.use({ connected: false });

  test('items stay in this browser, and move to the storage when one is connected', async ({ page, storage }) => {
    await page.goto('/play');
    await add(page, 'Just a note');
    await page.reload();
    await expect(items(page)).toContainText('Just a note');
    expect(storage.paths()).toEqual([]);

    await page.locator('.OLSKAppToolbarCloudButton').click();
    await expect(page.locator('.RSStorage')).toBeVisible();
    await page.locator('button.rs-choose-rs').click();
    await page.locator('input[name="rs-user-address"]').fill(storage.userAddress);
    await page.locator('button.rs-connect').click();
    await expect.poll(() => storage.paths(folder)).toHaveLength(1);
  });
});
