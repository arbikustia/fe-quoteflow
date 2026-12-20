// Every screenshot of the manual: id, page, and the steps that bring the page into view.
const pick = async (page, id, label) => {
  await page.locator(`#${id}`).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: label }).first().click();
};
const next = (page) => page.getByRole('button', { name: 'Next', exact: true }).click();
const fillOrder = async (page) => {
  await pick(page, 'order-customer', 'PT Nusantara Kreatif');
  await pick(page, 'order-pic', 'Andi Wijaya');
  await pick(page, 'order-service-type', 'REGULER');
  await pick(page, 'order-order-type', 'Rental Harian');
  await page.locator('#order-event_name').fill('Seminar Nasional');
};
const chooseItems = async (page) => {
  await fillOrder(page);
  await next(page);
  await page.getByRole('button', { name: 'Select Wireless Microphone' }).click();
  await page.getByRole('button', { name: 'Select Speaker Aktif 15 Inch' }).click();
};
const approve = async (page, mode) => {
  if (mode === 'mobile') {
    await page.locator('summary[aria-label="More options"]').locator('visible=true').first().click();
    await page.getByRole('menuitem', { name: 'Approve', exact: true }).locator('visible=true').click();
  } else {
    await page.getByRole('button', { name: 'Approve', exact: true }).locator('visible=true').first().click();
  }
  await page.getByRole('alertdialog').waitFor();
};
const orderPick = async (page) => {
  await page.getByRole('combobox', { name: 'Rental Order' }).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'Komunitas Musik Senja' }).first().click();
};
const scan = async (page) => {
  await orderPick(page);
  await page.getByRole('heading', { name: 'Order Items' }).click();
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.type('ITEM-0003');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1800);
};
const MASTERS = ['customer', 'category', 'item', 'project', 'payment-method', 'voucher', 'role', 'user', 'pic', 'order-type', 'email-sender'];

