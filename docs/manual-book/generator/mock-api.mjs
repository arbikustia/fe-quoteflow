// Demo backend for the manual screenshots. Nothing here reaches the real API.
// Public font files the app itself loads.
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const pad = (n) => String(n).padStart(2, '0');

/** Date relative to today, as the API formats it. */
const day = (offset, time = '08:00:00') => {
  const d = new Date();

  d.setDate(d.getDate() + offset);

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${time}`;
};
const meta = (i = 0) => ({ status: 1, created_at: day(-30 + i), updated_at: day(-20 + i), created_by: 'demo.admin', last_created: day(-30 + i) });

const photo = (label, color) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${color}"/><text x="150" y="160" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff" text-anchor="middle">${label}</text></svg>`)}`;

const customers = [
  ['cust-1', 'PT Nusantara Kreatif', 'event@nusantara.example', 'Jl. Merdeka No. 10, Jakarta Pusat', '081200000001'],
  ['cust-2', 'Budi Santoso', 'budi@contoh.example', 'Jl. Melati No. 5, Bandung', '081200000002'],
  ['cust-3', 'Sari Wedding Organizer', 'halo@sariwo.example', 'Jl. Kenanga No. 21, Bogor', '081200000003'],
  ['cust-4', 'Universitas Contoh', 'humas@kampus.example', 'Jl. Pendidikan No. 1, Depok', '081200000004'],
  ['cust-5', 'Komunitas Musik Senja', 'senja@musik.example', 'Jl. Pantai No. 8, Tangerang', '081200000005'],
].map(([id, name, email, address, phone_number], i) => ({ id, name, email, address, phone_number, ...meta(i) }));
const categories = ['Sound System', 'Lighting', 'Multimedia', 'Alat Musik'].map((category_name, i) => ({ id: `cat-${i + 1}`, category_name, ...meta(i) }));
const items = [
  ['Wireless Microphone', 0, 150000, 20, 'MIC', '#2563eb'],
  ['Speaker Aktif 15 Inch', 0, 350000, 12, 'SPEAKER', '#0f766e'],
  ['Mixer Digital 16 Channel', 0, 750000, 4, 'MIXER', '#7c3aed'],
  ['Moving Head Beam', 1, 400000, 16, 'LIGHT', '#c2410c'],
  ['LED Screen P3 (per m2)', 2, 500000, 40, 'LED', '#be123c'],
  ['Drum Set', 3, 900000, 3, 'DRUM', '#475569'],
].map(([name, c, price, stock, label, color], i) => ({
  id: `ITEM-000${i + 1}`, name, category_id: categories[c].id, category_name: categories[c].category_name, price, stock, image: photo(label, color), duration: 1, remark: 'Kondisi baik', ...meta(i),
}));
const projectItem = (i, qty) => ({ id: `pi-${i}-${qty}`, item_id: items[i].id, item_name: items[i].name, category_name: items[i].category_name, qty, price: items[i].price, status: 1, remark: '' });
const projects = [
  { id: 'proj-1', name: 'Paket Seminar', remark: 'Untuk 100-200 peserta', price: 2500000, items: [projectItem(0, 4), projectItem(1, 2), projectItem(2, 1)], ...meta(1) },
  { id: 'proj-2', name: 'Paket Wedding', remark: 'Sound, lighting dan LED', price: 8500000, items: [projectItem(0, 4), projectItem(1, 4), projectItem(3, 8), projectItem(4, 12)], ...meta(2) },
];
const pics = ['Andi Wijaya', 'Rina Lestari', 'Dimas Pratama'].map((name, i) => ({ id: `pic-${i + 1}`, name, ...meta(i) }));
const paymentMethods = [['Transfer Bank', 'Transfer ke rekening perusahaan'], ['Tunai', 'Pembayaran langsung di kantor'], ['QRIS', 'Scan kode QR']].map(([name, description], i) => ({ id: `pm-${i + 1}`, name, description, ...meta(i) }));
const vouchers = [['Promo Akhir Tahun', 'SLAKHIR1', 10], ['Pelanggan Setia', 'SLSETIA5', 5]].map(([name, code, discount_percent], i) => ({ id: `vou-${i + 1}`, name, code, discount_percent, ...meta(i) }));
const roles = ['superadmin', 'admin', 'sales', 'gudang'].map((role, i) => ({ id: `role-${i + 1}`, role, ...meta(i) }));
const users = [['demo.admin', 'superadmin'], ['rina.sales', 'sales'], ['dimas.gudang', 'gudang']].map(([username, role], i) => ({ id: `user-${i + 1}`, username, email: `${username}@contoh.example`, role: [role], ...meta(i) }));
const serviceTypes = ['REGULER', 'PROJECT'].map((name, i) => ({ id: `st-${i + 1}`, name, price: 0, is_active: true, ...meta(i) }));
const orderTypes = [['Rental Harian', false], ['Rental dengan Serah Terima', true]].map(([name, is_handover], i) => ({ id: `ot-${i + 1}`, name, is_handover, ...meta(i) }));
const senders = [{ id: 'es-1', name: 'Sales Sonicline', email: 'sales@contoh.example', smtp_host: 'smtp.contoh.example', smtp_port: 587, smtp_username: 'sales@contoh.example', enable_ssl: true, is_default: true, ...meta(0) }];

const line = (i, qty) => ({ item_id: items[i].id, project_id: null, item_name: items[i].name, category_name: items[i].category_name, qty, price: items[i].price, subtotal: items[i].price * qty, remark: '' });
const transactions = [
  // event, customer, start offset, rental days, lines
  ['Seminar Nasional', 0, 3, 2, [line(0, 4), line(1, 2)]],
  ['Resepsi Pernikahan', 2, 6, 1, [line(1, 4), line(3, 8)]],
  ['Konser Senja', 4, -1, 3, [line(2, 1), line(5, 1), line(1, 4)]],
  ['Wisuda Kampus', 3, -9, 2, [line(0, 6), line(4, 12)]],
  ['Pesta Ulang Tahun', 1, 11, 1, [line(1, 2), line(0, 2)]],
  ['Gathering Perusahaan', 0, 13, 2, [line(0, 2), line(4, 8)]],
].map(([event_name, c, start, days, lines], i) => {
  const customer = customers[c];
  const subtotal = lines.reduce((sum, l) => sum + l.subtotal, 0) * days;

  return {
    id: `trx-${i + 1}`, customer_id: customer.id, pic_id: pics[i % 3].id, voucher_id: null, service_type_id: 'st-1', service_type_name: 'REGULER', order_type_id: 'ot-1', order_type_name: 'Rental Harian',
    customer_name: customer.name, customer_phone: customer.phone_number, address: customer.address, event_name, start_at: day(start), end_at: day(start + days - 1, '22:00:00'),
    subtotal, service_fee: 100000, discount: 0, grand_total: subtotal + 100000, remarks: 'Pemasangan dilakukan H-1 acara.',
    rental_transaction_items: lines, rental_transaction_project: [], rental_handovers: [], customer, pic: pics[i % 3], voucher: null, ...meta(i),
  };
});
const quotations = transactions.map((transaction, i) => ({
  ...meta(i), id: `quo-${i + 1}`, transaction_id: transaction.id, quotation_no: `QUO2026000${i + 1}`, quotation_date: day(-12 + i), expired_at: day(2 + i), notes: '', status: i === 0 || i === 4 ? 1 : 2, transaction,
}));
const PAID = [0, 0.5, 1, 0];
const invoices = [1, 2, 3, 5].map((index) => quotations[index]).map((quotation, i) => {
  const total = quotation.transaction.grand_total;
  const paid = total * PAID[i];

  return {
    ...meta(i), id: `inv-${i + 1}`, transaction_id: quotation.transaction_id, invoice_no: `INV2026000${i + 1}`, invoice_date: day(-8 + i), due_date: day(6 + i), notes: '', status: i === 0 ? 1 : 2, quotation, payments: [],
    customer: quotation.transaction.customer, grand_total: total, total_paid: paid, remaining_amount: total - paid, payment_status: i === 2 ? 'Lunas' : 'Belum Lunas',
  };
});
const payments = invoices.filter((invoice) => invoice.total_paid > 0).map((invoice) => ({
  invoice_id: invoice.id, invoice_no: invoice.invoice_no, customer_name: invoice.customer.name, grand_total: invoice.grand_total, total_paid: invoice.total_paid, remaining_amount: invoice.remaining_amount, status: invoice.payment_status,
  payments: [{ id: `pay-${invoice.id}`, payment_method_id: 'pm-1', payment_method_name: 'Transfer Bank', amount: invoice.total_paid, paid_at: day(-4), notes: 'Pembayaran diterima' }],
}));
// Only approved invoices become rental orders.
const rentalOrders = invoices.slice(1).map((invoice, i) => ({
  ...meta(i), created_at: day(-1 - i * 2), status: i === 1 ? 2 : 1, id: `ord-${i + 1}`, transaction_id: invoice.transaction_id, invoice_id: invoice.id, quotation_id: invoice.quotation.id, order_no: `ORD2026000${i + 1}`, order_date: day(-7 + i), notes: '', invoice,
}));
const orderLines = (order) => order.invoice.quotation.transaction.rental_transaction_items;
const checklists = rentalOrders.slice(0, 2).map((order, i) => ({
  ...meta(i), id: `chk-${i + 1}`, order_id: order.id, checklist_no: `CHK2026000${i + 1}`, checklist_date: day(-2 - i * 7), status: i + 1,
  items: orderLines(order).map((l, j) => ({ ...meta(j), id: `chk-${i}-${j}`, checklist_id: `chk-${i + 1}`, item_id: l.item_id, item_name: l.item_name, category_name: l.category_name, description: l.item_name, section: null, qty: l.qty, move_out: true, move_in: i === 1, sign: 'dimas.gudang', remark: '' })),
}));
const returns = [{
  ...meta(1), id: 'ret-1', order_id: 'ord-2', return_date: day(-6), notes: 'Semua barang kembali lengkap',
  items: orderLines(rentalOrders[1]).map((l, j) => ({ ...meta(j), id: `ret-1-${j}`, return_id: 'ret-1', item_id: l.item_id, item_name: l.item_name, category_name: l.category_name, customer_name: 'Universitas Contoh', qty: l.qty, condition: 'Good', notes: 'Kondisi baik', file_url: '', file_name: '', images: [] })),
}];
const notes = ['<p><strong>Persiapan Seminar Nasional</strong></p><p>Cek baterai microphone dan siapkan cadangan.</p>', '<p><strong>Jadwal servis</strong></p><p>Mixer digital dicek setiap awal bulan.</p>'].map((content, i) => ({ id: `note-${i + 1}`, content, ...meta(i) }));
const mails = [['Quotation QUO20260002', 'halo@sariwo.example'], ['Invoice INV20260002', 'senja@musik.example']].map(([subject, recipient_email], i) => ({ id: `mail-${i + 1}`, sender_id: 'es-1', sender_email: senders[0].email, recipient_email, subject, body: '<p>Terlampir dokumen Anda.</p>', is_html: true, ...meta(i), sent_at: day(-3 + i), created_at: day(-3 + i).replace('T', ' ') }));
const logs = [['create', 'order', 'melakukan create data order name: Seminar Nasional'], ['edit', 'item', 'melakukan edit data item name: Drum Set'], ['view', 'customer', 'melihat page customer'], ['view', 'Login', 'User logged in.']]
  .map(([action, page, description], i) => ({ id: `log-${i}`, user_name: users[i % 3].username, action, page, description, ...meta(i), created_at: day(-i) }));
const permission = (username) => ({ username, menus: [
  { menu: 'Dashboard', pages: [{ page: 'Dashboard', url: '/home', permission: ['view'] }] },
  { menu: 'Order', pages: [{ page: 'Create Order', url: '/order/create', permission: ['view', 'create', 'edit'] }] },
  { menu: 'Document', pages: [{ page: 'Quotation', url: '/document/quotation', permission: ['view', 'create', 'edit'] }, { page: 'Invoice', url: '/document/invoice', permission: ['view'] }, { page: 'Payment', url: '/document/payment', permission: ['view', 'create'] }] },
  { menu: 'Master Data', pages: [{ page: 'Customer', url: '/master-customer', permission: ['view', 'create'] }, { page: 'Item', url: '/master-item', permission: ['view'] }] },
] });

const COLLECTIONS = {
  customer: customers, category: categories, item: items, project: projects, pic: pics, 'payment-method': paymentMethods, voucher: vouchers, role: roles, users, 'service-type': serviceTypes, 'order-type': orderTypes, 'email-sender': senders,
  quotation: quotations, invoice: invoices, payment: payments, 'rental-transaction': transactions, 'rental-order': rentalOrders, 'rental-checklist': checklists, 'rental-return': returns, notes, 'email-history': mails, 'activity-log': logs,
};
const TREND = [12, 18, 15, 22, 19, 26, 31];

/** Dashboard numbers. */
const dashboard = (name, params) => {
  const now = new Date();

  switch (name) {
    case 'overview': return { total_revenue: { value: 84500000, change_percent: 12.5, trend: TREND }, total_orders: { value: 31, change_percent: 8.2, trend: TREND }, active_rentals: 6, overdue_returns: 1 };
    case 'revenue-trend': return { period: params.get('period') ?? 'monthly', points: TREND.map((v, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 6 + i, 1); return { period_start: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01 00:00:00`, revenue: v * 2700000 }; }) };
    case 'rental-status': return { total: 31, slices: [{ key: 'completed', count: 22, percentage: 71 }, { key: 'ongoing', count: 7, percentage: 22.6 }, { key: 'cancelled', count: 2, percentage: 6.4 }] };
    case 'orders-per-month': return { months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, orders: i <= now.getMonth() ? 14 + ((i * 7) % 18) : 0 })) };
    case 'top-equipment': return items.slice(0, 5).map((item, i) => ({ name: item.name, total_rented: 48 - i * 8 }));
    case 'upcoming-returns': return rentalOrders.map((o, i) => { const t = o.invoice.quotation.transaction; return { order_id: o.id, order_no: o.order_no, customer_name: t.customer_name, event_name: t.event_name, start_at: t.start_at, return_date: t.end_at, is_returned: i === 1, is_overdue: false }; });
    case 'rental-orders': return { date_from: params.get('dateFrom'), date_to: params.get('dateTo'), total_orders: 4, total_amount: 12000000 };
    case 'calendar': return rentalOrders.map((o) => { const t = o.invoice.quotation.transaction; return { id: o.id, transaction_id: t.id, order_no: o.order_no, title: t.event_name, customer_name: t.customer_name, event_name: t.event_name, address: t.address, start: t.start_at, end: t.end_at, total_amount: t.grand_total, status: 1 }; });
    default: return undefined;
  }
};

