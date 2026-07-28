# Deployment Guide

Steps to deploy BikinKuitansi to production.

## Prerequisites

- Supabase project (ref: `xkhdoxpfjbuiskmspjbx`).
- Midtrans account (your credentials in `.env.example`).
- Cloudflare Pages or static host for Astro output.

## 1. Link Supabase project

Run once to connect the local repo to the cloud project.

```bash
supabase link --project-ref xkhdoxpfjbuiskmspjbx
```

This requires a Supabase access token. Create one at
`Supabase Dashboard → Account → Access Tokens`.

## 2. Set edge function secrets

Supabase auto-injects `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY` into edge functions. Set only the
Midtrans secrets.

```bash
supabase secrets set \
  MIDTRANS_SERVER_KEY=Mid-server-xxxx \
  MIDTRANS_IS_PRODUCTION=false \
  MIDTRANS_SNAP_CLIENT_ID=xxx-MID-SNAP \
  MIDTRANS_SNAP_CLIENT_SECRET=xxx \
  MIDTRANS_SNAP_PARTNER_ID=MID \
  MIDTRANS_SNAP_CHANNEL_ID=12345 \
  MIDTRANS_SNAP_MIDTRANS_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n..."
```

See `.env.example` for required values.

Use the sandbox key while testing. Switch to the production key
and set `MIDTRANS_IS_PRODUCTION=true` before launch.

## 3. Deploy edge functions

```bash
supabase functions deploy create-snap-token
supabase functions deploy midtrans-webhook
```

## 4. Add redirect URLs

Add these to `Supabase Dashboard → Authentication → URL
Configuration → Redirect URLs`:

- `https://kuitansi.web.id/auth/callback`
- `http://localhost:4321/auth/callback`

The site URL should be `https://kuitansi.web.id`.

## 5. Set Midtrans webhook URLs

### 5a. Old Snap notification

Set at `Midtrans Dashboard → Settings → Configuration →
Payment Notification URL`:

```
https://kuitansi.web.id/functions/v1/midtrans-webhook
```

The webhook verifies the SHA-512 signature and sets
`profiles.is_pro = true` on `capture` or `settlement`.

### 5b. BI SNAP notification

Set at `Midtrans Dashboard → Settings → Payments →
BI Snap Notification URL`:

```
https://kuitansi.web.id
```

Midtrans auto-appends paths:
- `/v1.0/debit/notify` (direct debit)
- `/v1.0/qr/qr-mpm-notify` (QRIS)

After saving, Midtrans generates its public key. Copy it and
store as `MIDTRANS_SNAP_MIDTRANS_PUBLIC_KEY` in secrets.

## 6. Whitelist Midtrans IPs

Make sure your server/network allows these IPs:

**Sandbox:** `3.1.141.98/32`, `52.76.190.190/32`, `13.251.192.204/32`

**Production:** `13.228.166.126/32`, `52.220.80.5/32`, `3.1.123.95/32`

## 7. Set client environment variables

Set these in Cloudflare Pages → Environment variables:

- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `PUBLIC_MIDTRANS_CLIENT_KEY`
- `PUBLIC_MIDTRANS_IS_PRODUCTION`

The Astro client reads these via `import.meta.env`.

## 8. Build and deploy

```bash
npm run build
```

Output lives in `dist/`. Deploy to Cloudflare Pages.

## Post-deploy smoke test

1. Open `/` as a guest. Build an invoice. Download the PDF.
2. Log in at `/login`. Verify the navbar shows the profile menu.
3. Open `/riwayat`. Verify local invoices appear. Verify the
   upgrade banner shows for non-Pro users.
4. Open `/pengaturan`. Edit the shop name. Save. Verify it
   persists.
5. Trigger Pro upgrade. Pay in Midtrans sandbox. Verify
   `is_pro` flips to true after reload.
6. Verify the watermark disappears on `/preview` for Pro users.
