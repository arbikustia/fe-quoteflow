import { expect, type Locator, type Page, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Runs the REAL document flow through the desktop UI: order -> quotation -> invoice -> payment.
 * Uses the master data created by `master-data/create.spec.ts` with the same E2E_RUN_ID.
 * Skipped without E2E_RUN_ID, so a plain `npx playwright test` never writes data.
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const EVENT_NAME = `Seminar ${RUN_ID}`;
const DOWN_PAYMENT = 100_000;

/** Open a document list and return the newest row with the text (search only matches document numbers). */
const findRow = async (page: Page, path: string, text: string): Promise<Locator> => {
  await page.goto(path);
  const row = page.getByRole('row').filter({ hasText: text }).first();

  await expect(row).toBeVisible();

  return row;
};

/** Open a document detail, check its PDF downloads, then approve it. */
const approveDocument = async (page: Page, row: Locator, kind: 'quotation' | 'invoice'): Promise<void> => {
  await row.getByRole('button', { name: `View ${kind} detail` }).click();
  await expect(page.getByRole('heading', { name: 'Transaction & Event' })).toBeVisible();

  const download = page.waitForEvent('download');

  await page.getByRole('button', { name: 'Download PDF' }).locator('visible=true').first().click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/i);

  await page.getByRole('button', { name: 'Approve', exact: true }).locator('visible=true').first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page).toHaveURL('/document/invoice');
};

/** Read the invoice number of this run from the invoice list. */
const getInvoiceNo = async (page: Page): Promise<string> => {
  const row = await findRow(page, '/document/invoice', EVENT_NAME);
  const invoiceNo = /INV\d+/.exec(await row.innerText())?.[0] ?? '';

  expect(invoiceNo).not.toBe('');

  return invoiceNo;
};

/** Record one payment dated today. */
const createPayment = async (page: Page, invoiceNo: string, status: string, amount: number): Promise<void> => {
  await page.goto('/document/payment/create');
  await selectOption(page, 'payment-invoice', invoiceNo);
  await selectOption(page, 'payment-method', `Transfer Bank ${RUN_ID}`);
  await selectOption(page, 'payment-status-select', status);
  await page.locator('#payment-amount').fill(String(amount));
  await page.locator('#payment-paid-at').click();
  await page.locator('.ant-picker-dropdown:visible .ant-picker-cell-today').click();
  await page.getByRole('button', { name: 'Create Payment', exact: true }).click();
  await expect(page).toHaveURL('/document/payment');
};

test.describe('Document flow through the desktop UI', () => {
  // Each step needs the document of the previous one.
  test.describe.configure({ mode: 'serial', retries: 0 });
  // Skipped on mobile: this covers the desktop layout only.
  test.skip(({ isMobile }) => isMobile, 'Desktop only');
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to create real data');

  test('should create an order and its quotation', async ({ page }) => {
    await page.goto('/order/create');
    await selectOption(page, 'order-customer', `Budi Santoso ${RUN_ID}`);
    await selectOption(page, 'order-pic', `Andi Wijaya ${RUN_ID}`);
    await selectOption(page, 'order-service-type', 'REGULER');
    await selectOption(page, 'order-order-type', `Rental Harian ${RUN_ID}`);
    await page.locator('#order-event_name').fill(EVENT_NAME);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: `Select Wireless Microphone ${RUN_ID}` }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Create Order', exact: true }).click();
    await expect(page).toHaveURL('/document/quotation');

    await findRow(page, '/document/quotation', EVENT_NAME);
  });

  test('should approve the quotation and create the invoice', async ({ page }) => {
    await approveDocument(page, await findRow(page, '/document/quotation', EVENT_NAME), 'quotation');

    await findRow(page, '/document/invoice', EVENT_NAME);
  });

  test('should approve the invoice', async ({ page }) => {
    await approveDocument(page, await findRow(page, '/document/invoice', EVENT_NAME), 'invoice');

    await expect(await findRow(page, '/document/invoice', EVENT_NAME)).toContainText('Approved');
  });

  test('should record a down payment', async ({ page }) => {
    const invoiceNo = await getInvoiceNo(page);

    await createPayment(page, invoiceNo, 'DP', DOWN_PAYMENT);
    await expect(await findRow(page, '/document/payment', invoiceNo)).toContainText('Rp 200.000');
    // A payment must not revoke the approval: only approved invoices can be paid.
    await expect(await findRow(page, '/document/invoice', EVENT_NAME)).toContainText('Approved');
  });

  test('should settle the invoice', async ({ page }) => {
    const invoiceNo = await getInvoiceNo(page);

    await createPayment(page, invoiceNo, 'Pelunasan', 200_000);
    await expect(await findRow(page, '/document/payment', invoiceNo)).toContainText('Lunas');
    await expect(await findRow(page, '/document/invoice', EVENT_NAME)).toContainText(/(?<!Belum )Lunas/);
  });
});
