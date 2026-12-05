import { expect, type Page, test } from '@playwright/test';

/**
 * Edits the REAL records of `create.spec.ts` through the desktop UI. Run it last: it also
 * deactivates the test voucher, role, user and email sender.
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';

type EditCase = {
  name: string;
  path: string;
  recordName: string;
  submitLabel: string;
  edit: (page: Page) => Promise<void>;
  /** Text the list row must show after saving. */
  expected: string | RegExp;
};

/** Turn the status switch of a form off. */
const deactivate = async (page: Page, label: string): Promise<void> => {
  await page.getByRole('switch', { name: label }).setChecked(false);
};

const EDIT_CASES: EditCase[] = [
  { name: 'Category', path: '/master-category', recordName: `Audio System ${RUN_ID}`, submitLabel: 'Update Category', edit: (page) => page.locator('#category-name').fill(`Audio System ${RUN_ID} Edit`), expected: `${RUN_ID} Edit` },
  { name: 'Customer', path: '/master-customer', recordName: `Budi Santoso ${RUN_ID}`, submitLabel: 'Update Customer', edit: (page) => page.locator('#customer-address').fill('Jl. Thamrin No. 1, Jakarta'), expected: 'Jl. Thamrin No. 1' },
  { name: 'Item', path: '/master-item', recordName: `Wireless Microphone ${RUN_ID}`, submitLabel: 'Update Item', edit: (page) => page.locator('#item-stock').fill('12'), expected: /Rp 150\.00012/ },
  {
    name: 'Project', path: '/master-project', recordName: `Paket Seminar ${RUN_ID}`, submitLabel: 'Update Project', expected: 'Paket edit',
    edit: async (page) => {
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByRole('textbox', { name: 'Remark' }).fill('Paket edit');
      await page.getByRole('button', { name: 'Next', exact: true }).click();
    },
  },
  { name: 'Payment Method', path: '/master-payment-method', recordName: `Transfer Bank ${RUN_ID}`, submitLabel: 'Update Payment Method', edit: (page) => page.locator('#payment-method-description').fill('Transfer edit'), expected: 'Transfer edit' },
  { name: 'PIC', path: '/master-pic', recordName: `Andi Wijaya ${RUN_ID}`, submitLabel: 'Update PIC', edit: (page) => page.locator('#pic-name').fill(`Andi Wijaya ${RUN_ID} Edit`), expected: `${RUN_ID} Edit` },
  { name: 'Order Type', path: '/master-order-type', recordName: `Rental Harian ${RUN_ID}`, submitLabel: 'Update Order Type', edit: (page) => page.locator('#order-type-name').fill(`Rental Harian ${RUN_ID} Edit`), expected: `${RUN_ID} Edit` },
  { name: 'Voucher', path: '/master-voucher', recordName: `Promo Akhir Tahun ${RUN_ID}`, submitLabel: 'Update Voucher', edit: (page) => deactivate(page, 'Voucher status'), expected: /inactive/i },
  { name: 'User', path: '/master-user', recordName: `staff.${RUN_ID.toLowerCase()}`, submitLabel: 'Update User', edit: (page) => deactivate(page, 'User status'), expected: /inactive/i },
  { name: 'Role', path: '/master-role', recordName: `Staff Gudang ${RUN_ID}`, submitLabel: 'Update Role', edit: (page) => deactivate(page, 'Role status'), expected: /inactive/i },
  { name: 'Email Sender', path: '/master-email-sender', recordName: `Finance ${RUN_ID}`, submitLabel: 'Update Email Sender', edit: (page) => deactivate(page, 'Email sender status'), expected: /inactive/i },
];

test.describe('Master data - edit through the desktop UI', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  // Skipped on mobile: this covers the desktop layout only.
  test.skip(({ isMobile }) => isMobile, 'Desktop only');
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to edit real data');

  for (const master of EDIT_CASES) {
    test(`should edit a ${master.name}`, async ({ page }) => {
      const row = page.getByRole('row').filter({ hasText: master.recordName }).first();

      await page.goto(master.path);
      await row.getByRole('button', { name: /^Edit/ }).click();
      await master.edit(page);
      await page.getByRole('button', { name: master.submitLabel, exact: true }).click();
      await expect(page).toHaveURL(master.path);
      await expect(row).toContainText(master.expected);
    });
  }
});