/** Unsigned token: the UI only reads the role claim to choose its menus. */
export const demoToken = () => {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64');

  return `${encode({ alg: 'none' })}.${encode({ role: 'superadmin' })}.demo`;
};

const resolve = (method, url) => {
  const [, , resource, second, third] = url.pathname.split('/');

  if (resource === 'authentication') return { access_token: demoToken(), refresh_token: 'demo' };
  if (method !== 'GET') return {};
  if (resource === 'dashboard') return dashboard(second, url.searchParams);
  if (resource === 'users' && second === 'hak-akses') return permission(decodeURIComponent(third ?? ''));

  const rows = COLLECTIONS[resource];

  if (!rows || !second || second === 'paged' || second.startsWith('get-all')) return rows;
  if (second === 'by-code') return rows.find((row) => row.code === third) ?? null;

  return rows.find((row) => (row.id ?? row.invoice_id) === second) ?? null;
};

/** Answer every API call locally and block any other outside request. */
export const mockApi = async (context, onUnknown) => {
  await context.route((url) => !['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http'), async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (STATIC_HOSTS.includes(url.hostname) && request.method() === 'GET') return route.continue();
    if (url.hostname === 'api.bigdatacloud.net') return route.fulfill({ headers: CORS, json: { locality: 'Jakarta', countryName: 'Indonesia' } });
    if (url.hostname !== 'hostmail.bantuit.com') { onUnknown(`blocked ${url.hostname}`); return route.abort(); }

    const data = resolve(request.method(), url);

    if (data === undefined) onUnknown(`${request.method()} ${url.pathname}`);

    const total = Array.isArray(data) ? data.length : 0;

    return route.fulfill({ headers: CORS, json: { status: true, data: data ?? [], messages: [], page_number: 1, page_size: 10, total_pages: 1, total_count: total, has_previous: false, has_next: false } });
  });
};
