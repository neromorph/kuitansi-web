import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah } from '../lib/utils';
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
const IconBack = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
);

interface AppSettings {
  shopName: string; address: string; npwp: string;
  bankName: string; bankAccount: string; bankHolder: string;
  logoUrl: string; stampUrl: string; qrisUrl: string;
}

interface Client { name: string; phone: string; }
interface InvoiceRecord { id: number; invoice_number: string; client_name: string; total_amount: number; status: string; created_at: string; }

type ViewId = 'form' | 'preview' | 'dashboard' | 'settings';

function esc(s: string | undefined | null): string {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}

export default function InvoiceEditor() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPro, setIsPro] = useState(false);
  const [view, setView] = useState<ViewId>('form');
  const [toast, setToast] = useState('');
  const [showClientForm, setShowClientForm] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  const [data, setData] = useState<InvoiceData>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_data') : null;
    if (saved) return JSON.parse(saved);
    return { ...emptyInvoice(), invoiceNumber: generateInvoiceNumber(), issueDate: new Date().toISOString().split('T')[0] };
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_app_settings') : null;
    if (saved) return JSON.parse(saved);
    return { shopName: '', address: '', npwp: '', bankName: '', bankAccount: '', bankHolder: '', logoUrl: '', stampUrl: '', qrisUrl: '' };
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_app_clients') : null;
    if (saved) return JSON.parse(saved);
    return [
      { name: 'PT Maju Jaya', phone: '6281234567890' },
      { name: 'Budi Santoso', phone: '6289876543210' },
      { name: 'Toko Sejahtera', phone: '6281122334455' },
    ];
  });

  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('invoice_app_invoices') : null;
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, invoice_number: 'INV/2025/01/10/042', client_name: 'PT Maju Jaya', total_amount: 2500000, status: 'PAID', created_at: '2025-01-10T08:00:00Z' },
      { id: 2, invoice_number: 'INV/2025/01/12/089', client_name: 'Budi Santoso', total_amount: 875000, status: 'UNPAID', created_at: '2025-01-12T10:30:00Z' },
      { id: 3, invoice_number: 'INV/2025/01/14/103', client_name: 'Toko Sejahtera', total_amount: 4500000, status: 'UNPAID', created_at: '2025-01-14T14:15:00Z' },
    ];
  });

  // Auth
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
          if (data) {
            setProfile(data);
            setIsPro(data.is_pro);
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
      localStorage.setItem('invoice_app_settings', JSON.stringify(settings));
      localStorage.setItem('invoice_app_clients', JSON.stringify(clients));
      localStorage.setItem('invoice_app_invoices', JSON.stringify(invoices));
    }, 3000);
    return () => clearInterval(t);
  }, [data, settings, clients, invoices]);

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
    let phone = (data.clientPhone || '').replace(/\D/g, '');
    if (!phone) { showToast('Nomor WhatsApp klien kosong'); return; }
    if (!phone.startsWith('62')) phone = '62' + phone.replace(/^0/, '');
    const text = `Halo ${data.clientName}, berikut ringkasan tagihan Anda:\n\nNo. Invoice: ${data.invoiceNumber}\nTotal: ${formatRupiah(totals.total)}\n\nSilakan cek dokumen PDF yang saya lampirkan. Terima kasih!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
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
      const inv: InvoiceRecord = {
        id: Date.now(),
        invoice_number: data.invoiceNumber,
        client_name: data.clientName,
        total_amount: totals.total,
        status: 'UNPAID',
        created_at: new Date().toISOString(),
      };
      setInvoices(prev => [inv, ...prev]);
      showToast('Invoice disimpan');
      setView('dashboard');
    }
  };

  const navItems: { id: ViewId; label: string; icon: ReactNode }[] = [
    { id: 'form', label: 'Buat Invoice', icon: <IconFile /> },
    { id: 'preview', label: 'Preview', icon: <IconEye /> },
    { id: 'dashboard', label: 'Riwayat', icon: <IconGrid /> },
    { id: 'settings', label: 'Pengaturan', icon: <IconSettings /> },
  ];

  // Settings helpers
  const saveSettings = () => {
    localStorage.setItem('invoice_app_settings', JSON.stringify(settings));
    showToast('Pengaturan disimpan');
  };

  const addClient = () => {
    const name = newClientName.trim();
    if (!name) { showToast('Nama klien wajib diisi'); return; }
    setClients(prev => [...prev, { name, phone: newClientPhone.trim() }]);
    setNewClientName('');
    setNewClientPhone('');
    setShowClientForm(false);
    showToast('Klien ditambahkan');
  };

  const removeClient = (i: number) => {
    setClients(prev => prev.filter((_, idx) => idx !== i));
  };

  const removeInvoice = (id: number) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    showToast('Invoice dihapus');
  };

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
        <section className={`view ${view === 'form' ? 'active' : ''}`}>
          <div className="pane-layout">
            <div>
              {!isPro && (
                <div className="pro-banner no-print">
                  <h3>Mode Guest</h3>
                  <p>Login & Upgrade Pro untuk menyimpan riwayat, menghilangkan watermark, dan auto-fill data toko.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => showToast('Login segera hadir')}>Login / Daftar</button>
                </div>
              )}

              <h2 className="section-title">Buat Invoice Baru</h2>
              <InvoiceForm data={data} setData={setData} isPro={isPro} clients={clients} />

              <div className="action-bar no-print">
                <button className="btn btn-primary lg:hidden" onClick={() => setView('preview')}>Lihat Preview</button>
                <button className="btn btn-secondary hidden lg:inline-flex" onClick={handleDownload}>
                  <IconDownload /> Download PDF
                </button>
              </div>
            </div>

            {/* Desktop Preview Pane */}
            <div className="desktop-preview">
              <h2 className="section-title">Preview Invoice</h2>
              <InvoicePreview data={data} isPro={isPro} settings={settings} />
            </div>
          </div>
        </section>

        {/* VIEW: Preview */}
        <section className={`view ${view === 'preview' ? 'active' : ''}`}>
          <div style={{ maxWidth: 840, margin: '0 auto' }}>
            <div className="no-print" style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={handleDownload}>
                <IconDownload /> Download PDF
              </button>
              <button className="btn btn-secondary" onClick={handleWhatsApp}>
                <IconWhatsApp /> Kirim WA
              </button>
              {user && (
                <button className="btn btn-ghost" onClick={handleSave}>
                  <IconSave /> Simpan Invoice
                </button>
              )}
            </div>
            <button className="btn btn-ghost btn-sm lg:hidden no-print mb-2" onClick={() => setView('form')}>
              <IconBack /> Kembali ke Form
            </button>
            <InvoicePreview data={data} isPro={isPro} settings={settings} />
          </div>
        </section>

        {/* VIEW: Dashboard */}
        <section className={`view ${view === 'dashboard' ? 'active' : ''}`}>
          <h2 className="section-title">Riwayat Invoice</h2>
          {invoices.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><IconEmpty /></div>
              <h3>Belum ada invoice</h3>
              <p>Buat invoice pertama Anda sekarang.</p>
              <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} onClick={() => setView('form')}>Buat Invoice</button>
            </div>
          ) : (
            <div className="invoice-list">
              {invoices.map(inv => (
                <div key={inv.id} className="invoice-card">
                  <div className="invoice-card-left">
                    <div className="invoice-card-id">{inv.invoice_number}</div>
                    <div className="invoice-card-client">{inv.client_name}</div>
                    <div className="invoice-card-date">{new Date(inv.created_at).toLocaleDateString('id-ID')}</div>
                  </div>
                  <div className="invoice-card-right">
                    <div className="invoice-card-amount">{formatRupiah(inv.total_amount)}</div>
                    <span className={`badge ${inv.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}>{inv.status}</span>
                    <button className="btn btn-ghost btn-sm btn-delete-subtle" onClick={() => removeInvoice(inv.id)}>Hapus</button>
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
                <input type="text" value={settings.shopName} onChange={e => setSettings(s => ({ ...s, shopName: e.target.value }))} placeholder="Nama toko atau brand" />
              </div>
              <div className="field">
                <label>Alamat</label>
                <textarea value={settings.address} onChange={e => setSettings(s => ({ ...s, address: e.target.value }))} rows={2} placeholder="Alamat lengkap" />
              </div>
              <div className="field">
                <label>NPWP</label>
                <input type="text" value={settings.npwp} onChange={e => setSettings(s => ({ ...s, npwp: e.target.value }))} placeholder="09.123.456.7-123.000" />
              </div>
            </div>

            <div className="settings-section">
              <h3>Rekening Bank Default</h3>
              <div className="field">
                <label>Nama Bank</label>
                <input type="text" value={settings.bankName} onChange={e => setSettings(s => ({ ...s, bankName: e.target.value }))} placeholder="BCA, Mandiri, dll" />
              </div>
              <div className="field">
                <label>No. Rekening</label>
                <input type="text" value={settings.bankAccount} onChange={e => setSettings(s => ({ ...s, bankAccount: e.target.value }))} placeholder="1234567890" />
              </div>
              <div className="field">
                <label>A/N Rekening</label>
                <input type="text" value={settings.bankHolder} onChange={e => setSettings(s => ({ ...s, bankHolder: e.target.value }))} placeholder="Nama pemilik rekening" />
              </div>
            </div>

            <div className="settings-section">
              <h3>Status Akun</h3>
              <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-3)' }}>Saat ini: <strong>{isPro ? 'Pro' : 'Guest'}</strong></p>
              <div className="field">
                <label>Upload Stempel</label>
                <div className="avatar-upload avatar-wide">Stempel / Tanda Tangan</div>
              </div>
              <div className="field">
                <label>Upload QRIS</label>
                <div className="avatar-upload avatar-wide">QRIS Code</div>
              </div>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 'var(--space-2)' }} onClick={() => showToast('Upgrade segera hadir')}>Upgrade ke Pro</button>
            </div>

            <div className="settings-section">
              <h3>Daftar Klien</h3>
              <div className="client-list-stack">
                {clients.map((c, i) => (
                  <div key={i} className="card-flat" style={{ padding: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{c.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted)' }}>{c.phone}</div>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => removeClient(i)}>Hapus</button>
                  </div>
                ))}
              </div>
              {showClientForm && (
                <div className="client-add-form">
                  <div className="field">
                    <label>Nama Klien</label>
                    <input type="text" value={newClientName} onChange={e => setNewClientName(e.target.value)} placeholder="Nama klien atau perusahaan" />
                  </div>
                  <div className="field">
                    <label>No. WhatsApp</label>
                    <input type="tel" value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} placeholder="6281234567890" />
                  </div>
                  <div className="client-add-actions">
                    <button className="btn btn-primary btn-sm" onClick={addClient}>Simpan</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowClientForm(false)}>Batal</button>
                  </div>
                </div>
              )}
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => setShowClientForm(true)}>+ Tambah Klien</button>
            </div>

            <div className="settings-section settings-save-all">
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={saveSettings}>Simpan Semua Pengaturan</button>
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

function generateInvoiceNumber(): string {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const r = String(Math.floor(100 + Math.random() * 900));
  return `INV/${yy}/${mm}/${dd}/${r}`;
}
