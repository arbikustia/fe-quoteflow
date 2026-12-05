import { expect, type Locator, type Page, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Handover orders, edits, notes, permissions, report and mail through the desktop UI, with REAL data.
 * Needs the records of the same E2E_RUN_ID. Mail is never sent: the send request is intercepted.
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const CUSTOMER_NAME = `Budi Santoso ${RUN_ID}`;
const HANDOVER_EVENT = `Handover ${RUN_ID}`;
const TEST_USER = `staff.${RUN_ID.toLowerCase()}`;

/** Get the newest table row with the text, once visible. */
const getRow = async (page: Page, text: string): Promise<Locator> => {
  const row = page.getByRole('row').filter({ hasText: text }).first();

  await expect(row).toBeVisible();

  return row;
};

/** Open a list page and get the newest row with the text. */
const findRow = async (page: Page, path: string, text: string): Promise<Locator> => {
  await page.goto(path);

  return getRow(page, text);
};

test.describe('Remaining features through the desktop UI', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  // Skipped on mobile: this covers the desktop layout only.
  test.skip(({ isMobile }) => isMobile, 'Desktop only');
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to create real data');

  test('should create an order with a handover identity', async ({ page }) => {
    await page.goto('/order/create');
    await selectOption(page, 'order-customer', CUSTOMER_NAME);
    await selectOption(page, 'order-pic', `Andi Wijaya ${RUN_ID}`);
    await selectOption(page, 'order-service-type', 'REGULER');
    await selectOption(page, 'order-order-type', 'DI KIRIM');
    await page.locator('#order-event_name').fill(HANDOVER_EVENT);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Please complete all required Order Information fields.')).toBeVisible();
    await selectOption(page, 'order-handover-type', 'KTP');
    await page.locator('#order-handover_name').fill('Budi Santoso');
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: `Select Wireless Microphone ${RUN_ID}` }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Create Order', exact: true }).click();
    await expect(page).toHaveURL('/document/quotation');
    await getRow(page, HANDOVER_EVENT);
  });

  test('should edit the order from its quotation', async ({ page }) => {
    const row = await findRow(page, '/document/quotation', HANDOVER_EVENT);

    await row.getByRole('button', { name: 'View quotation detail' }).click();
    await page.getByRole('button', { name: 'Edit', exact: true }).locator('visible=true').first().click();
    await expect(page.locator('#order-event_name')).toHaveValue(HANDOVER_EVENT);
    await expect(page.locator('#order-handover_name')).toHaveValue('Budi Santoso');
    await page.locator('#order-event_name').fill(`${HANDOVER_EVENT} Edit`);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.locator('main').getByRole('button', { name: 'Edit Order', exact: true }).click();
    await expect(page).toHaveURL(/\/document\/quotation/);
    await findRow(page, '/document/quotation', `${HANDOVER_EVENT} Edit`);
  });

  test('should edit the remark of an item return', async ({ page }) => {
    await (await findRow(page, '/item-return', CUSTOMER_NAME)).getByRole('button', { name: `Edit ${CUSTOMER_NAME}` }).click();
    await page.getByRole('textbox', { name: 'Return Remark' }).locator('visible=true').fill('Dikembalikan lengkap');
    await page.getByRole('button', { name: /^(Update|Save)/ }).click();
    await expect(page).toHaveURL('/item-return');
    await getRow(page, 'Dikembalikan lengkap');
  });

  test('should create a note', async ({ page }) => {
    await page.goto('/note/create');
    await page.locator('#note-content [contenteditable="true"]').fill(`Catatan ${RUN_ID}`);
    await page.getByRole('button', { name: 'Create Note' }).click();
    await expect(page).toHaveURL('/note');
    await expect(page.getByText(`Catatan ${RUN_ID}`)).toBeVisible();
  });

  test('should grant the test user one permission', async ({ page }) => {
    await page.goto(`/permission/assign/${TEST_USER}`);
    await page.getByRole('row').filter({ hasText: '/calendar' }).getByRole('checkbox').first().check();
    await page.getByRole('button', { name: 'Save Permission' }).click();
    await expect(page).toHaveURL('/permission');
    await page.goto(`/permission/assign/${TEST_USER}`);
    await expect(page.getByRole('row').filter({ hasText: '/calendar' }).getByRole('checkbox').first()).toBeChecked();
  });

  test('should confirm a finished order and export the report', async ({ page }) => {
    const row = await findRow(page, '/report', `Project ${RUN_ID}`);

    await row.getByRole('button', { name: /^Confirm order/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('Done');

    const download = page.waitForEvent('download');

    await page.getByRole('button', { name: 'Export report' }).click();
    expect((await download).suggestedFilename()).not.toBe('');
  });

  test('should build a mail without sending it', async ({ page }) => {
    let isSent = false;

    await page.route('**/api/email/send', async (route) => {
      isSent = true;
      await route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { status: true, data: null, messages: [] } });
    });
    await page.goto('/mail');
    await page.getByRole('button', { name: /compose|create/i }).locator('visible=true').first().click();
    await selectOption(page, 'mail-sender', `finance.${RUN_ID.toLowerCase()}@example.com`);
    await page.locator('#mail-to').fill(`budi.${RUN_ID}@example.com`);
    await page.locator('#mail-subject').fill(`Penawaran ${RUN_ID}`);
    await page.locator('#mail-body [contenteditable="true"]').fill('Terlampir penawaran.');
    await page.getByRole('button', { name: /^Send/ }).click();
    await expect(page).toHaveURL('/mail');
    expect(isSent).toBe(true);
  });
});
