import { useState, useEffect } from 'react';
import { formatRupiah } from '../lib/utils';
import ProUpgradeButton from './ui/ProUpgradeButton';
import { useSession } from '../lib/useSession';
import { listInvoices, type StoredInvoice } from '../lib/invoiceStore';

export default function RiwayatPage() {
  const [invoices, setInvoices] = useState<StoredInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const { isPro, user, loading: authLoading } = useSession();

  useEffect(() => {
    if (authLoading) return;
    listInvoices(isPro, user?.id).then(result => {
      setInvoices(result);
      setLoading(false);
    });
  }, [isPro, user, authLoading]);

  const card = (inv: StoredInvoice) => (
    <div className="invoice-card" key={inv.id}>
      <div className="invoice-card-left">
        <p className="invoice-card-id">{inv.invoice_number}</p>
        <p className="invoice-card-client">{inv.client_name}</p>
        <p className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</p>
      </div>
      <div className="invoice-card-right">
        <p className="invoice-card-amount">{formatRupiah(inv.total_amount)}</p>
        <span className={`badge ${inv.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}>{inv.status}</span>
      </div>
    </div>
  );

  const empty = invoices.length === 0;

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
          {invoices.map(inv => card(inv))}
        </div>
      )}

      <a href="/" className="btn btn-ghost btn-sm" style={{ marginTop: 'var(--space-6)' }}>← Buat Invoice Baru</a>
    </>
  );
}
