# Task for delegate

You are implementing Task 1: Create src/lib/invoice.ts with three functions (TDD, per function)

## Task Description

Read your task brief first: `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-brief.md`
It contains the full task text from the plan, with exact values, signatures, and test code.

## Context

This is an Astro 7 + React 19 static site (invoice generator for Indonesian MSMEs). The repo has no test framework. The "test" is bare `node:assert/strict` run via `npx tsx`. 

You are extracting Invoice math and the write-side JSONB adapter into a new `src/lib/invoice.ts` module. Types stay in `types.ts`; `generateInvoiceNumber` stays in `utils.ts`. No new dependencies.

## Your Job

Once clear on requirements:
1. Implement per TDD (red-green per function) as the brief specifies
2. Run `npx tsx src/lib/invoice.test.ts` to verify
3. Commit as specified
4. Write report to `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-report.md`
5. Self-review
6. Report back with status, commits, test summary, concerns, report path

Work from: `/Users/mufid/personal-projects/invoice-generator`

## Report Format

Write your full report to `.superpowers/sdd/2026-07-27-invoice-domain-module/task-1-report.md`:
- What you implemented
- TDD Evidence: RED (command + expected failure output) and GREEN (command + passing output)
- Files changed
- Self-review findings
- Any concerns

Then report back with ONLY:
- **Status:** DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
- Commits created
- One-line test summary
- Your concerns, if any
- Report file path

If BLOCKED or NEEDS_CONTEXT, put specifics in the message itself.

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