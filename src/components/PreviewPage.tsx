import { useState, useEffect } from 'react';
import InvoicePreview from './InvoicePreview';
import { supabase } from '../lib/supabase';
import type { InvoiceData } from '../lib/types';

export default function PreviewPage() {
  const [data, setData] = useState<InvoiceData | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [settings, setSettings] = useState<{ logoUrl: string; stampUrl: string; qrisUrl: string } | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('invoice_data');
    if (!raw) return;
    setData(JSON.parse(raw));

    const rawSettings = localStorage.getItem('invoice_app_settings');
    if (rawSettings) {
      const s = JSON.parse(rawSettings);
      setSettings({ logoUrl: s.logoUrl, stampUrl: s.stampUrl, qrisUrl: s.qrisUrl });
    }

    // ponytail: isPro=false stub; sync with profiles.is_pro when Pro-gate (scope 6/8) lands
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        supabase.from('profiles').select('is_pro').eq('id', session.user.id).single().then(({ data: profile }) => {
          if (profile) setIsPro(profile.is_pro);
        });
      }
    });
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
