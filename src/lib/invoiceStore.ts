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

function loadLocal(): StoredInvoice[] {
  const raw = localStorage.getItem('invoice_app_invoices');
  if (!raw) return [];
  try {
    const items = JSON.parse(raw);
    return items.map((inv: any) => ({ ...inv, id: String(inv.id) }));
  } catch {
    return [];
  }
}

async function loadCloud(userId: string): Promise<StoredInvoice[]> {
  const supabase = await getSup();
  const { data } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []) as StoredInvoice[];
}

export async function listInvoices(isPro: boolean, userId?: string | null): Promise<StoredInvoice[]> {
  const local = loadLocal();
  if (!isPro || !userId) return local;
  const cloud = await loadCloud(userId);
  return [...cloud, ...local];
}
