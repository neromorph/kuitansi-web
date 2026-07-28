### Spec Compliance
✅

### Strengths
- `src/components/InvoiceEditor.tsx` now uses `computeTotals`, `toDbRow`, and `emptyInvoice`.
- Inline totals math is gone.
- Save payload now uses shared row mapping.
- Follow-up `handleWhatsApp` fix keeps `totals.total` live.
- `npx tsc --noEmit` and `npm run build` both passed in report.

### Issues
#### Critical (Must Fix)
- None found.

#### Important (Should Fix)
- None found.

#### Minor (Nice to Have)
- `InvoiceEditor.tsx` still has pre-existing dead import `InvoiceItem`.
- Dev smoke in browser was not done.
- `no-staged-files` was not directly verified from provided artifacts.

### Assessment
**Task quality:** Approved