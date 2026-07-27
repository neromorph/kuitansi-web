# Midtrans One-Time Payment via Edge Functions

Untuk fitur Pro Tier (Rp 25.000), kita menggunakan **One-Time Payment** via Midtrans Snap (diotomatisasi via webhook), bukan sistem langganan (subscription).

Alasan:
1. Menghindari kompleksitas infrastruktur subscription (cron job untuk expiry, tabel tracking periode, payment gateway recurring api).
2. Tetap otomatis (tidak perlu cek mutasi bank manual seperti halnya direct transfer).
3. Sangat cocok untuk validasi MVP Micro-SaaS (mengurangi biaya *maintenance* dan beban *customer service* terkait gagal potong kartu/saldo).
