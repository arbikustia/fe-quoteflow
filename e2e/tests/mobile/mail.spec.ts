import { expect, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Sends ONE REAL email with a quotation PDF to E2E_MAIL_TO.
 * E2E_MAIL_SENDER picks the sender by (part of) its address; E2E_RUN_ID names the test quotation.
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const MAIL_TO = process.env.E2E_MAIL_TO ?? '';
const MAIL_SENDER = process.env.E2E_MAIL_SENDER ?? '';

test.describe('Mail', () => {
  test.describe.configure({ retries: 0, timeout: 120_000 });
  // Skipped without a recipient: the test sends a real email.
  test.skip([RUN_ID, MAIL_TO, MAIL_SENDER].includes(''), 'Set E2E_RUN_ID, E2E_MAIL_TO and E2E_MAIL_SENDER to send a real email');

  test('should send a quotation by email', async ({ page }) => {
    const subject = `[TEST] Penawaran ${RUN_ID}`;

    // Last check before anything leaves: only the intended recipient.
    await page.route('**/api/email/send', async (route) => {
      const recipient = /name="to"\r\n\r\n([^\r]*)/.exec(route.request().postDataBuffer()?.toString('latin1') ?? '')?.[1];

      await (recipient === MAIL_TO ? route.continue() : route.abort());
    });
    await page.goto('/mail/create');
    await selectOption(page, 'mail-sender', MAIL_SENDER);
    await page.locator('#mail-quotation').click();
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: `Budi Santoso ${RUN_ID}` }).first().click();
    await expect(page.getByText(/\.pdf/i).locator('visible=true').first()).toBeVisible();
    await page.locator('#mail-to').fill(MAIL_TO);
    await page.locator('#mail-subject').fill(subject);
    await page.locator('#mail-body [contenteditable="true"]').fill('Email uji coba dari QuoteFlow. Mohon diabaikan.');

    const sendResponse = page.waitForResponse((response) => response.url().includes('/api/email/send') && response.request().method() === 'POST', { timeout: 90_000 });

    await page.getByRole('button', { name: 'Send Mail' }).click();

    const response = await sendResponse;

    expect(response.status(), await response.text()).toBe(200);
    await expect(page).toHaveURL('/mail');
    await expect(page.getByText(subject).locator('visible=true').first()).toBeVisible();
  });
});
