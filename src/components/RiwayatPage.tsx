import { useState, useEffect } from 'react';
import { formatRupiah } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/useSession';
import { listInvoices, type StoredInvoice } from '../lib/invoiceStore';

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
export default function RiwayatPage() {
  const [invoices, setInvoices] = useState<StoredInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'PAID' | 'UNPAID'>('all');
  const { loading: authLoading } = useSession();

  useEffect(() => {
    if (authLoading) return;
    listInvoices().then(result => {
      setInvoices(result);
      setLoading(false);
    });
  }, [authLoading]);

  const filtered = invoices.filter(inv => {
    const q = search.toLowerCase();
    const matchesSearch = (inv.invoice_number + ' ' + inv.client_name).toLowerCase().includes(q);
    const matchesFilter = filter === 'all' || inv.status === filter;
    return matchesSearch && matchesFilter;
  });

  const toggleStatus = (inv: StoredInvoice) => {
    setInvoices(prev => prev.map(i => i.id === inv.id ? { ...i, status: i.status === 'PAID' ? 'UNPAID' : 'PAID' } : i));
  };

  const deleteInvoice = async (id: string) => {
    setInvoices(prev => prev.filter(i => i.id !== id));
    await supabase.from('invoices').delete().eq('id', id);
  };

  return (
    <>
      <h2 className="section-title">Riwayat Invoice</h2>

      {loading ? (
        <p className="text-muted">Memuat data...</p>
      ) : invoices.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <h3>Belum ada invoice</h3>
          <p>Buat invoice pertama Anda sekarang.</p>
          <a href="/" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>Buat Invoice</a>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="dashboard-toolbar no-print">
            <div className="dashboard-search">
              <IconSearch />
              <input
                type="text"
                placeholder="Cari invoice..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-chips">
              <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Semua</button>
              <button className={`filter-chip ${filter === 'UNPAID' ? 'active' : ''}`} onClick={() => setFilter('UNPAID')}>Belum Bayar</button>
              <button className={`filter-chip ${filter === 'PAID' ? 'active' : ''}`} onClick={() => setFilter('PAID')}>Lunas</button>
            </div>
          </div>

          <div className="invoice-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <h3>Tidak ada Invoice yang cocok</h3>
                <p>Ubah kata kunci atau pilih Semua.</p>
              </div>
            ) : filtered.map(inv => (
              <div className="invoice-card" key={inv.id}>
                <div className="invoice-card-left">
                  <div className="invoice-card-id">{inv.invoice_number}</div>
                  <div className="invoice-card-client">{inv.client_name}</div>
                  <div className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</div>
                  <div className="invoice-card-actions">
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => deleteInvoice(inv.id)}>
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="invoice-card-right">
                  <div className="invoice-card-amount tabular-nums">{formatRupiah(inv.total_amount)}</div>
                  <button
                    className={`badge ${inv.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}
                    onClick={() => toggleStatus(inv)}
                    style={{ cursor: 'pointer', border: 'none', background: 'none', padding: 0 }}
                    title="Klik untuk ubah status"
                  >
                    {inv.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
