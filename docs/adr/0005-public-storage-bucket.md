# Public Storage Bucket for User Assets

Aset gambar pengguna (Logo, Stempel, QRIS) akan disimpan di bucket Supabase Storage `assets` dengan visibilitas **PUBLIC READ**.

Alasan:
1. Pembuatan PDF dilakukan di client-side (`html2pdf.js`), sehingga kita membutuhkan URL absolut statis yang dapat dimasukkan ke tag `<img src="...">` tanpa kerumitan token.
2. Jika bucket dibuat *Private*, kita harus terus-menerus men-generate dan me-refresh *Signed URLs* setiap kali invoice dibuka atau dirender. Ini merupakan overhead komputasi dan menambah latensi yang tidak perlu (*over-engineered*).
3. Aset-aset ini (Logo Toko, Stempel, dan QRIS) toh pada akhirnya akan dibagikan ke publik/klien melalui file PDF, sehingga kerahasiaannya memang tidak tinggi.
4. **Keamanan Write**: Walaupun READ bersifat publik, Row Level Security (RLS) pada Supabase akan membatasi operasi INSERT/UPDATE/DELETE sehingga seorang user hanya dapat memodifikasi file di dalam direktori miliknya sendiri (e.g. `assets/logos/{user_id}/`).
