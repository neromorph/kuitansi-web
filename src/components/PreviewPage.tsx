import { useState, useEffect } from 'react';
import InvoicePreview from './InvoicePreview';
import { useSession } from '../lib/useSession';
import type { InvoiceData } from '../lib/types';

export default function PreviewPage() {
  const [data, setData] = useState<InvoiceData | null>(null);
  const { isPro, profile } = useSession();

  useEffect(() => {
    const raw = localStorage.getItem('invoice_data');
    if (!raw) return;
    setData(JSON.parse(raw));
  }, []);

  const settings = profile
    ? { logoUrl: profile.logo_url, stampUrl: profile.stempel_url, qrisUrl: profile.qris_url }
    : undefined;
}
