# Invoice Domain Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract a deep `src/lib/invoice.ts` module holding the Invoice math, the write-side JSONB adapter, and the default-state factory, then wire `InvoiceEditor.tsx` to consume it.

**Architecture:** Three pure functions move out of `InvoiceEditor.tsx` into `src/lib/invoice.ts`. Types stay in `types.ts`; `generateInvoiceNumber` stays in `utils.ts` (B1 thin add). A bare `node:assert` self-check covers the money math and the adapter shape (C1). The read-side adapter (`fromDbRow`) is deferred (A1). This completes the write half of the ADR-0004 JSONB↔Invoice seam.

**Tech Stack:** Astro 7 (static), React 19, TypeScript (strict), Supabase, `node:assert/strict` for the self-check, `npx tsx` as the runner (no test framework added).

## Global Constraints

- ADR-0004 (semi-JSONB) is in force. Do not change the database schema or the `data` payload field names (`items`, `ppn`, `discount`, `shipping`, `bank_name`, `bank_account`, `bank_holder`, `notes`, `sender_name`, `sender_address`, `sender_npwp`, `client_phone`, `po_number`).
- Domain language: the entity is **Invoice** (never "Kuitansi" or "Receipt" in code or commits). Per CONTEXT.md.
- No new dependencies. No `npm install`. No test runner. The self-check runs via `npx tsx`.
- Shortest working diff. No unrequested abstraction. No `fromDbRow`. No type relocation.
- The logic is moved, not rewritten. `computeTotals` must reproduce today's math exactly: `subtotal + ppnAmount − discount + shipping`, where `ppnAmount = subtotal * (ppn / 100)`.

---

## File Structure

- **Create** `src/lib/invoice.ts` — the module. Exports `InvoiceTotals`, `InvoiceRowData`, `InvoiceRow` (types) and `computeTotals`, `toDbRow`, `emptyInvoice` (functions).
- **Create** `src/lib/invoice.test.ts` — bare `node:assert/strict` self-check, runnable via `npx tsx`.
- **Modify** `src/components/InvoiceEditor.tsx` — replace inline math, the `useState` initializer, and the `handleSave` insert payload with calls to the new module.
- **Untouched:** `src/components/InvoiceForm.tsx`, `src/components/InvoicePreview.tsx`, `src/lib/types.ts`, `src/lib/utils.ts`, `src/lib/supabase.ts`, all pages, all edge functions, the migration.

---

## Task 1: Create `src/lib/invoice.ts` with three functions (TDD, per function)

**Files:**
- Create: `src/lib/invoice.ts`
- Create: `src/lib/invoice.test.ts`

**Interfaces:**
- Consumes: `InvoiceData`, `InvoiceItem` from `./types`; `generateInvoiceNumber` from `./utils`.
- Produces: `computeTotals(data: InvoiceData): InvoiceTotals`; `toDbRow(data: InvoiceData, totals: Pick<InvoiceTotals, 'total'>): InvoiceRow`; `emptyInvoice(): InvoiceData`.

### 1a. `computeTotals`

- [ ] **Step 1: Write the failing test (computeTotals only)**

Create `src/lib/invoice.test.ts`:

```ts
import assert from 'node:assert/strict';
import { computeTotals } from './invoice';
import type { InvoiceData } from './types';

const sample: InvoiceData = {
  invoiceNumber: 'INV/2026/01/01/001',
  poNumber: 'PO-1',
  issueDate: '2026-01-01',
  dueDate: '2026-01-08',
  senderName: 'Toko A',
  senderAddress: 'Jl. A',
  senderNpwp: '01.234.567.8-9.000',
  clientName: 'Klien B',
  clientPhone: '6281234567890',
  items: [
    { description: 'Barang 1', price: 100000, quantity: 2 },
    { description: 'Barang 2', price: 50000, quantity: 1 },
  ],
  ppn: 11,
  discount: 20000,
  shipping: 15000,
  bankName: 'BCA',
  bankAccount: '1234567890',
  bankHolder: 'Toko A',
  notes: 'catatan',
};

// subtotal = 100000*2 + 50000 = 250000; ppn 11% = 27500; total = 250000 + 27500 - 20000 + 15000 = 272500
const totals = computeTotals(sample);
assert.equal(totals.subtotal, 250000);
assert.equal(totals.ppnAmount, 27500);
assert.equal(totals.total, 272500);

console.log('computeTotals passed');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: FAIL — `Cannot find module './invoice'` (file does not exist yet).

- [ ] **Step 3: Implement `computeTotals` (create the file)**

Create `src/lib/invoice.ts`:

```ts
import type { InvoiceData } from './types';
import { generateInvoiceNumber } from './utils';

export interface InvoiceTotals {
  subtotal: number;
  ppnAmount: number;
  total: number;
}

