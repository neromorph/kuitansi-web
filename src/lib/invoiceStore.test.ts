import assert from 'node:assert/strict';
import { listInvoices } from './invoiceStore';

// polyfill for Node (no global localStorage)
const mem = new Map<string, string>();
globalThis.localStorage ??= {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => mem.set(k, v),
  removeItem: (k: string) => mem.delete(k),
} as any;

async function main() {
  // ─── 1. Empty localStorage returns [] ───
  {
    localStorage.removeItem('invoice_app_invoices');
    const result = await listInvoices(false);
    assert.deepEqual(result, []);
    console.log('✓ no invoices, guest → [] OK');
  }

  // ─── 2. Guest-only reads localStorage ───
  {
    localStorage.setItem('invoice_app_invoices', JSON.stringify([
      { id: 1, invoice_number: 'INV/001', client_name: 'A', total_amount: 100, status: 'UNPAID', created_at: '2025-01-01T00:00:00Z' },
      { id: 2, invoice_number: 'INV/002', client_name: 'B', total_amount: 200, status: 'PAID', created_at: '2025-01-02T00:00:00Z' },
    ]));
    const result = await listInvoices(false);
    assert.equal(result.length, 2);
    assert.equal(result[0].invoice_number, 'INV/001');
    assert.equal(result[1].invoice_number, 'INV/002');
    console.log('✓ guest reads local invoices OK');
  }

  // ─── 3. Corrupt JSON is handled ───
  {
    localStorage.setItem('invoice_app_invoices', '{broken');
    const result = await listInvoices(false);
    assert.deepEqual(result, []);
    console.log('✓ corrupt JSON returns [] OK');
  }

  // ─── 4. Pro without userId returns local-only ───
  {
    localStorage.setItem('invoice_app_invoices', JSON.stringify([
      { id: 99, invoice_number: 'INV/099', client_name: 'C', total_amount: 300, status: 'UNPAID', created_at: '2025-01-03T00:00:00Z' },
    ]));
    const result = await listInvoices(true, null);
    assert.equal(result.length, 1);
    assert.equal(result[0].invoice_number, 'INV/099');
    console.log('✓ isPro without userId → local-only OK');
  }

  localStorage.removeItem('invoice_app_invoices');
  console.log('\nAll invoiceStore tests passed.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
