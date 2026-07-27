# Semi-JSONB Schema for Invoices

Data detail sebuah Invoice akan disimpan di dalam kolom `data` dengan tipe `JSONB`, sementara kolom relasional SQL hanya menyimpan *field* yang diperlukan untuk indexing dan filtering di dashboard.

Skema Utama `invoices`:
- `id` (uuid)
- `user_id` (uuid)
- `invoice_number` (text)
- `client_name` (text)
- `issue_date` (date)
- `due_date` (date)
- `total_amount` (numeric)
- `status` (text)
- `data` (JSONB) -> berisi `items`, `ppn`, `discount`, `shipping`, `bank_details`, `notes`, dll.

Alasan:
1. Invoice form kemungkinan akan terus berubah/berkembang (misal: tambah field diskon per item, mata uang asing, dll). Normalisasi penuh (setiap field menjadi kolom SQL) akan membutuhkan migrasi database terus-menerus.
2. Dashboard riwayat invoice hanya perlu melakukan query/filter pada tanggal, status, nomor, nama klien, dan total. Field lainnya hanya dirender ketika sebuah invoice spesifik dibuka secara penuh.
3. Menggunakan JSONB memberikan fleksibilitas NoSQL pada database relasional Postgres.
