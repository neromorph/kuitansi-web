# BikinKuitansi

Aplikasi pembuat Invoice digital instan untuk UMKM dan freelancer di Indonesia (kuitansi.web.id).

## Language

**Invoice**:
Dokumen utama yang dihasilkan aplikasi, berisi tagihan pembayaran (memiliki tanggal terbit, jatuh tempo, dan rekening bank).
_Avoid_: Kuitansi, Receipt (meskipun nama brand adalah BikinKuitansi, entitas teknisnya adalah Invoice).

**Pro Tier**:
Status akun user yang sudah melakukan *one-time payment*. Memiliki akses untuk menyimpan profil, logo, stempel, QRIS, riwayat invoice, dan menghapus watermark.
_Avoid_: Premium, Subscriber, Subscription.

**Guest**:
User yang tidak login. Hanya dapat membuat form invoice secara *client-side* dan mengunduh PDF ber-watermark, tanpa ada data yang disimpan ke database.
_Avoid_: Free Tier, Anonymous.
