import { expect, type Page, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Order form, item checklist and item return through the desktop UI, with REAL data.
 * Needs the master data and the approved order of the same E2E_RUN_ID
 * (`master-data/create.spec.ts`, then `document/flow.desktop.spec.ts`).
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const CUSTOMER_NAME = `Budi Santoso ${RUN_ID}`;
const ITEM_NAME = `Wireless Microphone ${RUN_ID}`;
const RETURN_PHOTO = 'src/assets/icon-order-menu.png';

/** Pick the rental order of this run: "Quotation Number" on checklists, "Rental Order" on returns. */
const selectRentalOrder = async (page: Page): Promise<void> => {
  await page.getByRole('combobox', { name: /^(Quotation Number|Rental Order)/ }).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: CUSTOMER_NAME }).first().click();
  await expect(page.getByRole('row').filter({ hasText: ITEM_NAME })).toBeVisible();
};

/** Open a page and read the id printed on the item's QR label. */
const openAndGetItemId = async (page: Page, path: string): Promise<string> => {
  const itemsResponse = page.waitForResponse((response) => response.url().includes('/api/item/get-all-item') && response.request().method() === 'GET');

  await page.goto(path);

  const items: { data: { id: string; name: string }[] } = await (await itemsResponse).json();

  return items.data.find((item) => item.name === ITEM_NAME)?.id ?? '';
};

/** Scan an item like a barcode scanner: fast keystrokes, then Enter, with no field focused. */
const scanItem = async (page: Page, itemId: string): Promise<void> => {
  await page.getByRole('heading', { name: 'Order Items' }).click();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.type(itemId);
  await page.keyboard.press('Enter');
};

test.describe('Rental operation through the desktop UI', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  // Skipped on mobile: this covers the desktop layout only.
  test.skip(({ isMobile }) => isMobile, 'Desktop only');
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to create real data');

  test('should require the order information', async ({ page }) => {
    await page.goto('/order/create');
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Customer is required')).toBeVisible();
    await expect(page.getByText('Please complete all required Order Information fields.')).toBeVisible();
  });

  test('should create a project order with a voucher and service fee', async ({ page }) => {
    await page.goto('/order/create');
    await selectOption(page, 'order-customer', CUSTOMER_NAME);
    await selectOption(page, 'order-pic', `Andi Wijaya ${RUN_ID}`);
    await selectOption(page, 'order-service-type', 'PROJECT');
    await selectOption(page, 'order-order-type', `Rental Harian ${RUN_ID}`);
    await selectOption(page, 'order-voucher', `Promo Akhir Tahun ${RUN_ID}`);
    await page.locator('#order-service-fee').fill('50000');
    await page.locator('#order-event_name').fill(`Project ${RUN_ID}`);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(`^Paket Seminar ${RUN_ID}`) }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    // One day (06:00 to 06:00) x 500.000, 1% voucher, 50.000 service fee.
    await expect(page.getByText('Rp 545.000')).toBeVisible();
    await page.getByRole('button', { name: 'Create Order', exact: true }).click();
    await expect(page).toHaveURL('/document/quotation');
    await expect(page.getByRole('row').filter({ hasText: `Project ${RUN_ID}` })).toBeVisible();
  });

  test('should create a checklist by scanning the item out', async ({ page }) => {
    const itemId = await openAndGetItemId(page, '/item-checklist/create');

    await selectRentalOrder(page);
    await scanItem(page, itemId);
    await expect(page.getByRole('checkbox', { name: `Move out ${ITEM_NAME}` })).toBeChecked();
    await page.getByRole('button', { name: 'Save Checklist' }).click();
    await expect(page).toHaveURL('/item-checklist');
    await expect(page.getByRole('row').filter({ hasText: CUSTOMER_NAME })).toBeVisible();
  });

  test('should check the item in on the existing checklist', async ({ page }) => {
    const row = page.getByRole('row').filter({ hasText: CUSTOMER_NAME }).first();
    const itemId = await openAndGetItemId(page, '/item-checklist/create');

    await page.goto('/item-checklist');
    await row.getByRole('button', { name: /edit/i }).click();
    await selectOption(page, 'checklist-focus-at', 'Move In');
    await scanItem(page, itemId);
    await expect(page.getByRole('checkbox', { name: `Move in ${ITEM_NAME}` })).toBeChecked();
    // The earlier scan out must survive the edit.
    await expect(page.getByRole('checkbox', { name: `Move out ${ITEM_NAME}` })).toBeChecked();
    await page.getByRole('button', { name: /^(Save|Update)/ }).click();
    await expect(page).toHaveURL('/item-checklist');
  });

  test('should return the item with a photo', async ({ page, context }) => {
    // The photo is stamped with its location; fake both the position and the place lookup.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -6.2, longitude: 106.8 });
    await page.route('https://api.bigdatacloud.net/**', (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { locality: 'Jakarta', countryName: 'Indonesia' } }));

    await page.goto('/item-return/create');
    await selectRentalOrder(page);
    await page.getByLabel(`Add photos for ${ITEM_NAME}`).locator('visible=true').setInputFiles(RETURN_PHOTO);
    await page.getByRole('button', { name: 'Save photo for return' }).click();
    await expect(page.getByRole('button', { name: 'View photo 1' }).locator('visible=true')).toBeVisible();
    await page.getByRole('textbox', { name: `Remark for ${ITEM_NAME}` }).fill('Kondisi baik');
    await page.getByRole('button', { name: 'Save Return' }).click();
    await expect(page).toHaveURL('/item-return');

    // The return is dated today: a day/month swap would show another month.
    const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });

    await expect(page.getByRole('row').filter({ hasText: CUSTOMER_NAME }).filter({ hasText: today }).first()).toBeVisible();
  });
});
