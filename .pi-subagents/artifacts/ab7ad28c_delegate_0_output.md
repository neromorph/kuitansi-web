Task complete.

- **Status:** DONE_WITH_CONCERNS
- **Commits:** `79fe3f98` (computeTotals), `67b8c408` (toDbRow), `e9deec7f` (emptyInvoice) — three TDD red-green-commit cycles.
- **Test summary:** `npx tsx src/lib/invoice.test.ts` → `invoice.ts checks passed` (3 functions, all asserts green).
- **Concerns:** (1) money math uses plain JS numbers — exact for integer inputs/sample, float-risk for non-integer subtotals; brief specifies plain numbers so out of scope here. (2) discount applied after PPN on full subtotal — matches brief's expected 272500 exactly, followed as specified.
- **Report:** `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-report.md`