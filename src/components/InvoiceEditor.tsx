import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah, generateInvoiceNumber } from '../lib/utils';
import { computeTotals, toDbRow, emptyInvoice } from '../lib/invoice';
import type { InvoiceData } from '../lib/types';
import InvoiceForm from './InvoiceForm';
import InvoicePreview from './InvoicePreview';

// ─── Icons ──────────────────────────────────────────────────────
const IconFile = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
);
const IconEye = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
);
const IconGrid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
);
const IconSettings = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
);
const IconDownload = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const IconWhatsApp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
);
const IconSave = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
);

const IconEmpty = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
);

// ─── Types ──────────────────────────────────────────────────────
type ViewId = 'form' | 'preview' | 'dashboard' | 'settings';

interface AppState {
  isPro: boolean;
  settings: {
    shopName: string; address: string; npwp: string;
    bankName: string; bankAccount: string; bankHolder: string;
    logoUrl: string; stampUrl: string; qrisUrl: string;
  };
  clients: { name: string; phone: string }[];
  invoices: any[];
}

// ─── Main Component ─────────────────────────────────────────────
export default function InvoiceEditor() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPro, setIsPro] = useState(false);
  const [view, setView] = useState<ViewId>('form');
  const [toast, setToast] = useState('');

  const [data, setData] = useState<InvoiceData>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_data') : null;
    if (saved) return JSON.parse(saved);
    return { ...emptyInvoice(), invoiceNumber: generateInvoiceNumber(), issueDate: new Date().toISOString().split('T')[0] };
  });

  const [appState, setAppState] = useState<AppState>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_app_state') : null;
    if (saved) return JSON.parse(saved);
    return {
      isPro: false,
      settings: { shopName: '', address: '', npwp: '', bankName: '', bankAccount: '', bankHolder: '', logoUrl: '', stampUrl: '', qrisUrl: '' },
      clients: [
        { name: 'PT Maju Jaya', phone: '6281234567890' },
        { name: 'Budi Santoso', phone: '6289876543210' },
        { name: 'Toko Sejahtera', phone: '6281122334455' },
      ],
      invoices: [
        { id: 1, invoice_number: 'INV/2025/01/10/042', client_name: 'PT Maju Jaya', total_amount: 2500000, status: 'PAID', created_at: '2025-01-10T08:00:00Z' },
        { id: 2, invoice_number: 'INV/2025/01/12/089', client_name: 'Budi Santoso', total_amount: 875000, status: 'UNPAID', created_at: '2025-01-12T10:30:00Z' },
        { id: 3, invoice_number: 'INV/2025/01/14/103', client_name: 'Toko Sejahtera', total_amount: 4500000, status: 'UNPAID', created_at: '2025-01-14T14:15:00Z' },
      ],
    };
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
          if (data) {
            setProfile(data);
            setIsPro(data.is_pro);
            setAppState(s => ({ ...s, isPro: data.is_pro }));
            setData(d => ({
              ...d,
              senderName: data.company_name || d.senderName,
              senderAddress: data.address || d.senderAddress,
            }));
          }
        });
      }
    });
  }, []);

  // Auto-save
  useEffect(() => {
    const t = setInterval(() => {
      localStorage.setItem('invoice_data', JSON.stringify(data));
      localStorage.setItem('invoice_app_state', JSON.stringify(appState));
    }, 3000);
    return () => clearInterval(t);
  }, [data, appState]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }, []);

  const totals = computeTotals(data);

  const handleDownload = async () => {
    const html2pdf = (await import('html2pdf.js')).default;
    const element = document.getElementById('pdf-template');
    if (!element) return;
    html2pdf().set({
      margin: 0,
      filename: `${data.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(element).save();
  };

  const handleWhatsApp = () => {
    const text = `Halo ${data.clientName}, berikut ringkasan tagihan Anda:\n\nNo. Invoice: ${data.invoiceNumber}\nTotal: ${formatRupiah(totals.total)}\n\nSilakan cek dokumen PDF yang saya lampirkan. Terima kasih!`;
    window.open(`https://wa.me/${data.clientPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleSave = async () => {
    if (!user) { showToast('Simpan invoice butuh akun Pro'); return; }
    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      status: 'UNPAID',
      ...toDbRow(data, totals),
    });
    if (error) showToast('Gagal menyimpan: ' + error.message);
    else {
      const inv = {
        id: Date.now(),
        invoice_number: data.invoiceNumber,
        client_name: data.clientName,
        total_amount: totals.total,
        status: 'UNPAID',
        created_at: new Date().toISOString(),
      };
      setAppState(s => ({ ...s, invoices: [inv, ...s.invoices] }));
      showToast('Invoice disimpan');
      setView('dashboard');
    }
  };



  const navItems: { id: ViewId; label: string; icon: React.ReactNode }[] = [
    { id: 'form', label: 'Buat Invoice', icon: <IconFile /> },
    { id: 'preview', label: 'Preview', icon: <IconEye /> },
    { id: 'dashboard', label: 'Riwayat', icon: <IconGrid /> },
    { id: 'settings', label: 'Pengaturan', icon: <IconSettings /> },
  ];

  return (
    <>
      {/* Top Nav */}
      <nav className="top-nav no-print">
        <div className="top-nav-inner">
          <div className="brand">
            <img src="/favicon.png" alt="" className="brand-logo" />
            <span>kuitansi.web.id</span>
            <span className="brand-badge">Beta</span>
          </div>
          <div className="nav-segments">
            {navItems.map(item => (
              <button
                key={item.id}
                className={`nav-seg ${view === item.id ? 'active' : ''}`}
                onClick={() => { setView(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        {/* VIEW: Form */}
        <section className={`view ${view === 'form' || view === 'preview' ? 'active' : ''}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Kolom kiri: Banner + Form */}
            <div className={`lg:col-span-7 ${view === 'preview' ? 'hidden lg:block' : 'block'}`}>
              <h2 className="section-title">Buat Invoice Baru</h2>

              {!isPro && (
                <div className="pro-banner no-print">
                  <h3>Mode Guest</h3>
                  <p>Login & Upgrade Pro untuk menyimpan riwayat, menghilangkan watermark, dan auto-fill data toko.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => showToast('Login segera hadir')}>Login / Daftar</button>
                </div>
              )}

              <InvoiceForm data={data} setData={setData} isPro={isPro} />

              <div className="action-bar no-print">
                <button className="btn btn-primary lg:hidden" onClick={() => setView('preview')}>Lihat Preview</button>
                <button className="btn btn-secondary hidden lg:inline-flex" onClick={handleDownload}>Download PDF</button>
              </div>
            </div>

            {/* Kolom kanan: Live Preview (desktop, sticky) */}
            <div className={`lg:col-span-5 lg:sticky lg:top-6 ${view === 'preview' ? 'block' : 'hidden'} lg:block`}>
              <div className="hidden lg:flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-700">Live Preview</span>
                <span className="bg-emerald-50 text-emerald-600 text-[10px] font-medium px-2 py-0.5 rounded">Auto Update</span>
              </div>
              <button className="btn btn-ghost btn-sm lg:hidden mb-2" onClick={() => setView('form')}>← Kembali ke Form</button>
              <div className="origin-top lg:zoom-[0.65]">
                <InvoicePreview
                  data={data}
                  subtotal={totals.subtotal}
                  ppnAmount={totals.ppnAmount}
                  total={totals.total}
                  isPro={isPro}
                  profile={profile}
                  user={user}
                  onDownload={handleDownload}
                  onWhatsApp={handleWhatsApp}
                  onSave={handleSave}
                />
              </div>
            </div>
          </div>
        </section>


        {/* VIEW: Dashboard */}
        <section className={`view ${view === 'dashboard' ? 'active' : ''}`}>
          <h2 className="section-title">Riwayat Invoice</h2>
          {appState.invoices.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><IconEmpty /></div>
              <h3>Belum ada invoice</h3>
              <p>Buat invoice pertama Anda sekarang.</p>
              <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} onClick={() => setView('form')}>Buat Invoice</button>
            </div>
          ) : (
            <div className="invoice-list">
              {appState.invoices.map(inv => (
                <div key={inv.id} className="invoice-card">
                  <div className="invoice-card-left">
                    <div className="invoice-card-id">{inv.invoice_number}</div>
                    <div className="invoice-card-client">{inv.client_name}</div>
                    <div className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</div>
                  </div>
                  <div className="invoice-card-right">
                    <div className="invoice-card-amount">{formatRupiah(inv.total_amount)}</div>
                    <span className={`badge ${inv.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}>{inv.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* VIEW: Settings */}
        <section className={`view ${view === 'settings' ? 'active' : ''}`}>
          <h2 className="section-title">Pengaturan Toko</h2>
          <div className="settings-grid">
            <div className="settings-section">
              <h3>Profil Toko</h3>
              <div className="avatar-upload">Logo</div>
              <div className="field">
                <label>Nama Toko</label>
                <input type="text" value={appState.settings.shopName} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, shopName: e.target.value } }))} placeholder="Nama toko atau brand" />
              </div>
              <div className="field">
                <label>Alamat</label>
                <textarea value={appState.settings.address} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, address: e.target.value } }))} rows={2} placeholder="Alamat lengkap" />
              </div>
              <div className="field">
                <label>NPWP</label>
                <input type="text" value={appState.settings.npwp} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, npwp: e.target.value } }))} placeholder="09.123.456.7-123.000" />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => showToast('Pengaturan disimpan')}>Simpan Profil</button>
            </div>

            <div className="settings-section">
              <h3>Rekening Bank Default</h3>
              <div className="field">
                <label>Nama Bank</label>
                <input type="text" value={appState.settings.bankName} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, bankName: e.target.value } }))} placeholder="BCA, Mandiri, dll" />
              </div>
              <div className="field">
                <label>No. Rekening</label>
                <input type="text" value={appState.settings.bankAccount} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, bankAccount: e.target.value } }))} placeholder="1234567890" />
              </div>
              <div className="field">
                <label>A/N Rekening</label>
                <input type="text" value={appState.settings.bankHolder} onChange={e => setAppState(s => ({ ...s, settings: { ...s.settings, bankHolder: e.target.value } }))} placeholder="Nama pemilik rekening" />
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => showToast('Pengaturan disimpan')}>Simpan Bank</button>
            </div>

            <div className="settings-section">
              <h3>Status Akun</h3>
              <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-3)' }}>Saat ini: <strong>{isPro ? 'Pro' : 'Guest'}</strong></p>
              <div className="field">
                <label>Upload Stempel</label>
                <div className="avatar-upload" style={{ borderRadius: 'var(--radius-sm)', width: '100%', height: 80 }}>Stempel / Tanda Tangan</div>
              </div>
              <div className="field">
                <label>Upload QRIS</label>
                <div className="avatar-upload" style={{ borderRadius: 'var(--radius-sm)', width: '100%', height: 80 }}>QRIS Code</div>
              </div>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 'var(--space-2)' }} onClick={() => showToast('Upgrade segera hadir')}>Upgrade ke Pro</button>
            </div>

            <div className="settings-section">
              <h3>Daftar Klien</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {appState.clients.map((c, i) => (
                  <div key={i} className="card-flat" style={{ padding: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{c.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted)' }}>{c.phone}</div>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => setAppState(s => ({ ...s, clients: s.clients.filter((_, idx) => idx !== i) }))}>Hapus</button>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => {
                const name = prompt('Nama klien:');
                if (!name) return;
                const phone = prompt('No. WhatsApp:');
                setAppState(s => ({ ...s, clients: [...s.clients, { name, phone: phone || '' }] }));
              }}>+ Tambah Klien</button>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Tabs */}
      <nav className="bottom-tabs no-print">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`bottom-tab ${view === item.id ? 'active' : ''}`}
            onClick={() => { setView(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </>
  );
}

