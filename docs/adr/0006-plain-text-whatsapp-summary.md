# Plain-Text WhatsApp Summary

Fitur "1-Klik Ringkasan WhatsApp" akan diimplementasikan sebagai pemanggilan URL skema WhatsApp (wa.me) yang membawa **teks ringkasan tagihan (plain text)**, tanpa menautkan file dokumen secara otomatis. User harus mengunggah (attach) file PDF yang telah mereka unduh secara manual di dalam aplikasi WhatsApp.

Alasan:
1. URL skema WhatsApp Web maupun Mobile App tidak memiliki fitur untuk melampirkan file dokumen (PDF) dari browser klien ke dalam draft chat.
2. Membangun halaman "Invoice Publik (Web-hosted view)" agar dapat dikirim sebagai tautan (link) akan membutuhkan pekerjaan besar: RLS tambahan untuk anomyous read dengan token, halaman viewer baru, layout mobile-responsive khusus, dan caching. Ini melanggar prinsip *laziness* / *YAGNI* untuk rilis MVP.
3. Rangkuman teks tagihan + lampiran manual PDF adalah perilaku pengiriman invoice standar (dan aman) bagi UMKM saat ini.
