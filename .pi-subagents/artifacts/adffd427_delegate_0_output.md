Done. Committed `85d046e9`. Net diff: +9 / -47 lines (logic condensed into module calls).

**Status:** DONE
**Commits:** `85d046e9` on `feat/invoice-domain-module`
**Tests:** N/A — wiring only, no new tests
**Concerns:** Brief omitted `handleWhatsApp`'s `total` ref (now dangling after inline-math removal); fixed `formatRupiah(total)`→`formatRupiah(totals.total)`. Pre-existing tsc errors in `supabase/functions/*` + `invoice.test.ts` (node types) untouched — out of scope. No dev smoke run (no browser).
**Report:** `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-report.md`