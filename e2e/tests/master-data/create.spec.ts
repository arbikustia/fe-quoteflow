import { expect, type Page, test } from '@playwright/test';

import { selectOption } from '../../helpers/antd';

/**
 * Creates REAL records through the desktop or mobile UI (the app talks to the live API).
 * Every record carries the same run id, so one search finds them all for cleanup.
 * Run it with one --project per run id, otherwise every record is created twice.
 * Opt in with E2E_RUN_ID=<new id> so a plain `npx playwright test` never writes data. The id comes
 * from the environment because Playwright reloads this file in a new worker after a failure.
 */
const RUN_ID = process.env.E2E_RUN_ID ?? '';
const CATEGORY_NAME = `Audio System ${RUN_ID}`;
const ITEM_NAME = `Wireless Microphone ${RUN_ID}`;
const ROLE_NAME = `Staff Gudang ${RUN_ID}`;

type MasterCase = {
  name: string;
  path: string;
  submitLabel: string;
  searchPlaceholder: string;
  recordName: string;
  fill: (page: Page) => Promise<void>;
};

/** Fill a list of inputs by element id. */
const fillFields = async (page: Page, fields: Record<string, string>): Promise<void> => {
  for (const [id, value] of Object.entries(fields)) {
    await page.locator(`#${id}`).fill(value);
  }
};

// Order matters: an item needs its category, a project its item, a user its role.
const MASTER_CASES: MasterCase[] = [
  {
    name: 'Category', path: '/master-category', submitLabel: 'Create Category', searchPlaceholder: 'Search category', recordName: CATEGORY_NAME,
    fill: (page) => fillFields(page, { 'category-name': CATEGORY_NAME }),
  },
  {
    name: 'Item', path: '/master-item', submitLabel: 'Create Item', searchPlaceholder: 'Search item', recordName: ITEM_NAME,
    fill: async (page) => {
      await fillFields(page, { 'item-name': ITEM_NAME, 'item-price': '150000', 'item-stock': '10', 'item-duration': '1' });
      await selectOption(page, 'item-category', CATEGORY_NAME);
    },
  },
  {
    name: 'Project', path: '/master-project', submitLabel: 'Save Project', searchPlaceholder: 'Search project', recordName: `Paket Seminar ${RUN_ID}`,
    fill: async (page) => {
      await page.getByRole('button', { name: `Select ${ITEM_NAME}` }).click();
      await page.getByRole('button', { name: 'Next' }).click();
      await fillFields(page, { 'project-name': `Paket Seminar ${RUN_ID}`, 'project-price': '500000' });
      await page.getByRole('button', { name: 'Next' }).click();
    },
  },
  {
    name: 'Customer', path: '/master-customer', submitLabel: 'Create Customer', searchPlaceholder: 'Search customer', recordName: `Budi Santoso ${RUN_ID}`,
    fill: async (page) => {
      await page.getByLabel('Customer Name').fill(`Budi Santoso ${RUN_ID}`);
      await page.getByLabel('Email').fill(`budi.${RUN_ID.toLowerCase()}@example.com`);
      await page.getByLabel('Phone').fill('081200000000');
      await fillFields(page, { 'customer-address': 'Jl. Sudirman No. 45, Jakarta' });
    },
  },
  {
    name: 'Payment Method', path: '/master-payment-method', submitLabel: 'Create Payment Method', searchPlaceholder: 'Search payment method', recordName: `Transfer Bank ${RUN_ID}`,
    fill: (page) => fillFields(page, { 'payment-method-name': `Transfer Bank ${RUN_ID}`, 'payment-method-description': 'Pembayaran melalui transfer bank' }),
  },
  {
    name: 'Order Type', path: '/master-order-type', submitLabel: 'Create Order Type', searchPlaceholder: 'Search order type', recordName: `Rental Harian ${RUN_ID}`,
    fill: (page) => fillFields(page, { 'order-type-name': `Rental Harian ${RUN_ID}` }),
  },
  {
    name: 'PIC', path: '/master-pic', submitLabel: 'Create PIC', searchPlaceholder: 'Search PIC', recordName: `Andi Wijaya ${RUN_ID}`,
    fill: (page) => fillFields(page, { 'pic-name': `Andi Wijaya ${RUN_ID}` }),
  },
  {
    // New vouchers are always active, so keep the discount negligible.
    name: 'Voucher', path: '/master-voucher', submitLabel: 'Create Voucher', searchPlaceholder: 'Search voucher', recordName: `Promo Akhir Tahun ${RUN_ID}`,
    fill: async (page) => {
      await fillFields(page, { 'voucher-name': `Promo Akhir Tahun ${RUN_ID}`, 'discount-percent': '1' });
    },
  },
  {
    name: 'Role', path: '/master-role', submitLabel: 'Create Role', searchPlaceholder: 'Search role', recordName: ROLE_NAME,
    fill: (page) => fillFields(page, { 'role-name': ROLE_NAME }),
  },
  {
    // Random password and only the new role, which has no permissions.
    name: 'User', path: '/master-user', submitLabel: 'Create User', searchPlaceholder: 'Search user', recordName: `staff.${RUN_ID.toLowerCase()}`,
    fill: async (page) => {
      await fillFields(page, { 'user-username': `staff.${RUN_ID.toLowerCase()}`, 'user-email': `staff.${RUN_ID.toLowerCase()}@example.com`, 'user-password': `${crypto.randomUUID()}Aa1!` });
      await selectOption(page, 'user-role', ROLE_NAME);
    },
  },
  {
    // Dummy SMTP host: it can never send mail.
    name: 'Email Sender', path: '/master-email-sender', submitLabel: 'Create Email Sender', searchPlaceholder: 'Search email sender', recordName: `Finance ${RUN_ID}`,
    fill: async (page) => {
      await fillFields(page, { name: `Finance ${RUN_ID}`, email: `finance.${RUN_ID.toLowerCase()}@example.com`, 'smtp-host': 'smtp.example.com', 'smtp-port': '587', 'smtp-username': 'finance', 'smtp-password': crypto.randomUUID() });
    },
  },
];

test.describe('Master data - create through the UI', () => {
  // One worker keeps the order; a failed module must not stop the independent ones.
  test.describe.configure({ mode: 'default', retries: 0 });
  // Skipped without a run id: the tests write real data.
  test.skip(RUN_ID === '', 'Set E2E_RUN_ID to create real data');

  for (const master of MASTER_CASES) {
    test(`should create and list a ${master.name}`, async ({ page }) => {
      await page.goto(`${master.path}/create`);
      await master.fill(page);
      await page.getByRole('button', { name: master.submitLabel, exact: true }).click();
      await expect(page).toHaveURL(master.path);

      await page.getByPlaceholder(master.searchPlaceholder).locator('visible=true').fill(master.recordName);
      await expect(page.getByText(master.recordName, { exact: true }).locator('visible=true').first()).toBeVisible();
    });
  }
});
