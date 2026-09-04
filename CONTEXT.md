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
| **Guest** | None (unauthenticated) | localStorage draft only, no history | Yes | Yes (current session) | draft only (local only) |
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

## Session Log (2026-09-04, ponytail audit fixes)

- Deleted dead guest-invoice storage path: nothing ever wrote `invoice_app_invoices` to localStorage. `listInvoices()` in `src/lib/invoiceStore.ts` is now cloud-only; `RiwayatPage.deleteInvoice` deletes from `invoices` table via Supabase instead of filtering localStorage.
- Extracted `src/lib/upgrade.ts` (`injectSnapScript`, `runUpgradeFlow`) shared by `ProUpgradeButton` and `ProUpgradeModal` (~-110 lines combined).
- Removed deps `pdf-parse` and `playwright` (+ `allowScripts` entry) from `package.json`. Neither was imported or used.
- Removed dead WA/PDF placeholder buttons in `RiwayatPage` (phone was hardcoded empty, download was an alert).
- Extracted `downloadPdf(el, filename)` + `sendWhatsApp(phone, text)` into `src/lib/utils.ts`; used by `InvoicePage` and `PreviewPage`.
- Skipped single-mount `InvoicePreview`: desktop sidebar and mobile view live in separate `display:none` trees, so one mount needs a portal (more code, not less).
- Gotchas: `tsc --noEmit` has pre-existing errors in `src/lib/session.test.ts`; `schema.contract.test.ts` fails on HEAD too (its regex misses `CREATE TABLE IF NOT EXISTS`). No test runner in repo; tests run via `node --experimental-strip-types` with extension-fixed copies. `RiwayatPage.toggleStatus` still flips status in local state only (not persisted, pre-existing).

## Session Log (2026-09-04, interface review fixes — 19 findings)

- Labels: every control in `InvoiceForm` + `SettingsPage` now has `id` + `htmlFor`; item rows and notes use new `.sr-only` utility class in `globals.css`.
- SettingsPage upload zones are native `<button type="button" disabled={!isPro}>` with `aria-labelledby` (visible label + content); removed click-only divs.
- Tokens: `--meta` → `#76767b` (4.52:1 on white, computed); `--focus-ring` → opaque `0 0 0 3px var(--accent)` (4.7:1 vs white, 4.31:1 vs surface); new `--leading-heading: 1.1` applied to `.section-title`, `.settings-section h3`, `.empty-state h3`, `.pro-banner h3`, `.modal h3`.
- New utilities: `.tabular-nums` (applied to all currency renders: InvoiceForm item total, InvoicePreview cells/totals, Riwayat amount, Pembayaran amount), `.btn:disabled`, `.pro-lock` + `.pro-lock-badge`, `.payment-list`, `.sr-only`.
- `transition: all` eliminated (`.nav-seg`, `.btn`, `.filter-chip`, `.toast` now list exact properties).
- `.action-bar` wraps on small screens (`.btn { flex: 1 1 140px }`); mobile `.app-main` bottom padding 140px → 200px so a two-row bar clears bottom-tabs.
- `ProUpgradeModal` is now `role="dialog" aria-modal` with labelled heading, initial focus, Tab trap, Escape close, focus restore (inline, no dep).
- User-facing errors are task-specific Indonesian; gateway errors logged via `console.error` (`upgrade.ts` throws generic copy). Tier naming: "Belum memiliki Pro Tier" banner, "Pro Tier" / "Belum Pro" status.
- Empty states: Pembayaran explains when history appears; Riwayat shows no-match state.
- Login inputs use `--text-base` (no iOS zoom); login auth errors use generic Indonesian copy.
- Titles: default + index → "kuitansi.web.id - Pembuat Invoice"; preview → "Pratinjau Invoice - kuitansi.web.id".
- InvoicePreview inline font sizes mapped to `--text-*` tokens (18→base, 13→sm, 12/11→xs); bottom-tab labels 10px → `--text-xs`.
- Validation: `npm run build` 8 pages OK; `tsc --noEmit` no new errors (only known session.test.ts); invoice + invoiceStore tests pass via strip-types harness.
