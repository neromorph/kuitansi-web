import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah, generateInvoiceNumber } from '../lib/utils';
import { computeTotals, toDbRow, emptyInvoice } from '../lib/invoice';
import type { InvoiceData, InvoiceItem } from '../lib/types';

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
const IconPlus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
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

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setData(d => ({ ...d, items: newItems }));
  };
  const addItem = () => setData(d => ({ ...d, items: [...d.items, { description: '', price: 0, quantity: 1 }] }));
  const removeItem = (index: number) => {
    if (data.items.length <= 1) return;
    setData(d => ({ ...d, items: d.items.filter((_, i) => i !== index) }));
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
              <h2 className="section-title">Buat Invoice Baru</h2>

              {!isPro && (
                <div className="pro-banner no-print">
                  <h3>Mode Guest</h3>
                  <p>Login & Upgrade Pro untuk menyimpan riwayat, menghilangkan watermark, dan auto-fill data toko.</p>
                  <button className="btn btn-primary btn-sm" onClick={() => showToast('Login segera hadir')}>Login / Daftar</button>
                </div>
              )}

              <div className="card">
                <div className="field-row cols-2">
                  <div className="field">
                    <label>No. Invoice</label>
                    <input type="text" value={data.invoiceNumber} onChange={e => setData(d => ({ ...d, invoiceNumber: e.target.value }))} placeholder="INV/2025/01/15/001" />
                  </div>
                  <div className="field">
                    <label>No. PO <span className="text-muted text-sm">(Opsional)</span></label>
                    <input type="text" value={data.poNumber} onChange={e => setData(d => ({ ...d, poNumber: e.target.value }))} placeholder="PO-12345" />
                  </div>
                  <div className="field">
                    <label>Tgl Terbit</label>
                    <input type="date" value={data.issueDate} onChange={e => setData(d => ({ ...d, issueDate: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label>Tgl Jatuh Tempo</label>
                    <input type="date" value={data.dueDate} onChange={e => setData(d => ({ ...d, dueDate: e.target.value }))} />
                  </div>
                </div>

                <h3 className="section-subtitle">Ditagihkan Kepada</h3>
                <div className="field-row cols-2">
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Nama Klien</label>
                    <input type="text" value={data.clientName} onChange={e => setData(d => ({ ...d, clientName: e.target.value }))} placeholder="Nama klien atau perusahaan" />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>No. WhatsApp</label>
                    <input type="tel" value={data.clientPhone} onChange={e => setData(d => ({ ...d, clientPhone: e.target.value }))} placeholder="6281234567890" />
                  </div>
                </div>

                <h3 className="section-subtitle">Detail Toko / Pengirim</h3>
                <div className="field">
                  <label>Nama Toko</label>
                  <input type="text" value={data.senderName} onChange={e => setData(d => ({ ...d, senderName: e.target.value }))} placeholder="Nama toko atau brand Anda" />
                </div>
                <div className="field">
                  <label>Alamat</label>
                  <textarea value={data.senderAddress} onChange={e => setData(d => ({ ...d, senderAddress: e.target.value }))} rows={2} placeholder="Alamat lengkap toko" />
                </div>
                <div className="field-row cols-2">
                  <div className="field">
                    <label>NPWP <span className="text-muted text-sm">(Opsional)</span></label>
                    <input type="text" value={data.senderNpwp} onChange={e => setData(d => ({ ...d, senderNpwp: e.target.value }))} placeholder="09.123.456.7-123.000" />
                  </div>
                </div>

                <h3 className="section-subtitle">Barang / Jasa</h3>
                <div>
                  {data.items.map((item, i) => (
                    <div key={i} className="item-row">
                      <div className="field"><input type="text" placeholder="Deskripsi" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} /></div>
                      <div className="field"><input type="number" placeholder="Harga" value={item.price} onChange={e => updateItem(i, 'price', Number(e.target.value))} /></div>
                      <div className="field"><input type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(i, 'quantity', Number(e.target.value))} /></div>
                      <button className="btn btn-ghost btn-sm" onClick={() => removeItem(i)} style={{ padding: 8 }} aria-label="Hapus"><IconTrash /></button>
                    </div>
                  ))}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={addItem}><IconPlus /> Tambah Item</button>

                <h3 className="section-subtitle">Kalkulasi & Biaya</h3>
                <div className="field-row cols-3">
                  <div className="field">
                    <label>PPN (%)</label>
                    <input type="number" value={data.ppn} min={0} max={100} onChange={e => setData(d => ({ ...d, ppn: Number(e.target.value) }))} />
                  </div>
                  <div className="field">
                    <label>Diskon (Rp)</label>
                    <input type="number" value={data.discount} min={0} onChange={e => setData(d => ({ ...d, discount: Number(e.target.value) }))} />
                  </div>
                  <div className="field">
                    <label>Ongkir (Rp)</label>
                    <input type="number" value={data.shipping} min={0} onChange={e => setData(d => ({ ...d, shipping: Number(e.target.value) }))} />
                  </div>
                </div>

                <h3 className="section-subtitle">Pembayaran</h3>
                <div className="field-row cols-2">
                  <div className="field">
                    <label>Nama Bank</label>
                    <input type="text" value={data.bankName} onChange={e => setData(d => ({ ...d, bankName: e.target.value }))} placeholder="BCA, Mandiri, BNI, dll" />
                  </div>
                  <div className="field">
                    <label>No. Rekening</label>
                    <input type="text" value={data.bankAccount} onChange={e => setData(d => ({ ...d, bankAccount: e.target.value }))} placeholder="1234567890" />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>A/N Rekening</label>
                    <input type="text" value={data.bankHolder} onChange={e => setData(d => ({ ...d, bankHolder: e.target.value }))} placeholder="Nama pemilik rekening" />
                  </div>
                </div>

                <h3 className="section-subtitle">Catatan & Syarat</h3>
                <div className="field">
                  <textarea value={data.notes} onChange={e => setData(d => ({ ...d, notes: e.target.value }))} rows={2} placeholder="Contoh: Pembayaran maks 7 hari setelah invoice terbit." />
                </div>
              </div>

              <div className="action-bar no-print">
                <button className="btn btn-primary" onClick={() => setView('preview')}>Lihat Preview</button>
                <button className="btn btn-secondary" onClick={handleDownload}>Download PDF</button>
              </div>
            </div>

            {/* Desktop Preview Pane */}
            <div className="no-print hidden lg:block">
              <h2 className="section-title">Preview Invoice</h2>
              <PreviewContent data={data} totals={totals} isPro={isPro} profile={profile} />
            </div>
          </div>
        </section>

        {/* VIEW: Preview */}
        <section className={`view ${view === 'preview' ? 'active' : ''}`}>
          <div style={{ maxWidth: 840, margin: '0 auto' }}>
            <div className="no-print" style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={handleDownload}><IconDownload /> Download PDF</button>
              {data.clientPhone && <button className="btn btn-secondary" onClick={handleWhatsApp}><IconWhatsApp /> Kirim WA</button>}
              <button className="btn btn-ghost" onClick={handleSave} style={{ display: user ? 'inline-flex' : 'none' }}><IconSave /> Simpan Invoice</button>
            </div>
            <PreviewContent data={data} totals={totals} isPro={isPro} profile={profile} />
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

// ─── Preview Content (shared between form pane and preview view) ─
function PreviewContent({ data, totals, isPro, profile }: { data: InvoiceData; totals: { subtotal: number; ppnAmount: number; total: number }; isPro: boolean; profile: any }) {
  return (
    <div className="preview-frame" id="pdf-template">
      {!isPro && (
        <div className="preview-watermark"><span>kuitansi.web.id</span></div>
      )}
      <div className="preview-header">
        <div className="preview-header-left">
          <div className="preview-logo">
            {isPro && profile?.logo_url ? <img src={profile.logo_url} style={{ maxHeight: 40 }} crossOrigin="anonymous" alt="Logo" /> : 'Logo'}
          </div>
          <h2 style={{ fontWeight: 600, fontSize: 18, marginBottom: 4 }}>{data.senderName || 'Nama Toko Anda'}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', whiteSpace: 'pre-line', lineHeight: 1.4 }}>{data.senderAddress || 'Alamat Toko'}</p>
          {data.senderNpwp && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>NPWP: {data.senderNpwp}</p>}
        </div>
        <div className="preview-header-right">
          <div className="preview-title">INVOICE</div>
          <p className="preview-meta">{data.invoiceNumber}</p>
          {data.poNumber && <p className="preview-meta">PO: {data.poNumber}</p>}
          <div className="preview-meta" style={{ marginTop: 8 }}>
            <p><strong>Tgl Terbit:</strong> {data.issueDate || '-'}</p>
            <p><strong>Jatuh Tempo:</strong> {data.dueDate || '-'}</p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }}>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Ditagihkan Kepada:</p>
        <h3 style={{ fontWeight: 600, fontSize: 18 }}>{data.clientName || 'Nama Klien'}</h3>
        {data.clientPhone && <p style={{ fontSize: 13, color: 'var(--muted)' }}>{data.clientPhone}</p>}
      </div>

      <div className="preview-table-wrap">
        <table className="preview-table">
          <thead><tr><th>Deskripsi</th><th style={{ textAlign: 'right' }}>Harga</th><th style={{ textAlign: 'center' }}>Qty</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead>
          <tbody>
            {data.items.map((it, i) => (
              <tr key={i}>
                <td>{it.description || '-'}</td>
                <td>{formatRupiah(it.price)}</td>
                <td style={{ textAlign: 'center' }}>{it.quantity}</td>
                <td>{formatRupiah(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="preview-totals">
        <div className="preview-totals-inner">
          <div className="preview-total-line"><span>Subtotal</span><span>{formatRupiah(totals.subtotal)}</span></div>
          <div className="preview-total-line"><span>PPN ({data.ppn}%)</span><span>{formatRupiah(totals.ppnAmount)}</span></div>
          {data.discount > 0 && <div className="preview-total-line" style={{ color: 'var(--danger)' }}><span>Diskon</span><span>-{formatRupiah(data.discount)}</span></div>}
          {data.shipping > 0 && <div className="preview-total-line"><span>Ongkir</span><span>{formatRupiah(data.shipping)}</span></div>}
          <div className="preview-total-line grand"><span>Total</span><span>{formatRupiah(totals.total)}</span></div>
        </div>
      </div>

      <div className="preview-footer-grid">
        <div>
          <h4 style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Pembayaran via Transfer:</h4>
          <p style={{ fontSize: 13 }}>{data.bankName || '-'}</p>
          <p style={{ fontSize: 13, fontWeight: 600 }}>{data.bankAccount || '-'}</p>
          <p style={{ fontSize: 13 }}>a.n {data.bankHolder || '-'}</p>
          {isPro && profile?.qris_url && (
            <div style={{ marginTop: 12 }}>
              <p style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>ATAU SCAN QRIS:</p>
              <img src={profile.qris_url} style={{ width: 100, height: 100, objectFit: 'contain' }} crossOrigin="anonymous" alt="QRIS" />
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="preview-stamp" style={{ marginLeft: 'auto' }}>
            {isPro && profile?.stempel_url ? <img src={profile.stempel_url} style={{ maxHeight: 60 }} crossOrigin="anonymous" alt="Stempel" /> : 'Tanda Tangan / Stempel'}
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="preview-notes">
          <p style={{ fontWeight: 600, marginBottom: 4 }}>Catatan:</p>
          <p style={{ whiteSpace: 'pre-line' }}>{data.notes}</p>
        </div>
      )}

      {!isPro && <div className="preview-branding">Dibuat via kuitansi.web.id - Aplikasi Invoice Gratis & Mudah untuk UMKM</div>}
    </div>
  );
}