export const SHOTS = [
  { id: 'login', path: '/login', guest: true, fixed: true },
  { id: 'login-error', path: '/login', guest: true, fixed: true, run: async (page) => {
    await page.route('**/api/authentication', (route) => route.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, json: { status: false, data: null, messages: [] } }));
    await page.getByLabel('Username').fill('demo.admin');
    await page.getByRole('textbox', { name: 'Password' }).fill('salah-123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.getByText('Username atau password salah.').waitFor();
  } },
  { id: 'dashboard', path: '/home' },
  { id: 'profile', path: '/profile' },
  { id: 'order-1', path: '/order/create', run: fillOrder },
  { id: 'order-2', path: '/order/create', run: chooseItems },
  { id: 'order-3', path: '/order/create', run: async (page) => { await chooseItems(page); await next(page); } },
  { id: 'order-error', path: '/order/create', run: next },
  { id: 'order-handover', path: '/order/create', run: async (page) => { await fillOrder(page); await pick(page, 'order-order-type', 'Rental dengan Serah Terima'); await pick(page, 'order-handover-type', 'KTP'); } },
  { id: 'order-project', path: '/order/create', run: async (page) => {
    await fillOrder(page);
    await pick(page, 'order-service-type', 'PROJECT');
    await next(page);
    await page.getByRole('button', { name: /^Paket Seminar/ }).click();
  } },
  { id: 'order-detail', path: '/order/detail/trx-3' },
  { id: 'document', path: '/document' },
  { id: 'quotation', wide: true, path: '/document/quotation' },
  { id: 'quotation-detail', path: '/document/quotation/quo-1' },
  { id: 'quotation-approve', path: '/document/quotation/quo-1', fixed: true, run: approve },
  { id: 'invoice', wide: true, path: '/document/invoice' },
  { id: 'invoice-detail', path: '/document/invoice/inv-1' },
  { id: 'invoice-approve', path: '/document/invoice/inv-1', fixed: true, run: approve },
  { id: 'payment', path: '/document/payment' },
  { id: 'payment-create', path: '/document/payment/create', run: async (page) => {
    await pick(page, 'payment-invoice', 'INV20260002');
    await pick(page, 'payment-method', 'Transfer Bank');
    await pick(page, 'payment-status-select', 'Pelunasan');
    await page.locator('#payment-amount').fill('4625000');
  } },
  { id: 'payment-detail', path: '/document/payment/inv-2' },
  { id: 'checklist', path: '/item-checklist' },
  { id: 'checklist-create', path: '/item-checklist/create', run: scan },
  { id: 'checklist-detail', path: '/item-checklist/chk-1' },
  { id: 'return', path: '/item-return' },
  { id: 'return-create', path: '/item-return/create', run: orderPick },
  { id: 'return-photo', path: '/item-return/create', fixed: true, run: async (page) => {
    await orderPick(page);
    await page.getByLabel('Add photos for Drum Set').locator('visible=true').setInputFiles(new URL('../../../src/assets/login_banner.png', import.meta.url).pathname);
    await page.getByRole('button', { name: 'Save photo for return' }).waitFor();
  } },
  { id: 'calendar', path: '/calendar' },
  { id: 'calendar-day', path: '/calendar', fixed: true, run: async (page) => { await page.getByText(/^Konser/).locator('visible=true').first().click(); await page.getByText('Lihat Detail Order').first().waitFor(); } },
  { id: 'note', path: '/note' },
  { id: 'note-create', path: '/note/create' },
  { id: 'mail', path: '/mail' },
  { id: 'mail-create', path: '/mail/create', run: async (page) => {
    const choose = async (name, label) => { await page.getByRole('combobox', { name }).click(); await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: label }).first().click(); };

    await choose(/From/, 'Sales');
    await choose(/Quotation Attachment/, 'QUO20260001');
    await page.getByPlaceholder('e.g. customer@example.com').fill('event@nusantara.example');
    await page.getByPlaceholder('e.g. Quotation follow up').fill('Penawaran Seminar Nasional');
  } },
  { id: 'report', wide: true, path: '/report' },
  { id: 'report-confirm', path: '/report', fixed: true, modes: ['desktop'], run: async (page) => { await page.getByRole('button', { name: 'Confirm order ORD20260001' }).click(); await page.getByText('Confirm Completion').waitFor(); } },
  { id: 'activity-log', path: '/activity-log' },
  { id: 'master-main', path: '/master-main' },
  ...MASTERS.flatMap((name) => [{ id: `master-${name}`, path: `/master-${name}` }, { id: `master-${name}-create`, path: `/master-${name}/create` }]),
  { id: 'master-customer-edit', path: '/master-customer', run: async (page, mode) => {
    await (mode === 'mobile' ? page.getByRole('button', { name: /PT Nusantara Kreatif/ }).locator('visible=true') : page.getByRole('row', { name: /PT Nusantara Kreatif/ }).getByRole('button')).first().click();
    await page.waitForURL(/edit/);
  } },
  { id: 'master-item-qr', path: '/master-item', modes: ['desktop'], fixed: true, run: async (page) => { await page.getByRole('button', { name: 'Download QR of Wireless Microphone' }).click(); await page.getByText('Download PDF').waitFor(); } },
  { id: 'master-item-multi', path: '/master-item', modes: ['desktop'], fixed: true, run: async (page) => { await page.getByRole('button', { name: 'Download Multiple' }).click(); await page.locator('tbody input[type=checkbox]').nth(0).check({ force: true }); await page.locator('tbody input[type=checkbox]').nth(1).check({ force: true }); } },
  { id: 'logout', path: '/profile', fixed: true, run: async (page) => { await page.getByRole('main').getByRole('button', { name: 'Log out' }).locator('visible=true').first().click(); await page.getByText('Are you sure you want to log out?').waitFor(); } },
  { id: 'permission', path: '/permission', run: async (page) => { await page.getByRole('combobox').first().click(); await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'rina.sales' }).click(); await page.waitForTimeout(600); } },
  { id: 'permission-assign', path: '/permission/assign/rina.sales' },
];
