import assert from 'node:assert/strict';
import { listInvoices } from './invoiceStore';

// Fake supabase client: from().select().order() → { data }
function fakeClient(rows: any[] | null) {
  return {
    from: (_table: string) => ({
      select: (_cols: string) => ({
        order: async (_col: string, _opts: object) => ({ data: rows }),
      }),
    }),
  };
}

async function main() {
  // ─── 1. Cloud rows pass through ───
  {
    const rows = [
      { id: 'uuid-1', invoice_number: 'INV/001', client_name: 'A', total_amount: 100, status: 'UNPAID', created_at: '2025-01-01T00:00:00Z' },
      { id: 'uuid-2', invoice_number: 'INV/002', client_name: 'B', total_amount: 200, status: 'PAID', created_at: '2025-01-02T00:00:00Z' },
    ];
    const result = await listInvoices(fakeClient(rows));
    assert.deepEqual(result, rows);
    console.log('✓ cloud rows pass through OK');
  }

  // ─── 2. Null data returns [] ───
  {
    const result = await listInvoices(fakeClient(null));
    assert.deepEqual(result, []);
    console.log('✓ null data → [] OK');
  }

  console.log('\nAll invoiceStore tests passed.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
