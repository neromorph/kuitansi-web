# Invoice as Core Technical Entity

Meskipun nama produk/brand adalah "BikinKuitansi", entitas utama di database dan kode adalah **Invoice**.

Alasan:
1. Spesifikasi form membutuhkan field seperti "Tanggal Jatuh Tempo", "Syarat Pembayaran", dan "Detail Bank". Ini adalah struktur data sebuah *Invoice* (Tagihan), bukan *Kuitansi* (Bukti Lunas).
2. Nama tabel akan menggunakan `invoices`, dan alur statusnya mencerminkan siklus hidup tagihan (Draft -> Unpaid -> Paid).
3. "BikinKuitansi" hanya dipertahankan di level UI/Marketing (karena kebiasaan UMKM Indonesia yang sering mencampuradukkan kedua istilah ini).
