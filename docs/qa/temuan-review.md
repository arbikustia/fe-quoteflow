# Temuan Review & Testing QuoteFlow

Terakhir diperbarui: 4 Desember 2026. Diuji lewat UI desktop dan mobile dengan Playwright ke `hostmail.bantuit.com`.
Data test memakai kode **`12041927`** (desktop) dan **`12042016`** (mobile) di namanya.

## Belum diperbaiki

### Backend

| ID | Prioritas | Modul | Temuan | Bukti |
|---|---|---|---|---|
| B1 | Kritis | Dashboard | Endpoint `/api/dashboard/*` mengembalikan data tanpa token login, termasuk pendapatan dan nama customer. | GET tanpa header `Authorization` → 200 |
| B2 | Tinggi | Payment / Invoice | Setelah DP dicatat, status invoice turun dari Approved (2) ke 1. Invoice hilang dari `GET /api/invoice`, jadi tidak bisa dilunasi sebelum di-approve ulang. | `INV20261204194125` |
| B3 | Sedang | Payment | Total pembayaran bisa melebihi tagihan: tagihan Rp 28.400, dibayar Rp 38.000. Data lama, penyebab belum ditelusuri. | `INV20261112210659` |
| B4 | Sedang | Dashboard | Kartu Overdue Returns menampilkan 1, tabel Upcoming Returns menampilkan 2 order "Overdue" (periode November). | `overview` vs `upcoming-returns` |
| B5 | Sedang | Dashboard | Order terlambat hilang dari tabel Upcoming Returns saat bulan berganti, karena difilter berdasarkan tanggal kembali. | Periode Desember |
| B6 | Rendah | Quotation | Pencarian hanya cocok dengan nomor dokumen, tidak dengan nama customer atau event. | `SearchTerm=Resepsi` → 0 data |
| B7 | Sedang | Item Return | Return baru langsung berstatus INACTIVE: frontend mengirim `status: 1`, backend menyimpan `0`. | Return 4 Des 2026 |
| B8 | Sedang | Item Return / Dashboard | Order yang semua itemnya sudah dikembalikan masih berstatus `partial` di Upcoming Returns. Kemungkinan karena frontend mengirim status item `0`; arti kodenya perlu dikonfirmasi. | `ORDER20261204195136` |
| B9 | Rendah | Item Checklist | Status tetap PENDING walau semua item sudah Move Out dan Move In. Request API tidak punya field status. | `CI20261204195013` |
| B10 | Kritis | User | `GET /api/users/paged` dan `GET /api/users/{id}` mengirim hash password. Endpoint `paged` **bisa dibuka tanpa login**. Aplikasi memanggil endpoint `paged` untuk cek izin setiap user yang login. | Field `password` di respons |
| B11 | Sedang | Customer, Role, User | `GET /api/customer/{id}` dan `GET /api/role/{id}` tidak ada (405). `GET /api/users/{id}` tidak mengirim role dan status. Frontend sementara mengambil datanya dari endpoint `paged`. | Swagger |
| B12 | Rendah | Role, User | `last_created` di endpoint `paged` lebih cepat 7 jam. | Dibuat 4 Des 19:28, tampil 5 Des 02:28 |
| B13 | Rendah | Item | URL gambar lama di database masih memakai `sonic.bantuit.my.id`, yang sertifikatnya tidak valid. Frontend sementara mengganti domainnya. | `GET /api/item/get-all-item` |

### Perlu keputusan

| ID | Prioritas | Modul | Temuan | Yang perlu diputuskan |
|---|---|---|---|---|
| F2 | Sedang | Global | Create Order dan Invoice blank saat request `activity-log` gagal, karena `ApiClient.ts` menunggu log. | Apakah halaman boleh tetap jalan saat log gagal? Konsekuensinya, aktivitas itu tidak tercatat di jejak audit. |
| F9 | Sedang | Item Checklist (mobile) | Tidak ada scan kamera. | Apakah boleh menambah library pembaca QR (misalnya `jsqr`)? Atau cukup scanner eksternal? |
| D1 | Sedang | Payment | Payment lama bertanggal 1-12 mungkin tersimpan dengan hari dan bulan tertukar. | Siapa yang mengecek dan mengoreksi datanya? |
| D2 | Rendah | Data test | Data berkode `12041927` dan `12042016` masih ada. Service Type `Operator Sound 12041927` muncul di form order. | Dihapus atau dibiarkan? |

