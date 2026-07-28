# Deployment Guide

Steps to deploy BikinKuitansi to production.

## Prerequisites

- Supabase project (ref: `xkhdoxpfjbuiskmspjbx`).
- Midtrans account (sandbox + production keys).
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
  MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx \
  MIDTRANS_IS_PRODUCTION=false
```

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

## 5. Set Midtrans webhook URL

Set the notification URL at `Midtrans Dashboard → Settings →
Configuration → Notification URL`:

```
https://kuitansi.web.id/functions/v1/midtrans-webhook
```

The webhook verifies the SHA-512 signature and sets
`profiles.is_pro = true` on `capture` or `settlement`.

## 6. Set client environment variables

Set these in the static host (for example Cloudflare Pages
Environment variables):

- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `PUBLIC_MIDTRANS_CLIENT_KEY`
- `PUBLIC_MIDTRANS_IS_PRODUCTION`

The Astro client reads these via `import.meta.env`.

## 7. Build and deploy

```bash
npm run build
```

Output lives in `dist/`. Upload to the static host.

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
