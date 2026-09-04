export interface StoredInvoice {
  id: string;
  invoice_number: string;
  client_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

// Lazy supabase so tests load the module without Astro env vars.
let supabasePromise: Promise<any> | null = null;
async function getSup(): Promise<any> {
  if (!supabasePromise) {
    supabasePromise = import('./supabase').then(m => m.supabase);
  }
  return supabasePromise;
}

// Cloud-only. Guest invoice history was never implemented (nothing ever wrote
// to the old `invoice_app_invoices` localStorage key), so there is no local
// path. Optional client param exists so tests can pass a fake backend.
export async function listInvoices(client?: any): Promise<StoredInvoice[]> {
  const supabase = client ?? await getSup();
  const { data } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []) as StoredInvoice[];
}
