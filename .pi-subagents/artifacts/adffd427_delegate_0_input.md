# Task for delegate

You are implementing Task 2: Wire InvoiceEditor.tsx to consume the invoice module.

## Task Description

Read your task brief first: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-brief.md`
It contains the full task text from the plan with exact code replacements.

## Context

Task 1 created `src/lib/invoice.ts` with `computeTotals`, `toDbRow`, `emptyInvoice`. These are already committed and available for import. You need to wire them into `src/components/InvoiceEditor.tsx` to replace inline math, the inline state initializer, and the inline handleSave insert payload.

## Your Job

1. Read the brief — it contains the exact 5 edits to make in InvoiceEditor.tsx
2. Apply the edits precisely (imports, useState, math, handleSave, InvoicePreview call site)
3. Run `npx tsc --noEmit` to typecheck
4. Run `npm run build` to verify build
5. Write report to `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-report.md`
6. Self-review
7. Commit per brief instructions
8. Report back

Work from: `/Users/mufid/personal-projects/invoice-generator`

## Report Format

Write report to `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-report.md`:
- What you changed
- tsc result
- build result
- Self-review findings
- Concerns

Then report back with ONLY:
- **Status:** DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
- Commits created
- One-line test summary (or "N/A — wiring only, no new tests")
- Concerns
- Report file path

## Acceptance Contract
Acceptance level: attested
Completion is not accepted from prose alone. End with a structured acceptance report.

Criteria:
- criterion-1: Return concrete findings with file paths and severity when applicable

Required evidence: review-findings, residual-risks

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