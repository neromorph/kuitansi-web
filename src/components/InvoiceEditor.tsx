import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah, generateInvoiceNumber } from '../lib/utils';
import { computeTotals, toDbRow, emptyInvoice } from '../lib/invoice';
import InvoiceForm from './InvoiceForm';
import InvoicePreview from './InvoicePreview';
import type { InvoiceData, InvoiceItem } from '../lib/types';

// Ponytail: html2pdf.js is browser-only, import dynamically inside handleDownload


export default function InvoiceEditor() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPro, setIsPro] = useState(false);

  const [data, setData] = useState<InvoiceData>(() => ({
    ...emptyInvoice(),
    invoiceNumber: '',
    issueDate: '',
  }));

  useEffect(() => {
    setData(d => ({
      ...d,
      invoiceNumber: d.invoiceNumber || generateInvoiceNumber(),
      issueDate: d.issueDate || new Date().toISOString().split('T')[0],
    }));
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

  const totals = computeTotals(data);

  const handleDownload = async () => {
    // Dynamic import — only runs in browser (avoids SSR crash)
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
    if (!user) return;
    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      status: 'UNPAID',
      ...toDbRow(data, totals),
    });
    if (error) alert('Gagal menyimpan: ' + error.message);
    else alert('Invoice berhasil tersimpan!');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 max-w-7xl mx-auto">
      <div className="flex-1">
        <InvoiceForm data={data} setData={setData} isPro={isPro} />
      </div>
      <div className="flex-1">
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
  );
}
