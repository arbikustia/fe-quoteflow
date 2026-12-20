// Text of the manual. `shots` are screenshot ids; **bold** marks a label on the screen.
const master = (id, name, purpose, fields, extra = {}) => ({
  id: `master-${id}`, title: name, intro: purpose,
  steps: [`Buka **Master Data** > **${name}**.`, `Klik **Create ${name}** (mobile: **Create New**).`, `Isi formulir, lalu klik **Create ${name}**.`],
  fields, shots: [[`master-${id}`, `Daftar ${name}`], [`master-${id}-create`, `Formulir ${name} baru`]], ...extra,
});

export const CHAPTERS = [
  { id: 'mulai', title: 'Memulai', sections: [
    { id: 'tentang', title: 'Tentang QuoteFlow', intro: 'QuoteFlow adalah aplikasi internal Sonicline Multimedia untuk mengelola penyewaan alat: order, quotation, invoice, pembayaran, pengeluaran barang, dan pengembalian barang.',
      flow: ['Create Order', 'Quotation disetujui', 'Invoice disetujui', 'Payment', 'Checklist Move Out', 'Checklist Move In', 'Item Return', 'Order selesai'],
      table: { head: ['Tahap', 'Menu', 'Hasil'], rows: [
        ['1. Buat order', 'Create Order', 'Quotation dibuat otomatis'],
        ['2. Setujui quotation', 'Document > Quotation', 'Invoice dibuat otomatis'],
        ['3. Setujui invoice', 'Document > Invoice', 'Invoice dapat dibayar'],
        ['4. Catat pembayaran', 'Document > Payment', 'Status Belum Lunas atau Lunas'],
        ['5. Keluarkan dan terima barang', 'Item Checklist', 'Barang tercatat Move Out dan Move In'],
        ['6. Catat pengembalian', 'Item Return', 'Kondisi dan foto barang tersimpan'],
        ['7. Tutup order', 'Report > Order', 'Status order menjadi Done'],
      ] },
      notes: ['Semua data pada gambar di buku ini adalah data contoh.', 'Menu yang tampil bergantung pada hak akses akun Anda.'] },
    { id: 'login', title: 'Masuk ke aplikasi', intro: 'Gunakan akun yang diberikan oleh administrator.', steps: ['Buka alamat QuoteFlow di browser.', 'Isi **Username** dan **Password**. Klik ikon mata untuk melihat password.', 'Klik **Masuk**. Dashboard akan terbuka.'],
      notes: ['Jika muncul "Username atau password salah.", periksa huruf besar dan kecil lalu coba lagi.'], shots: [['login', 'Halaman login'], ['login-error', 'Pesan saat username atau password salah']] },
    { id: 'navigasi', title: 'Dashboard dan navigasi', intro: 'Dashboard adalah halaman pertama setelah login. Tampilan desktop dan mobile berbeda.', steps: [
      '**Desktop:** pilih menu di sisi kiri. Klik ikon di kiri atas untuk menciutkan menu.', '**Desktop:** pilih rentang tanggal untuk mengubah periode ringkasan dan grafik.', '**Mobile:** ketuk ikon menu di Home. Gunakan bilah bawah untuk **Home**, **Calendar**, **Note**, dan **Profile**.'],
      table: { head: ['Bagian dashboard desktop', 'Isi'], rows: [['Total Revenue / Total Orders', 'Pendapatan dan jumlah order pada periode terpilih'], ['Active Rentals / Overdue Returns', 'Sewa yang berjalan dan pengembalian yang terlambat'], ['Revenue Overview', 'Grafik pendapatan harian, mingguan, bulanan, atau tahunan'], ['Top Rented Equipment / Equipment Utilization', 'Alat terlaris dan tingkat pemakaian alat'], ['Upcoming Returns', 'Jadwal pengembalian barang']] },
      shots: [['dashboard', 'Dashboard']] },
    { id: 'daftar', title: 'Fitur umum halaman daftar', intro: 'Hampir semua halaman daftar memakai cara kerja yang sama.', table: { head: ['Kebutuhan', 'Desktop', 'Mobile'], rows: [
      ['Mencari data', 'Ketik pada kolom Search di atas tabel', 'Ketik pada kolom Search di atas kartu'], ['Menambah data', 'Klik tombol Create di kanan atas', 'Ketuk Create New'], ['Mengubah data', 'Klik ikon pensil pada kolom Action', 'Ketuk kartu data'], ['Pindah halaman', 'Previous, nomor halaman, atau Next', 'Tombol panah di bawah daftar'], ['Jumlah baris', 'Pilihan Show di bawah tabel', 'Pilihan Show di bawah daftar']] },
      notes: ['Tanda * berarti kolom wajib diisi.', 'Geser tabel ke samping jika ada kolom yang belum terlihat.'] },
    { id: 'profil', title: 'Profile dan keluar', intro: 'Atur tampilan, pasang aplikasi di perangkat, dan keluar dari akun.', steps: ['Buka **Profile**. Di desktop, klik nama Anda di kiri bawah.', 'Klik **Theme mode** untuk berganti tampilan terang atau gelap.', 'Klik **Install application** untuk memasang QuoteFlow di perangkat.', 'Klik **Log out**, lalu konfirmasi **Log out**.'],
      shots: [['profile', 'Halaman Profile'], ['logout', 'Konfirmasi keluar']] },
  ] },
  { id: 'order', title: 'Order', sections: [
    { id: 'order-info', title: 'Membuat order: Order Information', intro: 'Order dibuat dalam tiga langkah: informasi, barang, dan pemeriksaan akhir.', steps: ['Buka **Create Order**.', 'Pilih **Customer**. Nama, telepon, dan alamat terisi otomatis.', 'Pilih **PIC**, **Start Date**, **End Date**, **Service Type**, dan **Order Type**.', 'Isi **Event Name**. Isi **Service Fee** dan **Voucher** jika ada.', 'Klik **Next**.'],
      notes: ['**REGULER** untuk sewa per barang. **PROJECT** untuk sewa paket.'], shots: [['order-1', 'Langkah 1: Order Information'], ['order-error', 'Kolom wajib yang kosong ditandai merah']] },
    { id: 'order-handover', title: 'Order dengan serah terima identitas', intro: 'Order Type tertentu mewajibkan data identitas penyewa.', steps: ['Pilih **Order Type** yang memerlukan serah terima.', 'Pilih **Identity Type**, misalnya KTP atau SIM.', 'Isi **ID Owner Name**, yaitu nama pemilik identitas.'], notes: ['Aturan ini diatur di Master Order Type melalui **Require Handover**.'], shots: [['order-handover', 'Kolom identitas muncul otomatis']] },
    { id: 'order-items', title: 'Memilih barang atau paket', intro: 'Pilihan yang tampil mengikuti Service Type.', steps: ['**REGULER:** klik barang, lalu atur **Qty**. Jumlah tidak dapat melebihi stok.', '**PROJECT:** klik paket yang disewa. Isi paket terlihat pada kartu.', 'Isi **Remark** jika perlu, lalu klik **Next**.'], shots: [['order-2', 'REGULER: memilih barang'], ['order-project', 'PROJECT: memilih paket']] },
    { id: 'order-review', title: 'Memeriksa dan menyimpan order', intro: 'Periksa semua data sebelum menyimpan.', steps: ['Periksa customer, jadwal, barang, dan biaya.', 'Isi **Remarks** jika perlu. Klik **Back** untuk memperbaiki data.', 'Klik **Create Order**. Quotation baru muncul di daftar Quotation.'],
      notes: ['Subtotal = harga per hari x jumlah hari. Tanggal mulai dan selesai ikut dihitung.', 'Grand Total = Subtotal + Service Fee - diskon voucher.'], shots: [['order-3', 'Langkah 3: Review']] },
  ] },
  { id: 'dokumen', title: 'Document', sections: [
    { id: 'quotation', title: 'Quotation', intro: 'Quotation adalah penawaran harga yang dibuat otomatis dari order.', steps: ['Buka **Document** > **Quotation**.', 'Desktop: gunakan ikon pada kolom **Action** untuk mengunduh, melihat, atau mengubah. Mobile: ketuk kartu quotation.', 'Di halaman detail, periksa data lalu klik **Download PDF** untuk menyimpan dokumen.'],
      notes: ['Di mobile, **Edit**, **Approve**, dan **Download PDF** ada di tombol titik tiga.', 'Quotation yang sudah Approved tidak dapat diubah lagi.'], shots: [['document', 'Menu Document'], ['quotation', 'Daftar Quotation'], ['quotation-detail', 'Detail Quotation']] },
    { id: 'quotation-approve', title: 'Menyetujui quotation', intro: 'Setujui quotation setelah customer menerima penawaran.', steps: ['Buka detail quotation.', 'Klik **Approve**.', 'Klik **Approve** lagi pada kotak konfirmasi. Invoice dibuat otomatis dan daftar Invoice terbuka.'], shots: [['quotation-approve', 'Konfirmasi persetujuan quotation']] },
    { id: 'invoice', title: 'Invoice', intro: 'Invoice adalah tagihan yang dibuat dari quotation yang disetujui.', steps: ['Buka **Document** > **Invoice** dan pilih invoice.', 'Periksa data. Klik **Edit** jika ada yang perlu diperbaiki.', 'Klik **Approve**, lalu konfirmasi.', 'Klik **Download PDF** untuk menyimpan atau mengirim tagihan.'],
      notes: ['Hanya invoice berstatus Approved yang dapat dibayar.'], shots: [['invoice', 'Daftar Invoice'], ['invoice-detail', 'Detail Invoice'], ['invoice-approve', 'Konfirmasi persetujuan invoice']] },
    { id: 'payment', title: 'Payment', intro: 'Catat setiap pembayaran customer, baik bertahap maupun lunas.', steps: ['Buka **Document** > **Payment**, lalu klik **Create Payment** (mobile: **Create New**).', 'Pilih **Invoice** dan **Payment Method**.', 'Pilih **Payment Status**: DP, Partial, atau Pelunasan.', 'Isi **Amount** dan **Paid At**, lalu klik **Create Payment**.'],
      notes: ['Amount tidak boleh melebihi sisa tagihan.', 'Buka detail payment untuk melihat total dibayar, sisa, dan riwayat.'], shots: [['payment', 'Daftar Payment'], ['payment-create', 'Formulir pembayaran'], ['payment-detail', 'Detail dan riwayat pembayaran']] },
  ] },
  { id: 'operasional', title: 'Operasional Barang', sections: [
    { id: 'checklist', title: 'Item Checklist', intro: 'Catat barang yang keluar (Move Out) dan masuk kembali (Move In) dengan memindai QR barang.', steps: ['Buka **Item Checklist**, lalu klik **Create Item Checklist** (mobile: **Create New**).', 'Pilih **Rental Order**.', 'Pilih **Focus At**: **Move Out** saat barang keluar, **Move In** saat barang kembali.', 'Pindai QR barang dengan alat scanner. Barang tercentang otomatis.', 'Klik **Save Checklist**.'],
      notes: ['Centang hanya bisa diisi lewat scanner, bukan diklik.', 'Di HP, gunakan scanner eksternal (misalnya Bluetooth). Kamera HP tidak dipakai untuk memindai.', 'Jika scanner tidak merespons, klik area kosong di luar kolom isian lalu pindai lagi.', 'Untuk Move In, buka lagi checklist yang sama lewat **Edit**.'],
      shots: [['checklist', 'Daftar Item Checklist'], ['checklist-create', 'Memindai barang'], ['checklist-detail', 'Detail Item Checklist']] },
    { id: 'return', title: 'Item Return', intro: 'Catat pengembalian beserta foto dan catatan kondisi barang.', steps: ['Buka **Item Return**, lalu klik **Create Item Return** (mobile: **Create New**).', 'Pilih **Rental Order** dan **Return Date**.', 'Klik **Add photos** pada barang, periksa foto, lalu klik **Save photo for return**.', 'Isi **Remark** jika ada catatan, lalu klik **Save Return**.'],
      notes: ['Foto otomatis diberi waktu dan lokasi. Izinkan akses lokasi di browser.', 'Foto dan remark bersifat opsional.'], shots: [['return', 'Daftar Item Return'], ['return-create', 'Formulir pengembalian'], ['return-photo', 'Pratinjau foto barang']] },
    { id: 'calendar', title: 'Calendar', intro: 'Lihat jadwal sewa dalam satu bulan.', steps: ['Buka **Calendar**. Gunakan panah untuk pindah bulan atau **Today** untuk kembali ke hari ini.', 'Klik acara untuk melihat ringkasannya.', 'Klik **Lihat Detail Order** untuk membuka order.'], shots: [['calendar', 'Calendar'], ['calendar-day', 'Ringkasan kegiatan'], ['order-detail', 'Detail order']] },
  ] },
  { id: 'pendukung', title: 'Fitur Pendukung', sections: [
    { id: 'mail', title: 'Mail', intro: 'Kirim quotation atau invoice ke customer melalui email.', steps: ['Buka **Mail**, lalu klik **Compose Mail** (mobile: **Compose**).', 'Pilih pengirim pada **From** dan jenis dokumen pada **Template**.', 'Isi **To** dan **Subject**.', 'Pilih dokumen pada **Attachment**. File PDF dilampirkan otomatis.', 'Tulis **Body**, periksa pratinjau, lalu klik **Send Mail**.'], notes: ['Pengirim diatur di Master Email Sender.'], shots: [['mail', 'Riwayat email'], ['mail-create', 'Menulis email']] },
    { id: 'note', title: 'Note', intro: 'Simpan catatan singkat untuk kebutuhan operasional.', steps: ['Buka **Note**, lalu klik **New note**.', 'Tulis catatan dan klik **Create Note**.', 'Gunakan tombol titik tiga pada catatan untuk **Edit** atau **Delete**.'], notes: ['Catatan yang dihapus tidak dapat dikembalikan.'], shots: [['note', 'Daftar Note'], ['note-create', 'Membuat Note']] },
    { id: 'report', title: 'Report', intro: 'Pantau seluruh rental order dan tutup order yang sudah selesai.', steps: ['Buka **Report** > **Order** (mobile: **Report**).', 'Klik **Export** untuk mengunduh laporan Excel.', 'Klik **Confirm** pada order yang selesai, lalu konfirmasi. Status menjadi **Done**.'], notes: ['**Export** dan **Confirm** hanya tersedia di desktop.'], shots: [['report', 'Order Report'], ['report-confirm', 'Konfirmasi order selesai (desktop)']] },
    { id: 'activity-log', title: 'Activity Log', intro: 'Lihat siapa yang membuka, menambah, atau mengubah data, beserta waktunya.', steps: ['Buka **Activity Log**.', 'Gunakan **Search activity log** untuk mencari aktivitas.'], shots: [['activity-log', 'Activity Log']] },
  ] },
  { id: 'master', title: 'Master Data', sections: [
    { id: 'master-umum', title: 'Mengelola master data', intro: 'Master data adalah pilihan yang dipakai di order, dokumen, dan email. Siapkan data ini sebelum membuat order.', steps: ['Buka **Master Data** dan pilih jenis data.', 'Untuk mengubah data, klik ikon pensil (mobile: ketuk kartu).', 'Ubah isinya lalu klik **Update**. Matikan **Status** untuk menonaktifkan data.'], shots: [['master-main', 'Menu Master Data'], ['master-customer-edit', 'Mengubah data dan status']] },
    master('customer', 'Customer', 'Data penyewa yang dipilih saat membuat order.', [['Customer Name', 'Nama orang atau perusahaan'], ['Email', 'Alamat email yang valid'], ['Phone Number', '6-15 digit, hanya angka'], ['Address', 'Alamat lengkap']]),
    master('category', 'Category', 'Kelompok barang, misalnya Sound System atau Lighting.', [['Category Name', 'Nama kategori']]),
    master('item', 'Item', 'Barang yang disewakan beserta harga, stok, dan label QR.', [['Item Name / Category', 'Nama dan kategori barang'], ['Price', 'Harga sewa'], ['Stock', 'Jumlah unit tersedia'], ['Duration (Days)', 'Durasi sewa dalam hari'], ['Upload Image / Remarks', 'Opsional']]),
    { id: 'item-qr', title: 'Mengunduh label QR barang', intro: 'Tempel label QR pada barang agar dapat dipindai di Item Checklist. Fitur ini hanya tersedia di desktop.', steps: ['Buka **Master Data** > **Item**.', '**Satu barang:** klik ikon unduh, lalu pilih **Download Image** atau **Download PDF**.', '**Banyak barang:** klik **Download Multiple**, centang barang, lalu klik **Download Multiple** lagi.'], shots: [['master-item-qr', 'Mengunduh satu label QR'], ['master-item-multi', 'Memilih beberapa barang']] },
    master('project', 'Project', 'Paket berisi beberapa barang untuk order PROJECT.', [['Items', 'Pilih barang dan jumlahnya'], ['Information', 'Nama, harga, dan catatan paket'], ['Preview', 'Periksa paket sebelum disimpan']], { steps: ['Buka **Master Data** > **Project**.', 'Klik **Create Project** (mobile: **Create New**).', 'Lengkapi tab **Items**, **Information**, dan **Preview** dengan tombol **Next**, lalu simpan.'] }),
    master('payment-method', 'Payment Method', 'Cara pembayaran yang dipilih saat mencatat payment.', [['Payment Method Name', 'Misalnya Transfer Bank'], ['Description', 'Keterangan metode']]),
    master('voucher', 'Voucher', 'Potongan harga untuk order.', [['Voucher Name', 'Nama promo'], ['Code Option', 'Generate Code (otomatis) atau Type Code (7-8 huruf/angka)'], ['Discount (%)', '0 sampai 100']], { notes: ['Di desktop, klik ikon unduh pada daftar untuk menyimpan voucher.'] }),
    master('role', 'Role', 'Peran pengguna, misalnya admin atau sales.', [['Role Name', 'Nama peran']]),
    master('user', 'User', 'Akun yang dapat masuk ke QuoteFlow.', [['Username / Email', 'Identitas akun'], ['Password', 'Minimal 11 karakter. Gunakan huruf besar, huruf kecil, angka, dan simbol'], ['Role', 'Peran pengguna']], { notes: ['Setelah membuat user, atur hak aksesnya di menu Permission.'] }),
    master('pic', 'PIC', 'Penanggung jawab order.', [['PIC Name', 'Nama penanggung jawab']]),
    master('order-type', 'Order Type', 'Jenis order dan aturan serah terima identitas.', [['Order Type Name', 'Nama jenis order'], ['Require Handover', 'Aktifkan jika identitas penyewa wajib dicatat']]),
    master('email-sender', 'Email Sender', 'Alamat email pengirim untuk menu Mail.', [['Name / Email', 'Identitas pengirim'], ['SMTP Host / Port', 'Server email, misalnya port 587'], ['SMTP Username / Password', 'Akun server email'], ['Enable SSL', 'Koneksi terenkripsi'], ['Default sender', 'Jadikan pengirim utama']]),
  ] },
  { id: 'akses', title: 'Hak Akses', sections: [
    { id: 'permission', title: 'Permission', intro: 'Atur halaman dan tindakan yang boleh dipakai setiap pengguna.', steps: ['Buka **Permission** (mobile: **Profile** > **Permission**).', 'Pilih **User**, lalu klik **Assign Permission**.', 'Centang hak akses tiap halaman, lalu klik **Save Permission**.'],
      notes: ['**view**: membuka halaman. **create**: menambah data. **edit**: mengubah data.'], shots: [['permission', 'Melihat hak akses pengguna'], ['permission-assign', 'Mengatur hak akses']] },
  ] },
  { id: 'bantuan', title: 'Bantuan', sections: [
    { id: 'masalah', title: 'Mengatasi masalah', intro: 'Coba langkah berikut sebelum menghubungi administrator.', table: { head: ['Masalah', 'Yang perlu dilakukan'], rows: [
      ['Tidak bisa login', 'Periksa username dan password. Jika tetap gagal, minta administrator memeriksa akun Anda.'],
      ['Menu atau tombol tidak tampil', 'Minta administrator memeriksa hak akses Anda di Permission.'],
      ['Data tidak muncul atau gagal dimuat', 'Periksa internet, muat ulang halaman, lalu login kembali.'],
      ['Tidak bisa lanjut saat membuat order', 'Lengkapi kolom yang ditandai merah dan pilih minimal satu barang.'],
      ['Invoice tidak ada di formulir Payment', 'Pastikan invoice berstatus Approved.'],
      ['Amount ditolak', 'Masukkan nilai yang tidak melebihi sisa tagihan.'],
      ['Scan menampilkan "not found"', 'Pastikan barang termasuk dalam rental order yang dipilih.'],
      ['Foto pengembalian gagal', 'Izinkan akses lokasi di browser, lalu pilih foto lagi.']] } },
    { id: 'status', title: 'Arti status', intro: 'Status yang sering muncul di QuoteFlow.', table: { head: ['Status', 'Arti'], rows: [
      ['Quotation Created / Invoice Created', 'Dokumen sudah dibuat dan menunggu persetujuan'], ['Approved', 'Dokumen sudah disetujui'], ['Belum Lunas / Lunas', 'Masih ada sisa tagihan / tagihan sudah dibayar penuh'], ['Pending / On Progress / Done', 'Checklist belum diproses / sedang berjalan / selesai'], ['Active / Inactive', 'Data dapat digunakan / dinonaktifkan'], ['Done (Report)', 'Order sudah dikonfirmasi selesai']] } },
  ] },
];
