import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah } from '../lib/utils';
import ProUpgradeButton from './ui/ProUpgradeButton';

interface LocalInvoice {
  id: number;
  invoice_number: string;
  client_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

interface CloudInvoice {
  id: string;
  invoice_number: string;
  client_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

export default function RiwayatPage() {
  const [local, setLocal] = useState<LocalInvoice[]>([]);
  const [cloud, setCloud] = useState<CloudInvoice[]>([]);
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawLocal = localStorage.getItem('invoice_app_invoices');
    if (rawLocal) {
      try { setLocal(JSON.parse(rawLocal)); } catch { /* corrupt JSON, ignore */ }
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session?.user) { setLoading(false); return; }
      const { data: prof } = await supabase.from('profiles').select('is_pro').eq('id', session.user.id).single();
      const pro = prof?.is_pro ?? false;
      setIsPro(pro);
      if (pro) {
        const { data } = await supabase
          .from('invoices')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });
        if (data) setCloud(data as CloudInvoice[]);
      }
      setLoading(false);
    });
  }, []);

  const card = (inv: { invoice_number: string; client_name: string; total_amount: number; status: string; created_at: string }, source: 'Lokal' | 'Cloud') => (
    <div className="invoice-card" key={`${source}-${inv.invoice_number}`}>
      <div className="invoice-card-left">
        <p className="invoice-card-id">{inv.invoice_number} <span className="badge badge-unpaid" style={{ marginLeft: 6 }}>{source}</span></p>
        <p className="invoice-card-client">{inv.client_name}</p>
        <p className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</p>
      </div>
      <div className="invoice-card-right">
        <p className="invoice-card-amount">{formatRupiah(inv.total_amount)}</p>
        <span className={`badge ${inv.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}>{inv.status}</span>
      </div>
    </div>
  );

  const empty = (local.length === 0 && cloud.length === 0);

  return (
    <>
      {!isPro && (
        <div className="pro-banner">
          <h3>Sinkronisasi Cloud 🔒</h3>
          <p>Akses invoice Anda di mana saja. Simpan riwayat ke cloud, sinkron antar perangkat.</p>
          <ProUpgradeButton />
        </div>
      )}
      {isPro && (
        <div className="pro-banner" style={{ background: 'var(--surface-warm)', color: 'var(--fg)' }}>
          <h3>Cloud Sync Aktif</h3>
          <p className="text-muted text-sm" style={{ color: 'var(--muted)' }}>Invoice tersimpan di cloud, sinkron antar perangkat.</p>
        </div>
      )}

      {loading ? (
        <p className="text-muted">Memuat data...</p>
      ) : empty ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <h3>Belum ada invoice</h3>
          <p>Buat invoice pertama Anda <a href="/">di sini</a>.</p>
        </div>
      ) : (
        <div className="invoice-list">
          {cloud.map(inv => card(inv, 'Cloud'))}
          {local.map(inv => card(inv, 'Lokal'))}
        </div>
      )}

      <a href="/" className="btn btn-ghost btn-sm" style={{ marginTop: 'var(--space-6)' }}>← Buat Invoice Baru</a>
    </>
  );
}
