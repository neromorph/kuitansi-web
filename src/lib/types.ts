export interface InvoiceItem {
  description: string;
  price: number;
  quantity: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  poNumber: string;
  issueDate: string;
  dueDate: string;
  senderName: string;
  senderAddress: string;
  senderNpwp: string;
  clientName: string;
  clientPhone: string;
  items: InvoiceItem[];
  ppn: number;
  discount: number;
  shipping: number;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  notes: string;
}
