import { useState, useEffect } from 'react';
import InvoicePreview from './InvoicePreview';
import { useSession } from '../lib/useSession';
import type { InvoiceData } from '../lib/types';

export default function PreviewPage() {
  const [data, setData] = useState<InvoiceData | null>(null);
  const [settings, setSettings] = useState<{ logoUrl: string; stampUrl: string; qrisUrl: string } | null>(null);
  const { isPro } = useSession();

  useEffect(() => {
    const raw = localStorage.getItem('invoice_data');
    if (!raw) return;
    setData(JSON.parse(raw));

    const rawSettings = localStorage.getItem('invoice_app_settings');
    if (rawSettings) {
      const s = JSON.parse(rawSettings);
      setSettings({ logoUrl: s.logoUrl, stampUrl: s.stampUrl, qrisUrl: s.qrisUrl });
    }
  }, []);

  if (!data) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <h3>Belum ada invoice</h3>
        <p>Buat invoice terlebih dahulu di <a href="/">halaman utama</a>.</p>
      </div>
    );
  }

  return <InvoicePreview data={data} isPro={isPro} settings={settings ?? undefined} />;
}