export function computeTotals(data: InvoiceData): InvoiceTotals {
  const subtotal = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const ppnAmount = subtotal * (data.ppn / 100);
  const total = subtotal + ppnAmount - data.discount + data.shipping;
  return { subtotal, ppnAmount, total };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: PASS — prints `computeTotals passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/invoice.ts src/lib/invoice.test.ts
git commit -m "feat(invoice): add computeTotals in src/lib/invoice.ts"
```

### 1b. `toDbRow`

- [ ] **Step 1: Write the failing test (append to `invoice.test.ts`)**

Change the import line to add `toDbRow`:

```ts
import { computeTotals, toDbRow } from './invoice';
```

Append after the computeTotals asserts (before the final `console.log`):

```ts
const row = toDbRow(sample, totals);
assert.equal(row.invoice_number, sample.invoiceNumber);
assert.equal(row.client_name, sample.clientName);
assert.equal(row.issue_date, sample.issueDate);
assert.equal(row.due_date, sample.dueDate);
assert.equal(row.total_amount, totals.total);
assert.equal(row.data.items.length, 2);
assert.equal(row.data.ppn, 11);
assert.equal(row.data.bank_name, 'BCA');
assert.equal(row.data.sender_npwp, sample.senderNpwp);
assert.equal(row.data.client_phone, sample.clientPhone);
assert.equal(row.data.po_number, 'PO-1');
```

Then change the final log line from `console.log('computeTotals passed');` to `console.log('toDbRow passed');`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: FAIL — `toDbRow` is not exported from `./invoice`.

- [ ] **Step 3: Implement `toDbRow` (append to `invoice.ts`)**

Append to `src/lib/invoice.ts`:

```ts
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

// Write-side adapter. Returns Invoice-derived columns only.
// Caller supplies user_id and status (runtime context, not Invoice data).
export function toDbRow(data: InvoiceData, totals: Pick<InvoiceTotals, 'total'>): InvoiceRow {
  return {
    invoice_number: data.invoiceNumber,
    client_name: data.clientName,
    issue_date: data.issueDate,
    due_date: data.dueDate,
    total_amount: totals.total,
    data: {
      items: data.items,
      ppn: data.ppn,
      discount: data.discount,
      shipping: data.shipping,
      bank_name: data.bankName,
      bank_account: data.bankAccount,
      bank_holder: data.bankHolder,
      notes: data.notes,
      sender_name: data.senderName,
      sender_address: data.senderAddress,
      sender_npwp: data.senderNpwp,
      client_phone: data.clientPhone,
      po_number: data.poNumber,
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: PASS — prints `toDbRow passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/invoice.ts src/lib/invoice.test.ts
git commit -m "feat(invoice): add toDbRow write-side adapter"
```

### 1c. `emptyInvoice`

- [ ] **Step 1: Write the failing test (append to `invoice.test.ts`)**

Change the import line to add `emptyInvoice`:

```ts
import { computeTotals, toDbRow, emptyInvoice } from './invoice';
```

Append after the toDbRow asserts (before the final `console.log`):

```ts
const fresh = emptyInvoice();
assert.equal(fresh.items.length, 1);
assert.equal(fresh.items[0].quantity, 1);
assert.equal(fresh.ppn, 11);
assert.equal(fresh.discount, 0);
assert.match(fresh.invoiceNumber, /^INV\/\d{4}\/\d{2}\/\d{2}\/\d{3}$/);
```

Then change the final log line from `console.log('toDbRow passed');` to `console.log('invoice.ts checks passed');`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: FAIL — `emptyInvoice` is not exported from `./invoice`.

- [ ] **Step 3: Implement `emptyInvoice` (append to `invoice.ts`)**

Append to `src/lib/invoice.ts`:

```ts
// Default Invoice state. Mirrors the previous inline initializer in InvoiceEditor.
export function emptyInvoice(): InvoiceData {
  return {
    invoiceNumber: generateInvoiceNumber(),
    poNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    senderName: '',
    senderAddress: '',
    senderNpwp: '',
    clientName: '',
    clientPhone: '',
    items: [{ description: '', price: 0, quantity: 1 }],
    ppn: 11,
    discount: 0,
    shipping: 0,
    bankName: '',
    bankAccount: '',
    bankHolder: '',
    notes: 'Pembayaran maks 7 hari setelah invoice terbit.',
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx src/lib/invoice.test.ts`
Expected: PASS — prints `invoice.ts checks passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/invoice.ts src/lib/invoice.test.ts
git commit -m "feat(invoice): add emptyInvoice default-state factory"
```

---

## Task 2: Wire `InvoiceEditor.tsx` to consume the module

**Files:**
- Modify: `src/components/InvoiceEditor.tsx`

**Interfaces:**
- Consumes: `computeTotals`, `toDbRow`, `emptyInvoice` from `../lib/invoice` (produced in Task 1).
- Produces: no new exports. The component's external behavior is unchanged.

- [ ] **Step 1: Update imports**

In `src/components/InvoiceEditor.tsx`, replace:

```ts
import { formatRupiah, generateInvoiceNumber } from '../lib/utils';
```

with:

```ts
import { formatRupiah } from '../lib/utils';
import { computeTotals, toDbRow, emptyInvoice } from '../lib/invoice';
```

- [ ] **Step 2: Replace the `useState` initializer**

Replace:

```ts
  const [data, setData] = useState<InvoiceData>({
    invoiceNumber: generateInvoiceNumber(),
    poNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    senderName: '',
    senderAddress: '',
    senderNpwp: '',
    clientName: '',
    clientPhone: '',
    items: [{ description: '', price: 0, quantity: 1 }],
    ppn: 11,
    discount: 0,
    shipping: 0,
    bankName: '',
    bankAccount: '',
    bankHolder: '',
    notes: 'Pembayaran maks 7 hari setelah invoice terbit.',
  });
```

with:

```ts
  const [data, setData] = useState<InvoiceData>(emptyInvoice);
```

- [ ] **Step 3: Replace the inline math**

Replace:

```ts
  const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const ppnAmount = subtotal * (data.ppn / 100);
  const total = subtotal + ppnAmount - data.discount + data.shipping;
```

with:

```ts
  const totals = computeTotals(data);
```

- [ ] **Step 4: Replace the `handleSave` insert payload**

In `handleSave`, replace:

```ts
    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      invoice_number: data.invoiceNumber,
      client_name: data.clientName,
      issue_date: data.issueDate,
      due_date: data.dueDate,
      total_amount: total,
      status: 'UNPAID',
      data: {
        items: data.items,
        ppn: data.ppn,
        discount: data.discount,
        shipping: data.shipping,
        bank_name: data.bankName,
        bank_account: data.bankAccount,
        bank_holder: data.bankHolder,
        notes: data.notes,
        sender_name: data.senderName,
        sender_address: data.senderAddress,
        sender_npwp: data.senderNpwp,
        client_phone: data.clientPhone,
        po_number: data.poNumber,
      }
    });
```

with:

```ts
    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      status: 'UNPAID',
      ...toDbRow(data, totals),
    });
