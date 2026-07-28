import { useState, useEffect } from 'react';
import InvoicePreview from './InvoicePreview';
import { useSession } from '../lib/useSession';
import type { InvoiceData } from '../lib/types';

const IconDownload = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const IconWhatsApp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
);

export default function PreviewPage() {
  const [data, setData] = useState<InvoiceData | null>(null);
  const { isPro, profile } = useSession();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('invoice_data');
    if (!raw) return;
    setData(JSON.parse(raw));
  }, []);

  const settings = profile
    ? { logoUrl: profile.logo_url, stampUrl: profile.stempel_url, qrisUrl: profile.qris_url }
    : undefined;

  const handleDownload = async () => {
    if (!data) return;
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

  if (!data) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <h3>Belum ada invoice</h3>
        <p>Buat invoice terlebih dahulu.</p>
        <a href="/" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>Buat Invoice</a>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 840, margin: '0 auto' }}>
      <div className="no-print" style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={handleDownload}>
          <IconDownload /> Download PDF
        </button>
        <button className="btn btn-secondary" onClick={() => {
          let phone = (data.clientPhone || '').replace(/\D/g, '');
          if (!phone) { alert('Nomor WhatsApp klien kosong'); return; }
          if (!phone.startsWith('62')) phone = '62' + phone.replace(/^0/, '');
          const text = `Halo ${data.clientName}, berikut ringkasan tagihan Anda:\n\nNo. Invoice: ${data.invoiceNumber}\nSilakan cek dokumen PDF yang saya lampirkan. Terima kasih!`;
          window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
        }}>
          <IconWhatsApp /> Kirim WA
        </button>
      </div>
      <InvoicePreview data={data} isPro={isPro} settings={settings} />
    </div>
  );
}
