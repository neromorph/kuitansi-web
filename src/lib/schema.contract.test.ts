// Integration test: contract between TS write/read shapes and the SQL schema.
// Seam: the `invoices` table in supabase/migrations/*.sql.
// Catches drift if a column or jsonb key is renamed on one side only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { computeTotals, toDbRow, emptyInvoice } from './invoice';
import type { InvoiceData } from './types';
import type { StoredInvoice } from './invoiceStore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationPath = join(
  __dirname,
  '..',
  '..',
  'supabase',
  'migrations',
  '20230801000000_initial_schema.sql',
);
const sql = readFileSync(migrationPath, 'utf8');

function extractTable(name: string): string {
  const re = new RegExp(`CREATE TABLE ${name}\\s*\\(([^]*?)\\n\\);`);
  const m = re.exec(sql);
  assert.ok(m, `table ${name} not found in migration`);
  return m[1];
}

// Pull top-level column names from a CREATE TABLE body.
// Skips constraint-only lines; keeps inline CHECK/PK on column lines.
function columnNames(tableBody: string): Set<string> {
  const cols = new Set<string>();
  for (const line of tableBody.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('--')) continue;
    const upper = t.toUpperCase();
    if (
      upper.startsWith('CONSTRAINT') ||
      upper.startsWith('PRIMARY KEY') ||
      upper.startsWith('FOREIGN') ||
      upper.startsWith('UNIQUE')
    ) {
      continue;
    }
    const m = /^([a-z_]+)\s/.exec(t);
    if (m) cols.add(m[1]);
  }
  return cols;
}

const invoicesBody = extractTable('invoices');
const invoicesCols = columnNames(invoicesBody);

const sample: InvoiceData = {
  ...emptyInvoice(),
  invoiceNumber: 'INV/2026/01/01/001',
  clientName: 'Klien B',
  issueDate: '2026-01-01',
  dueDate: '2026-01-08',
  items: [{ description: 'Jasa', price: 100000, quantity: 2 }],
};

// ─── 1. Write-side scalar keys are real SQL columns ───
// toDbRow() output is the row an INSERT sends. Every scalar key must
// be a column, otherwise the insert fails at the DB.
{
  const row = toDbRow(sample, computeTotals(sample));
  const scalarKeys = Object.keys(row).filter((k) => k !== 'data');
  for (const k of scalarKeys) {
    assert.ok(
      invoicesCols.has(k),
      `toDbRow key "${k}" is not a column in invoices schema`,
    );
  }
  assert.ok(invoicesCols.has('data'), 'jsonb data column must exist');
  console.log('✓ toDbRow scalar keys map to real SQL columns');
}

// ─── 2. Read-side (StoredInvoice) projects only existing columns ───
// listInvoices cloud path does select(*). The StoredInvoice shape must
// be a subset of schema columns so the projection never misses.
{
  const storedKeys: (keyof StoredInvoice)[] = [
    'id',
    'invoice_number',
    'client_name',
    'total_amount',
    'status',
    'created_at',
  ];
  for (const k of storedKeys) {
    assert.ok(
      invoicesCols.has(k),
      `StoredInvoice key "${k}" is not a column in invoices schema`,
    );
  }
  console.log('✓ StoredInvoice shape is a subset of invoices schema');
}

// ─── 3. Write→Read round-trip at the shape level ───
// Build a row as it would sit in the DB: toDbRow output plus the
// DB-generated columns (id, user_id, status, created_at). Project it
// the way loadCloud does ({ ...row, id: String(row.id) }) and verify
// the values the reader would see match what the writer put in.
// Source of truth = the sample input, not the writer code.
{
  const totals = computeTotals(sample);
  const written = toDbRow(sample, totals);
  const storedRow = {
    id: 'a1b2c3d4-0000-0000-0000-000000000001',
    user_id: 'u1',
    ...written,
    status: 'UNPAID',
    created_at: '2026-02-02T00:00:00Z',
  };

  // Mirror loadCloud's mapping exactly.
  const projected: StoredInvoice = {
    id: String(storedRow.id),
    invoice_number: storedRow.invoice_number,
    client_name: storedRow.client_name,
    total_amount: storedRow.total_amount,
    status: storedRow.status,
    created_at: storedRow.created_at,
  };

  assert.equal(projected.invoice_number, sample.invoiceNumber);
  assert.equal(projected.client_name, sample.clientName);
  assert.equal(projected.total_amount, totals.total);
  assert.equal(projected.status, 'UNPAID');
  assert.equal(typeof projected.id, 'string');
  console.log('✓ write→read round-trip shape projection OK');
}

// ─── 4. status CHECK constraint admits the statuses the app uses ───
{
  const checkMatch = /CHECK\s*\(\s*status\s+IN\s*\(([^)]*)\)/i.exec(invoicesBody);
  assert.ok(checkMatch, 'status CHECK constraint not found in invoices schema');
  const allowed = checkMatch![1].match(/'([A-Z]+)'/g)!.map((s) => s.slice(1, -1));
  for (const s of ['DRAFT', 'UNPAID', 'PAID']) {
    assert.ok(allowed.includes(s), `status "${s}" not allowed by CHECK constraint`);
  }
  console.log('✓ status CHECK admits DRAFT/UNPAID/PAID');
}

console.log('\nAll schema-contract integration tests passed.');
