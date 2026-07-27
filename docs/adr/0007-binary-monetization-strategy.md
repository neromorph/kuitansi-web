# Binary Monetization Strategy

Aplikasi menggunakan skema Freemium Biner (Guest vs Pro Lifetime), mengabaikan sistem kuota bulanan atau kredit eceran (Pay-as-You-Go).

Alasan:
1. **Keamanan vs Client-Side Rendering:** Karena pembuatan PDF dilakukan 100% di browser klien (`html2pdf.js`), sistem pemotongan "kredit" tidak mungkin diamankan dari eksploitasi tanpa memindahkan rendering PDF ke server (yang memakan biaya komputasi besar).
2. **Frictionless Onboarding:** Membatasi kuota free tier (misal 3 invoice/bulan) memaksa kita menerapkan "Login Wall". Untuk Micro-SaaS, membiarkan user anonim (Guest) mencoba aplikasi tanpa login akan mendongkrak retensi awal.
3. **Viralitas:** Free tier yang "Unlimited tapi ber-watermark" akan menyebarkan nama brand ke kustomer dari para UMKM tersebut secara gratis.
4. **Maintenance:** Satu jenis produk (Lifetime Pro Rp 49.000) menihilkan kebutuhan pembuatan tabel kredit, logika pemotongan saldo, dan rekonsiliasi data.
