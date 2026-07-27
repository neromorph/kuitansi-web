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
