# BikinKuitansi

Aplikasi pembuat Invoice digital instan untuk UMKM dan freelancer di Indonesia (kuitansi.web.id).

## Auth

**Email+Password** — Login dan registrasi via form, bukan magic link.
_Avoid_: Magic link, Google OAuth (belum diimplementasikan).

**Email confirmation** — Signup baru perlu konfirmasi email.
`mailer_autoconfirm: false`.

**Test user** — `user@kuitansi.test` / `Test123!@`
(dibuat via admin API, bypass rate limit).

## Payment (Midtrans Snap)

**Pro Tier upgrade** — One-time Rp 49.000 via Midtrans Snap popup.
- `create-snap-token` edge function generates token
- `midtrans-webhook` edge function verifies signature & updates `is_pro`
- `order_id` format: `PRO-{shortUserId}-{timestamp}` (max 50 chars)
- JS callbacks handle in-page finish/unfinish/error
- Midtrans redirects user to `/riwayat?order_id=...&transaction_status=...` on popup close

**payment_history table** — mencatat semua status (pending, settlement, expire, dll).
- Columns: user_id, order_id, transaction_id, gross_amount, payment_type, transaction_status, payment_method, paid_at, raw_response
- RLS: user only sees own records

## Pages

| Route | Component | Auth |
|-------|-----------|------|
| `/login` | inline | none |
| `/dashboard` | DashboardPage | required |
| `/riwayat` | RiwayatPage | required |
| `/pembayaran` | PembayaranPage | required |
| `/pengaturan` | SettingsPage | required |
| `/auth/callback` | inline | none (redirect handler) |

## Supabase

Project: `xkhdoxpfjbuiskmspjbx`

- Free plan (email rate limit ~2/hr/project)
- Service role key used in edge functions for admin DB access
- RLS enabled on all tables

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
