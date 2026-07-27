import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { formatRupiah, generateInvoiceNumber } from '../lib/utils';
import InvoiceForm from './InvoiceForm';
import InvoicePreview from './InvoicePreview';
import html2pdf from 'html2pdf.js';

export interface InvoiceItem {
  description: string;
  price: number;
  quantity: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  poNumber: string;
  issueDate: string;
  dueDate: string;
  senderName: string;
  senderAddress: string;
  senderNpwp: string;
  clientName: string;
  clientPhone: string;
  items: InvoiceItem[];
  ppn: number;
  discount: number;
  shipping: number;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  notes: string;
}

export default function InvoiceEditor() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPro, setIsPro] = useState(false);

  const [data, setData] = useState<InvoiceData>({
    invoiceNumber: generateInvoiceNumber(),
    poNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    senderName: '',
    senderAddress: '',
    senderNpwp: '',
    clientName: '',
    clientPhone: '',
    items: [{ description: '', price: 0, quantity: 1 }],
    ppn: 11,
    discount: 0,
    shipping: 0,
    bankName: '',
    bankAccount: '',
    bankHolder: '',
    notes: 'Pembayaran maks 7 hari setelah invoice terbit.',
  });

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

  const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const ppnAmount = subtotal * (data.ppn / 100);
  const total = subtotal + ppnAmount - data.discount + data.shipping;

  const handleDownload = () => {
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
    const text = `Halo ${data.clientName}, berikut ringkasan tagihan Anda:\n\nNo. Invoice: ${data.invoiceNumber}\nTotal: ${formatRupiah(total)}\n\nSilakan cek dokumen PDF yang saya lampirkan. Terima kasih!`;
    window.open(`https://wa.me/${data.clientPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleSave = async () => {
    if (!user) return;
    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      invoice_number: data.invoiceNumber,
      client_name: data.clientName,
      issue_date: data.issueDate,
      due_date: data.dueDate,
      total_amount: total,
      status: 'UNPAID',
      data: {
        items: data.items,
        ppn: data.ppn,
        discount: data.discount,
        shipping: data.shipping,
        bank_name: data.bankName,
        bank_account: data.bankAccount,
        bank_holder: data.bankHolder,
        notes: data.notes,
        sender_name: data.senderName,
        sender_address: data.senderAddress,
        sender_npwp: data.senderNpwp,
        client_phone: data.clientPhone,
        po_number: data.poNumber,
      }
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
          subtotal={subtotal}
          ppnAmount={ppnAmount}
          total={total}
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
