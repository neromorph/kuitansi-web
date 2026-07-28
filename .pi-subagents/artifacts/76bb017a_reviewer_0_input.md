# Task for reviewer

You are reviewing one task's implementation: first whether it matches its requirements, then whether it is well-built. This is a task-scoped gate, not a merge review.

## What Was Requested

Read the task brief: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-brief.md`

Global constraints from the spec/design that bind this task:
- ADR-0004 (semi-JSONB) is in force. Do not change the database schema or the data payload field names: `items`, `ppn`, `discount`, `shipping`, `bank_name`, `bank_account`, `bank_holder`, `notes`, `sender_name`, `sender_address`, `sender_npwp`, `client_phone`, `po_number`.
- Domain language: the entity is **Invoice** (never "Kuitansi" or "Receipt" in code or commits).
- No new dependencies. No npm install. No test runner.
- Shortest working diff. No `fromDbRow`. No type relocation.
- Math must be: `subtotal + ppnAmount − discount + shipping`, where `ppnAmount = subtotal * (ppn / 100)`.
- computeTotals on sample: items (100000×2 + 50000×1), PPN 11%, discount 20000, shipping 15000 → subtotal=250000, ppnAmount=27500, total=272500.
- emptyInvoice default PPN = 11, default notes = `Pembayaran maks 7 hari setelah invoice terbit.`, calls `generateInvoiceNumber`.
- toDbRow must map camelCase fields to snake_case per the data payload field names above.

## What the Implementer Claims They Built

Read the implementer's report: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-report.md`

## Diff Under Review

**Base:** 29d767a0
**Head:** e9deec7f
**Diff file:** `.superpowers/sdd/2026-07-27-invoice-domain-module/review-29d767a0..e9deec7f.diff`

Read the diff file once. Do not re-run git commands. Your review is read-only. Do not mutate the working tree.

## Do Not Trust the Report

Treat the implementer's report as unverified claims. Verify against the diff.

## Tests

The implementer already ran the tests. Do not re-run the suite. Only run a focused test if reading the code raises a specific doubt no existing run answers.

## Output Format

### Spec Compliance
- ✅ Spec compliant | ❌ Issues found
- ⚠️ Cannot verify from diff (requirements not visible in diff)

### Strengths
What's well done? Be specific.

### Issues
#### Critical (Must Fix)
#### Important (Should Fix)
#### Minor (Nice to Have)
Each: file:line, what, why, how to fix.

### Assessment
**Task quality:** Approved | Needs fixes
**Reasoning:** 1-2 sentences.

## Acceptance Contract
Acceptance level: checked
Completion is not accepted from prose alone. End with a structured acceptance report.

Criteria:
- criterion-1: Implement the requested change without widening scope

Required evidence: changed-files, tests-added, commands-run, residual-risks, no-staged-files

Finish with a fenced JSON block tagged `acceptance-report` in this shape:
Use empty arrays when no items apply; array fields contain strings unless object entries are shown.
`criteriaSatisfied[].status` must be exactly one of: satisfied, not-satisfied, not-applicable.
`commandsRun[].result` must be exactly one of: passed, failed, not-run.
`manualNotes` and `notes` are optional strings; an empty string means no note and does not satisfy `manual-notes` evidence.
```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "specific proof"
    }
  ],
  "changedFiles": [
    "src/file.ts"
  ],
  "testsAddedOrUpdated": [
    "test/file.test.ts"
  ],
  "commandsRun": [
    {
      "command": "command",
      "result": "passed",
      "summary": "short result"
    }
  ],
  "validationOutput": [
    "validation output or concise summary"
  ],
  "residualRisks": [
    "none"
  ],
  "noStagedFiles": true,
  "diffSummary": "short description of the diff",
  "reviewFindings": [
    "blocker: file.ts:12 - issue found, or no blockers"
  ],
  "manualNotes": "anything else the parent should know"
}
```