import { expect, type Locator, type Page, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Order -> quotation -> invoice -> payment -> checklist -> return on a phone, with REAL data.
 * Needs the master data of the same E2E_RUN_ID (`master-data/create.spec.ts --project=mobile`).
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const CUSTOMER_NAME = `Budi Santoso ${RUN_ID}`;
const ITEM_NAME = `Wireless Microphone ${RUN_ID}`;
const EVENT_NAME = `Mobile ${RUN_ID}`;

/** Open a list page and get the newest card with the text. */
const findCard = async (page: Page, path: string, text: string): Promise<Locator> => {
  await page.goto(path);
  const card = page.getByRole('button').filter({ hasText: text }).locator('visible=true').first();

  await expect(card).toBeVisible();

  return card;
};

/** Open a document from its card, download its PDF, then approve it from the options menu. */
const approveDocument = async (page: Page, path: string): Promise<void> => {
  await (await findCard(page, path, EVENT_NAME)).click();

  const menu = page.locator('summary[aria-label="More options"]').locator('visible=true').first();
  const download = page.waitForEvent('download');

  await menu.click();
  await page.getByRole('menuitem', { name: 'Download PDF' }).locator('visible=true').click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/i);

  const approve = page.getByRole('menuitem', { name: 'Approve', exact: true }).locator('visible=true');

  if (!(await approve.isVisible())) {
    await menu.click();
  }

  await approve.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page).toHaveURL('/document/invoice');
};

/** Pick the rental order of this run: "Quotation Number" on checklists, "Rental Order" on returns. */
const selectRentalOrder = async (page: Page): Promise<void> => {
  await page.getByRole('combobox', { name: /^(Quotation Number|Rental Order)/ }).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: CUSTOMER_NAME }).first().click();
  await expect(page.getByRole('heading', { name: ITEM_NAME })).toBeVisible();
};

test.describe('Rental flow on mobile', () => {
  // Each step needs the record of the previous one.
  test.describe.configure({ mode: 'serial', retries: 0 });
  // Skipped on desktop: this covers the mobile layout only.
  test.skip(({ isMobile }) => !isMobile, 'Mobile only');
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to create real data');

  test('should create an order', async ({ page }) => {
    await page.goto('/order/create');
    await selectOption(page, 'order-customer', CUSTOMER_NAME);
    await selectOption(page, 'order-pic', `Andi Wijaya ${RUN_ID}`);
    await selectOption(page, 'order-service-type', 'REGULER');
    await selectOption(page, 'order-order-type', `Rental Harian ${RUN_ID}`);
    await page.locator('#order-event_name').fill(EVENT_NAME);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: `Select ${ITEM_NAME}` }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Create Order', exact: true }).click();
    await expect(page).toHaveURL('/document/quotation');
    await findCard(page, '/document/quotation', EVENT_NAME);
  });

  test('should approve the quotation', async ({ page }) => {
    await approveDocument(page, '/document/quotation');
  });

  test('should approve the invoice', async ({ page }) => {
    await approveDocument(page, '/document/invoice');
  });

  test('should pay the invoice in full', async ({ page }) => {
    const invoiceNo = /INV\d+/.exec(await (await findCard(page, '/document/invoice', EVENT_NAME)).innerText())?.[0] ?? '';

    await page.goto('/document/payment/create');
    await selectOption(page, 'payment-invoice', invoiceNo);
    await selectOption(page, 'payment-method', `Transfer Bank ${RUN_ID}`);
    await selectOption(page, 'payment-status-select', 'Pelunasan');
    await page.locator('#payment-amount').fill('150000');
    await page.locator('#payment-paid-at').click();
    await page.locator('.ant-picker-dropdown:visible .ant-picker-cell-today').click();
    await page.getByRole('button', { name: 'Create Payment', exact: true }).click();
    await expect(page).toHaveURL('/document/payment');
    await expect(await findCard(page, '/document/payment', invoiceNo)).toContainText(/(?<!Belum )Lunas/i);
  });

  test('should scan the item out on a checklist', async ({ page }) => {
    const itemsResponse = page.waitForResponse((response) => response.url().includes('/api/item/get-all-item') && response.request().method() === 'GET');

    await page.goto('/item-checklist/create');

    const items: { data: { id: string; name: string }[] } = await (await itemsResponse).json();

    await selectRentalOrder(page);
    await page.getByRole('heading', { name: 'Order Items' }).click();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    // Phones have no camera scan: this is an external (Bluetooth) scanner typing the item id.
    await page.keyboard.type(items.data.find((item) => item.name === ITEM_NAME)?.id ?? '');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('checkbox', { name: `Move out ${ITEM_NAME}` })).toBeChecked();
    await page.getByRole('button', { name: 'Save Checklist' }).click();
    await expect(page).toHaveURL('/item-checklist');
    await findCard(page, '/item-checklist', CUSTOMER_NAME);
  });

  test('should return the item', async ({ page }) => {
    await page.goto('/item-return/create');
    await selectRentalOrder(page);
    await page.getByRole('textbox', { name: 'Return Remark' }).fill('Return dari HP');
    await page.getByRole('button', { name: 'Save Return' }).click();
    await expect(page).toHaveURL('/item-return');
    await findCard(page, '/item-return', 'Return dari HP');
  });
});
