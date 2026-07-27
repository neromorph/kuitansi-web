# Client-Side PDF Generation with html2pdf.js

Pembuatan file PDF dilakukan 100% di sisi klien menggunakan `html2pdf.js` (rasterized HTML-to-canvas-to-PDF).

Alasan:
1. Menjaga infrastruktur Cloudflare Pages tetap "zero egress/compute cost" dengan tidak membebani server untuk merender dokumen.
2. `html2pdf.js` memungkinkan kita mendesain Invoice murni dengan Tailwind CSS dan HTML DOM biasa, tanpa perlu mempelajari layout engine terpisah (seperti Yoga di `@react-pdf`).
3. Trade-off: Teks pada PDF menjadi gambar (tidak bisa di-copy-paste) dan watermark Free Tier berpotensi di-*bypass* oleh user paham teknis (inspect element). Untuk target pasar UMKM, trade-off ini sangat bisa diterima (YAGNI pada anti-fraud rendering engine).