### Di luar MVP

Service Type dan Payment Type disembunyikan di MVP, jadi tidak diperbaiki. Kalau Service Type ditampilkan lagi, daftarnya akan blank karena UI membaca `price` yang tidak ada di API.

## Sudah diperbaiki (belum di-commit)

| Modul | Temuan | File |
|---|---|---|
| Dashboard | Data lama dipakai ulang setelah transaksi berubah | `src/services/dashboard.service.ts` |
| Dashboard | Tab Mingguan berisi 13 titik dengan minggu pertama terpotong | `src/modules/dashboard/Dashboard.util.ts` |
| Dashboard | KPI menampilkan `Rp 0` atau angka lama saat API gagal | `src/modules/dashboard/Dashboard.helper.tsx` |
| Dashboard | Label grafik pendapatan salah sesaat ketika pindah tab | `src/modules/dashboard/Dashboard.util.ts` |
| Email Sender | Create/edit memakai path yang tidak ada (404). Create dan edit sudah diuji. | `src/constants/endpoint.constant.ts` |
| Project | Daftar selalu "unavailable" karena API tidak mengirim `created_by` | `src/modules/master-data/master-project/MasterProject.type.ts` |
| Dashboard | Satu endpoint gagal membuat semua kartu error. Sekarang hanya kartu terkait. | `src/modules/dashboard/Dashboard.hook.ts` |
| Create Order | Review PROJECT menghitung header paket sebagai item | `src/modules/order/create/OrderCreate.component.tsx` |
| Semua daftar | Tombol Next aktif saat daftar kosong | `src/components/Pagination/Pagination.component.tsx` |
| Item Return | Tidak ada field tanggal. Sekarang bisa dipilih dan dikoreksi. | `src/modules/item-return/create/ItemReturnCreate.component.tsx` |
| Project, Order | Gambar item lama gagal dimuat karena URL-nya memakai domain lama | `src/services/image.util.ts` |
| Voucher (mobile) | Kartu tidak menampilkan nama voucher | `src/modules/master-data/master-voucher/MasterVoucher.helper.tsx` |
| Item Return | Tanggal return tersimpan dengan hari dan bulan tertukar (4 Des menjadi 12 Apr) | `src/modules/item-return/create/ItemReturnCreate.util.ts` |
| Payment | Tanggal bayar tersimpan dengan hari dan bulan tertukar untuk tanggal 1-12. Data payment lama perlu dicek. | `src/modules/payment/create/PaymentCreate.util.ts` |
| Customer, Role | Halaman edit tidak bisa dibuka | `src/services/master-customer.service.ts`, `src/services/master-role.service.ts` |
| User | Role kosong dan user nonaktif tampil aktif di form edit | `src/services/master-user.service.ts` |
| Mail | Membuka atau refresh `/mail/create` terlempar ke `/mail` | `src/modules/mail/create/MailCreate.container.tsx`, `src/hooks/usePagePermission.ts` |

## Belum diuji

- Hapus data (master, dokumen, dan lainnya)
- Edit data di mobile, dan return dengan foto di mobile
- Login sebagai user non-superadmin
- Equipment Utilization di dashboard dengan data asli

## Test otomatis

Jalankan berurutan dengan `E2E_RUN_ID` yang sama. Semuanya membuat data asli.

1. `e2e/tests/master-data/create.spec.ts`
2. `e2e/tests/document/flow.desktop.spec.ts` (langkah DP gagal sampai B2 diperbaiki)
3. `e2e/tests/operation/rental.desktop.spec.ts`
4. `e2e/tests/operation/support.desktop.spec.ts`
5. `e2e/tests/master-data/edit.desktop.spec.ts` (terakhir, karena menonaktifkan beberapa data test)

Mobile (`--project=mobile`, dengan `E2E_RUN_ID` sendiri):

1. `e2e/tests/master-data/create.spec.ts`
2. `e2e/tests/mobile/flow.mobile.spec.ts`
3. `e2e/tests/mobile/mail.spec.ts` (mengirim satu email asli; perlu `E2E_MAIL_TO` dan `E2E_MAIL_SENDER`)
