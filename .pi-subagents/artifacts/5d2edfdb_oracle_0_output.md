### Strengths

- **Clean diff.** +145/−47 across 3 files. `InvoiceEditor.tsx` dropped 38 lines of inline math/object-literal; `invoice.ts` + `invoice.test.ts` added in their place. No change to the 8 other project files.
- **Plan-aligned signatures.** All three functions match the spec verbatim: `computeTotals(data)→InvoiceTotals`, `toDbRow(data, totals: Pick<InvoiceTotals,'total'>)→InvoiceRow`, `emptyInvoice()→InvoiceData`.
- **ADR-0004 field set correct.** `toDbRow`'s `data` blob covers all 14 JSONB keys (`items`, `ppn`, `discount`, `shipping`, `bank_name`, `bank_account`, `bank_holder`, `notes`, `sender_name`, `sender_address`, `sender_npwp`, `client_phone`, `po_number`). No missing, no extra.
- **Self-check runs.** `npx tsx src/lib/invoice.test.ts` → `invoice.ts checks passed`. Sample math (250000 subtotal → 27500 ppn → 272500 total) verified.
- **InvoiceEditor wiring correct.** `...toDbRow(data, totals)` spreaded after `user_id`/`status` — explicit fields cannot be overridden by the spread. `handleWhatsApp` uses `totals.total` (closing the brief's omission — the implementer spotted the dangling `total` reference and fixed it).
- **No scope creep.** No `fromDbRow`, no type relocation, no new dependencies, no schema change. Types stay in `types.ts`, `generateInvoiceNumber` stays in `utils.ts`.

### Issues

#### Critical (Must Fix)

None.

#### Important (Should Fix)

None.

#### Minor (Nice to Have)

1. **Pre-existing dead import `InvoiceItem`** — `src/components/InvoiceEditor.tsx:6`. The component imports `InvoiceItem` but references only `InvoiceData`. Not introduced by this change (the import was present in the pre-change baseline), but it sits in the file this task touched. Remove to tighten the diff further.
2. **`node:assert/strict` type error under `tsc`** — `src/lib/invoice.test.ts:1`. Project lacks `@types/node`, so `npx tsc --noEmit` reports TS2591. `npx tsx` runs the test fine (tsx doesn't need ambient types for `node:assert`). Plan acknowledges this as acceptable. If the project ever adds `@types/node`, the error resolves automatically. No action needed.

### Recommendations

- Consider removing the pre-existing `InvoiceItem` import from `InvoiceEditor.tsx` (one-line cleanup, not required for merge).
- JS float arithmetic on money is a known ceiling documented in the design spec. No change recommended now.

### Assessment

**Ready to merge?** Yes.

**Reasoning:** All four commits satisfy the plan. Three functions match their spec signatures and sample math. InvoiceEditor wiring reduces the component by 38 lines with no behavior change. No scope widening, no schema change, no new dependencies. Self-check passes.