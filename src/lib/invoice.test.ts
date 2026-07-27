import assert from 'node:assert/strict';
import { computeTotals, toDbRow, emptyInvoice } from './invoice';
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

const fresh = emptyInvoice();
assert.equal(fresh.items.length, 1);
assert.equal(fresh.items[0].quantity, 1);
assert.equal(fresh.ppn, 11);
assert.equal(fresh.discount, 0);
assert.match(fresh.invoiceNumber, /^INV\/\d{4}\/\d{2}\/\d{2}\/\d{3}$/);

console.log('invoice.ts checks passed');
