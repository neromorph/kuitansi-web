# Invoice Domain Module — Design

- **Date:** 2026-07-27
- **Status:** Approved (pending spec review)
- **Origin:** `/improve-codebase-architecture` candidate A
- **Path chosen:** A1 + B1 + C1 (YAGNI thin add)

## Context

The Invoice concept has no home. Its core math (subtotal, PPN, total) and its storage adapter (camelCase `InvoiceData` to snake_case JSONB row) sit inline in `InvoiceEditor.tsx`. The math is untested. The read-side adapter does not exist.

This spec extracts a deep module: `src/lib/invoice.ts`. It concentrates the Invoice math and the write-side adapter into one place. This completes the write half of the JSONB seam that ADR-0004 created implicitly.

ADR-0004 (semi-JSONB schema) stays in force. This design makes the adapter explicit. It does not change the schema.

## Decisions

### A1 — Defer `fromDbRow`

Build `computeTotals`, `toDbRow`, `emptyInvoice` only. Defer `fromDbRow` until a consumer exists.

No caller reads a saved Invoice back into `InvoiceData` today. The dashboard reads stored columns directly. A read-side consumer appears only when "reopen saved invoice" or candidate B lands.

YAGNI: no consumer, no function. The adapter stays half-seam until then. The cost of adding `fromDbRow` later is small because `toDbRow` documents the field map.

### B1 — Thin add, no co-location

New file `invoice.ts` holds only the three functions. `InvoiceData` and `InvoiceItem` stay in `types.ts`. `generateInvoiceNumber` stays in `utils.ts`.

This keeps the diff inside `InvoiceEditor.tsx`. No import changes in `InvoiceForm` or `InvoicePreview`.

The deepening value here is the runtime concentration: the math and the write adapter move into one module. Type co-location is a separate concern. Candidate E owns the type shape. Do that later, if ever.

### C1 — Assert self-check, no framework

Add `src/lib/invoice.test.ts` using `node:assert/strict`. Run it via `npx tsx` or Node 24 type stripping. No test runner dependency. No `npm test` script.

`computeTotals` is money math. The ponytail rule requires one runnable check for non-trivial logic. Vitest earns its place when a real test suite emerges, not for three pure functions.

## Interface

```ts
import type { InvoiceData } from './types';

export interface InvoiceTotals {
  subtotal: number;
  ppnAmount: number;
  total: number;
}

export interface InvoiceRowData {
  items: InvoiceData['items'];
  ppn: number;
  discount: number;
  shipping: number;
  bank_name: string;
  bank_account: string;
  bank_holder: string;
  notes: string;
  sender_name: string;
  sender_address: string;
  sender_npwp: string;
  client_phone: string;
  po_number: string;
}

export interface InvoiceRow {
  invoice_number: string;
  client_name: string;
  issue_date: string;
  due_date: string;
  total_amount: number;
  data: InvoiceRowData;
}

// Pure. Computes subtotal, PPN amount, and total from the Invoice data.
export function computeTotals(data: InvoiceData): InvoiceTotals;

// Write-side adapter. Returns Invoice-derived columns only.
// Caller adds user_id and status. These are runtime context, not Invoice data.
export function toDbRow(data: InvoiceData, totals: Pick<InvoiceTotals, 'total'>): InvoiceRow;

// Default Invoice state. Calls generateInvoiceNumber from utils.
// Default PPN is 11. Default notes is the standard 7-day payment term string.
export function emptyInvoice(): InvoiceData;
```

`computeTotals` and `toDbRow` stay decoupled on purpose. The editor computes totals once. It passes the totals to `InvoicePreview` and to `toDbRow`. No hidden recomputation. No memo cache.

`toDbRow` does not take `user_id` or `status`. These belong to the caller. The caller knows who saves and what status to set. This keeps the adapter about the Invoice, not the save context.

## Wiring

Only `src/components/InvoiceEditor.tsx` changes.

Replace the inline math:

```ts
// Before
const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
const ppnAmount = subtotal * (data.ppn / 100);
const total = subtotal + ppnAmount - data.discount + data.shipping;

// After
const totals = computeTotals(data);
```

Replace the `useState` initializer literal with `emptyInvoice()`.

Replace the `handleSave` insert payload:

```ts
// Before: hand-written 14-field object literal.
// After
const { error } = await supabase.from('invoices').insert({
  user_id: user.id,
  status: 'UNPAID',
  ...toDbRow(data, totals),
});
```

`InvoiceForm` and `InvoicePreview` stay untouched. They read `data.*` and the passed totals exactly as today.

## The check

`src/lib/invoice.test.ts`. Bare asserts. One case per function.

- `computeTotals`: two items, PPN 11, discount, shipping. Assert the three output numbers. Catches a flipped sign or a wrong operator.
- `toDbRow`: feed an `InvoiceData`, assert the snake_case keys, assert `data` payload keys, assert `total_amount === totals.total`.
- `emptyInvoice`: assert `items.length === 1`, `ppn === 11`, `invoiceNumber` matches the `INV/...` shape.

Run: `npx tsx src/lib/invoice.test.ts`. Exit non-zero on failure.

## Out of scope

- `fromDbRow` — deferred to candidate B. No consumer today.
- Type co-location (`InvoiceData` into `invoice.ts`) — deferred to candidate E.
- Test runner / vitest — C1 self-check only.
- `InvoiceForm` / `InvoicePreview` internals — candidate C.
- Edge functions, dashboard, Midtrans flow — untouched.

## Risks

- The `toDbRow` spread (`...toDbRow(...)`) puts `data` before `user_id` and `status` in the object. Field order does not matter for Supabase insert. No risk.
- `emptyInvoice` calls `generateInvoiceNumber` from `utils.ts`. `utils.ts` imports nothing from `invoice.ts`. No cycle.
- The self-check runs under `npx tsx`. `tsx` is fetched on first run if not cached. It adds no entry to `package.json`. If the project later adopts vitest, this file converts to a vitest test with no logic change.
