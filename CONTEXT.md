# BikinKuitansi

Aplikasi pembuat Invoice digital instan untuk UMKM dan freelancer di Indonesia (kuitansi.web.id).

## Auth

**Email+Password** — Login dan registrasi via form, bukan magic link.
_Avoid_: Magic link, Google OAuth (belum diimplementasikan).

**Email confirmation** — Signup baru perlu konfirmasi email.
`mailer_autoconfirm: false`.

**Test user** — `user@kuitansi.test` / `Test123!@`
(dibuat via admin API, bypass rate limit).

## Tier System

| Tier | Auth | Invoice History | Footer Branding | Logo on PDF | Limit |
|------|------|----------------|----------------|-------------|-------|
| **Guest** | None (unauthenticated) | localStorage, 1 invoice | Yes | Yes (current session) | 1 invoice (local only) |
| **Free** | Authenticated (email+password) | DB, up to 5 invoices | Yes | Saved to Storage | 5 invoices (RLS enforced) |
| **Pro** | Authenticated, paid one-time | DB, unlimited | Removed | Saved to Storage | Unlimited |

`is_pro()` computed via Postgres function from `subscriptions` table (status=active).
Never reads `profiles.is_pro` boolean — prevents dirty state from failed payments.

## Payment (Midtrans Snap)

**Pro Tier upgrade** — One-time Rp 10.000 via Midtrans Snap popup.
- `create-snap-token` edge function: inserts `pending` subscription row, then generates Snap token
- `midtrans-webhook` edge function: verifies signature, updates `subscriptions.status` (active/failed/refunded)
- `order_id` format: `PRO-{shortUserId}-{timestamp}` (max 50 chars)
- Price hardcoded server-side in edge function (10000), never from client

**subscriptions table** — tracks Midtrans payment states:
- Columns: id, user_id, status (pending/active/failed/refunded), order_id, gross_amount, paid_at, created_at, updated_at
- RLS: user only sees own records
- `payment_history` table kept for legacy data; new records go to `subscriptions`

## UX Flow (Guest → Pro)

1. Guest fills invoice form
2. Clicks "Simpan Invoice" → redirect to `/login?redirectTo=/`
3. Guest clicks "⚡ Hapus Branding" → redirect to `/login`
4. Free/Authenticated clicks "⚡ Hapus Branding" → opens ProUpgradeModal
5. ProUpgradeModal calls `create-snap-token` → opens Midtrans Snap popup
6. Payment settlement → webhook sets `subscriptions.status = 'active'` → page reload → `is_pro()` returns true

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

## Schema Changes (20250101000000_subscriptions)

Added:
- `subscriptions` table (replaces `profiles.is_pro` boolean)
- `is_pro(user_id)` SQL function (security definer)
- Invoice insert RLS: Free users max 5, Pro unlimited
- `cleanup_abandoned_accounts()` function (optional cron, for MAU cleanup)

Migration file: `supabase/migrations/20250101000000_subscriptions.sql`

## Known Issues

- `cleanup_abandoned_accounts()` deletes from `auth.users` — Supabase managed auth may reject direct DELETE. If fails, use Supabase Admin API via pg_net or edge function.
- Guest "Hapus Branding" button redirects to login page (no modal) since user must exist in DB for subscription creation.
- **html2canvas** skips React `{}` text children in some DOM contexts. Client name (h3) and phone (p) in "Ditagihkan Kepada" section use `dangerouslySetInnerHTML` + `esc()` as workaround. `esc()` HTML-escapes via textContent before innerHTML, so XSS is not a concern. If html2canvas version changes, retest this section.

## Language

**Invoice**:
Dokumen utama yang dihasilkan aplikasi, berisi tagihan pembayaran (memiliki tanggal terbit, jatuh tempo, dan rekening bank).
_Avoid_: Kuitansi, Receipt (meskipun nama brand adalah BikinKuitansi, entitas teknisnya adalah Invoice).

**Pro Tier**:
User yang sudah melakukan *one-time payment* Rp 10.000.
_Avoid_: Premium, Subscriber, Subscription.

**Guest**:
User yang tidak login. Hanya client-side, localStorage. Tidak ada data di database.
_Avoid_: Free Tier, Anonymous.
