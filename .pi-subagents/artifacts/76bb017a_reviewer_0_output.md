## Spec Compliance
- ✅ Spec compliant

## Strengths
- `computeTotals` matches required math.
- Sample numbers match brief.
- `toDbRow` maps camelCase to snake_case payload fields.
- `emptyInvoice` sets PPN 11, default notes, and calls `generateInvoiceNumber`.
- No schema change, no new deps, no type move.

## Issues
#### Critical (Must Fix)
- None.

#### Important (Should Fix)
- None.

#### Minor (Nice to Have)
- `src/lib/invoice.ts:40-58` carries a small comment about `user_id` and `status`.
  It is fine, but it is not part of requested task scope.
  Remove it if you want even tighter diff.

## Assessment
**Task quality:** Approved  
**Reasoning:** Diff matches brief and stays in scope. Tests cover all three functions and sample math.