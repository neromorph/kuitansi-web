# Self-Hosted Supabase di nisnmfd

Backend Supabase dimigrasi dari cloud (project `xkhdoxpfjbuiskmspjbx`, free tier) ke self-hosted di VPS `nisnmfd` (Postgres 17.6, Traefik TLS via `api.kuitansi.web.id`). Skema direproduksi dari 3 file migrasi idempoten — tidak ada dump data cloud karena data hanya test user. SMTP via Mailgun mempertahankan gerbang konfirmasi email signup. Cloud project disimpan 7 hari sebagai rollback, lalu dihapus.

Alasan:
1. **Batas Email Free Tier:** Free tier cloud membatasi ~2 email/jam/proyek dan memblok alur signup. Solusi cloud berbayar ditolak karena biaya berulang.
2. **Sunk Cost VPS:** VPS `nisnmfd` sudah dimiliki dan sehat. Self-host memanfaatkan aset yang ada tanpa layanan berbayar baru.
3. **Tanpa Datacloud:** Karena belum ada user nyata, migrasi menjadi schema-only (re-run 3 file migrasi). Risiko cutover hampir nol.
4. **Trade-off Diterima:** Single VPS berarti single point of failure; backup dan uptime jadi tanggungan sendiri. Diterima karena biaya nol dan data masih test-only. Offsite backup dan uptime monitoring ditangguhkan (lihat `ponytail:` debt) sampai user nyata atau pembayaran Pro muncul.
