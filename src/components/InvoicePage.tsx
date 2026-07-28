import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah } from '../lib/utils';
import { computeTotals, toDbRow, emptyInvoice } from '../lib/invoice';
import { useSession } from '../lib/useSession';
import type { InvoiceData } from '../lib/types';
import InvoiceForm from './InvoiceForm';
import InvoicePreview from './InvoicePreview';

interface Client { name: string; phone: string; }

const IconDownload = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const IconWhatsApp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
);
const IconSave = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
);
const IconBack = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
);

export default function InvoicePage() {
  const { isPro, user, profile } = useSession();
  const [data, setData] = useState<InvoiceData>(() => {
    const saved = localStorage.getItem('invoice_data');
    if (saved) return JSON.parse(saved);
    return emptyInvoice();
  });
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('invoice_app_clients');
    if (saved) return JSON.parse(saved);
    return [];
  });
  const [mobilePreview, setMobilePreview] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }, []);

  // Pre-fill sender from profile on first load (mirrors old Editor behaviour)
  useEffect(() => {
    if (!profile) return;
    const raw = localStorage.getItem('invoice_data');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.senderName) return; // already has data
    }
    setData(d => ({
      ...d,
      senderName: profile.company_name || d.senderName,
      senderAddress: profile.address || d.senderAddress,
    }));
  }, [profile]);

  // Auto-save invoice data
  useEffect(() => {
    const t = setInterval(() => {
      localStorage.setItem('invoice_data', JSON.stringify(data));
    }, 3000);
    return () => clearInterval(t);
  }, [data]);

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
    else showToast('Invoice disimpan');
  };

  return (
    <>
      {/* Mobile form/preview toggle */}
      <section className={`view ${!mobilePreview ? 'active' : ''}`}>
        <div className="pane-layout">
          <div>
            {!isPro && (
              <div className="pro-banner no-print">
                <h3>Mode Guest</h3>
                <p>Login & Upgrade Pro untuk menyimpan riwayat, menghilangkan watermark, dan auto-fill data toko.</p>
                <a href="/login" className="btn btn-primary btn-sm">Login / Daftar</a>
              </div>
            )}

            <h2 className="section-title">Buat Invoice Baru</h2>
            <InvoiceForm data={data} setData={setData} isPro={isPro} clients={clients} />

            <div className="action-bar no-print">
              <button className="btn btn-primary lg:hidden" onClick={() => setMobilePreview(true)}>Lihat Preview</button>
              <button className="btn btn-secondary hidden lg:inline-flex" onClick={handleDownload}>
                <IconDownload /> Download PDF
              </button>
            </div>
          </div>

          <div className="desktop-preview">
            <h2 className="section-title">Preview Invoice</h2>
            <InvoicePreview data={data} isPro={isPro} settings={profile ? { logoUrl: profile.logo_url, stampUrl: profile.stempel_url, qrisUrl: profile.qris_url } : undefined} />
          </div>
        </div>
      </section>

      {/* Full-screen preview (mobile) */}
      <section className={`view ${mobilePreview ? 'active' : ''}`}>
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
          <button className="btn btn-ghost btn-sm lg:hidden no-print mb-2" onClick={() => setMobilePreview(false)}>
            <IconBack /> Kembali ke Form
          </button>
          <InvoicePreview data={data} isPro={isPro} settings={profile ? { logoUrl: profile.logo_url, stampUrl: profile.stempel_url, qrisUrl: profile.qris_url } : undefined} />
        </div>
      </section>

      {/* Bottom tabs (mobile) */}
      <nav className="bottom-tabs no-print">
        <button
          className={`bottom-tab ${!mobilePreview ? 'active' : ''}`}
          onClick={() => setMobilePreview(false)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Form
        </button>
        <button
          className={`bottom-tab ${mobilePreview ? 'active' : ''}`}
          onClick={() => setMobilePreview(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          Preview
        </button>
      </nav>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </>
  );
}
