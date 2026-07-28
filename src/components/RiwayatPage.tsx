import { useState, useEffect } from 'react';
import { formatRupiah } from '../lib/utils';
import ProUpgradeButton from './ui/ProUpgradeButton';
import { useSession } from '../lib/useSession';
import { listInvoices, type StoredInvoice } from '../lib/invoiceStore';

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
const IconDownload = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const IconWhatsApp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
);

export default function RiwayatPage() {
  const [invoices, setInvoices] = useState<StoredInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'PAID' | 'UNPAID'>('all');
  const { isPro, user, loading: authLoading } = useSession();

  useEffect(() => {
    if (authLoading) return;
    listInvoices(isPro, user?.id).then(result => {
      setInvoices(result);
      setLoading(false);
    });
  }, [isPro, user, authLoading]);

  const filtered = invoices.filter(inv => {
    const q = search.toLowerCase();
    const matchesSearch = (inv.invoice_number + ' ' + inv.client_name).toLowerCase().includes(q);
    const matchesFilter = filter === 'all' || inv.status === filter;
    return matchesSearch && matchesFilter;
  });

  const toggleStatus = (inv: StoredInvoice) => {
    setInvoices(prev => prev.map(i => i.id === inv.id ? { ...i, status: i.status === 'PAID' ? 'UNPAID' : 'PAID' } : i));
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(i => i.id !== id));
    const local = JSON.parse(localStorage.getItem('invoice_app_invoices') || '[]');
    localStorage.setItem('invoice_app_invoices', JSON.stringify(local.filter((i: any) => String(i.id) !== id)));
  };

  const handleDownload = (inv: StoredInvoice) => {
    // ponytail: placeholder — needs full invoice data reconstruction for PDF
    alert('Download PDF untuk ' + inv.invoice_number + ' segera hadir');
  };

  const handleWA = (inv: StoredInvoice) => {
    let phone = '';
    // ponytail: phone not in StoredInvoice, would need full data
    if (!phone) { alert('Nomor WhatsApp tidak tersedia'); return; }
    if (!phone.startsWith('62')) phone = '62' + phone.replace(/^0/, '');
    const text = `Halo ${inv.client_name}, berikut ringkasan tagihan Anda:\n\nNo. Invoice: ${inv.invoice_number}\nTotal: ${formatRupiah(inv.total_amount)}\n\nSilakan cek dokumen PDF yang saya lampirkan. Terima kasih!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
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
            {filtered.map(inv => (
              <div className="invoice-card" key={inv.id}>
                <div className="invoice-card-left">
                  <div className="invoice-card-id">{inv.invoice_number}</div>
                  <div className="invoice-card-client">{inv.client_name}</div>
                  <div className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</div>
                  <div className="invoice-card-actions">
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleDownload(inv)} aria-label="Download PDF" title="Download PDF">
                      <IconDownload />
                    </button>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleWA(inv)} aria-label="Kirim WA" title="Kirim WA">
                      <IconWhatsApp />
                    </button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => deleteInvoice(inv.id)}>
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="invoice-card-right">
                  <div className="invoice-card-amount">{formatRupiah(inv.total_amount)}</div>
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
