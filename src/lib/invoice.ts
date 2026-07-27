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
