# Task for reviewer

You are reviewing one task's implementation: first whether it matches its requirements, then whether it is well-built. This is a task-scoped gate.

## What Was Requested

Read the task brief: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-brief.md`

Global constraints:
- ADR-0004 (semi-JSONB) in force. No schema changes.
- No new dependencies.
- Domain language: Invoice (not Kuitansi/Receipt).
- All three functions from Task 1 are available for import: `computeTotals`, `toDbRow`, `emptyInvoice`.

## What the Implementer Claims

Read the implementer's report: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-2-report.md`

## Diff Under Review

**Base:** e9deec7f
**Head:** 85d046e9
**Diff file:** `.superpowers/sdd/2026-07-27-invoice-domain-module/review-e9deec7f..85d046e9.diff`

Read the diff file once. Do not re-run git commands. Read-only review.

## Tests

The implementer ran `npx tsc --noEmit` and `npm run build`. Do not re-run. Only run a focused test if the code raises a specific doubt.

## Output Format

### Spec Compliance
- ✅ | ❌

### Strengths

### Issues
#### Critical (Must Fix)
#### Important (Should Fix)
#### Minor (Nice to Have)

### Assessment
**Task quality:** Approved | Needs fixes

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