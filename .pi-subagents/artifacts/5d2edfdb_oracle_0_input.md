# Task for oracle

You are a delegated subagent running from a fork of the parent session. Treat the inherited conversation as reference-only context, not a live thread to continue. Do not continue or answer prior messages as if they are waiting for a reply. Your sole job is to execute the task below and return a focused result for that task using your tools.

Task:
You are a Senior Code Reviewer. Review the completed work against its plan and identify issues before they cascade.

## What Was Implemented

Extracted `src/lib/invoice.ts` — a deep module holding the Invoice math (`computeTotals`), the write-side JSONB adapter (`toDbRow`), and the default-state factory (`emptyInvoice`). Then wired `InvoiceEditor.tsx` to consume all three, replacing inline math, the inline useState initializer, and the inline handleSave insert payload.

## Requirements / Plan

The spec: `docs/superpowers/specs/2026-07-27-invoice-domain-module-design.md`
The plan: `docs/superpowers/plans/2026-07-27-invoice-domain-module.md`

Key constraints:
- ADR-0004 (semi-JSONB) in force. No schema change. `data` payload field names are: `items`, `ppn`, `discount`, `shipping`, `bank_name`, `bank_account`, `bank_holder`, `notes`, `sender_name`, `sender_address`, `sender_npwp`, `client_phone`, `po_number`.
- Domain language: Invoice (not Kuitansi/Receipt).
- No new dependencies. No test runner (bare `node:assert` self-check via `npx tsx`).
- No `fromDbRow`. No type relocation (types stay in `types.ts`).
- Math: `subtotal + ppnAmount - discount + shipping`, where `ppnAmount = subtotal * (ppn / 100)`.

## Git Range

**Base:** 29d767a0 (docs commit before any implementation)
**Head:** 85d046e9 (last commit)

## Diff Under Review

Read the diff file: `.superpowers/sdd/2026-07-27-invoice-domain-module/review-29d767a0..85d046e9.diff`

It contains the commit list, stat summary, and full diff with context.

## Read-Only Review

Do not mutate the working tree. Use `git show`, `git diff`, `git log` to inspect history. Do not move HEAD.

## What to Check

Plan alignment, code quality, architecture, testing (assert self-check), production readiness (no schema change, backward compatible).

## Calibration

Acknowledge strengths. Categorize issues by severity. If you find plan deviations, flag them specifically.

## Output Format

### Strengths

### Issues
#### Critical (Must Fix)
#### Important (Should Fix)
#### Minor (Nice to Have)

### Recommendations

### Assessment
**Ready to merge?** Yes | No | With fixes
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