```

- [ ] **Step 5: Update the `InvoicePreview` call site**

Replace:

```tsx
        <InvoicePreview
          data={data}
          subtotal={subtotal}
          ppnAmount={ppnAmount}
          total={total}
          isPro={isPro}
          profile={profile}
          user={user}
          onDownload={handleDownload}
          onWhatsApp={handleWhatsApp}
          onSave={handleSave}
        />
```

with:

```tsx
        <InvoicePreview
          data={data}
          subtotal={totals.subtotal}
          ppnAmount={totals.ppnAmount}
          total={totals.total}
          isPro={isPro}
          profile={profile}
          user={user}
          onDownload={handleDownload}
          onWhatsApp={handleWhatsApp}
          onSave={handleSave}
        />
```

- [ ] **Step 6: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors. (tsconfig extends `astro/tsconfigs/strict`; the change is type-clean.)

- [ ] **Step 7: Build**

Run: `npm run build`
Expected: build succeeds with no errors. Catches any import/export resolution mistake.

- [ ] **Step 8: Manual dev smoke**

Run: `npm run dev`
Open `http://localhost:4321/`. Confirm:
- The Invoice editor renders (form on the left, preview on the right).
- The preview shows `INVOICE` and a generated `INV/YYYY/MM/DD/NNN` number.
- Default PPN input shows `11`.
- Changing an item price updates Subtotal / PPN / Total in the preview.
- No console errors.

- [ ] **Step 9: Commit**

```bash
git add src/components/InvoiceEditor.tsx
git commit -m "refactor(editor): consume invoice module (computeTotals, toDbRow, emptyInvoice)"
```

---

## Verification Summary

After Task 2, the wiring is complete. Final checks:

- [ ] `npx tsx src/lib/invoice.test.ts` — prints `invoice.ts checks passed`.
- [ ] `npx tsc --noEmit` — no type errors.
- [ ] `npm run build` — succeeds.
- [ ] Dev smoke — editor renders, totals react to input.

## Notes for the implementer

- `npx tsx` fetches `tsx` on first run if not cached. No install, no `package.json` change.
- The `...toDbRow(data, totals)` spread places `data` (the JSONB payload) inside the insert object alongside `user_id` and `status`. Field order does not matter to Supabase insert.
- Do not add `fromDbRow`, a test runner, or move the types. Those are explicitly out of scope (see spec).
- If `npx tsc --noEmit` reports errors only in `.astro` files unrelated to this change (e.g. pre-existing), do not fix them — that is out of scope. Only block on errors in `src/lib/invoice.ts`, `src/lib/invoice.test.ts`, or `src/components/InvoiceEditor.tsx`.
