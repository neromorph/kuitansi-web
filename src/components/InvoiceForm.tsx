import { useEffect } from 'react';
import { computeTotals } from '../lib/invoice';
import { formatRupiah } from '../lib/utils';
import type { InvoiceData, InvoiceItem } from '../lib/types';

interface Client { name: string; phone: string; }

interface Props {
  data: InvoiceData;
  setData: React.Dispatch<React.SetStateAction<InvoiceData>>;
  isPro: boolean;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
}

export default function InvoiceForm({ data, setData, isPro, clients, setClients }: Props) {
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setData((d) => ({ ...d, items: newItems }));
  };

  const addItem = () =>
    setData((d) => ({
      ...d,
      items: [...d.items, { description: '', price: 0, quantity: 1 }],
    }));

  const removeItem = (index: number) =>
    setData((d) => ({
      ...d,
      items: d.items.filter((_, i) => i !== index),
    }));

  const onClientChange = (name: string) => {
    const match = clients.find(c => c.name === name);
    setData(d => ({
      ...d,
      clientName: name,
      clientPhone: match ? match.phone : d.clientPhone,
    }));
  };

  const onIssueDateChange = (date: string) => {
    setData(d => {
      const next = { ...d, issueDate: date };
      if (date && !d.dueDate) {
        const nd = new Date(date);
        nd.setDate(nd.getDate() + 7);
        next.dueDate = nd.toISOString().split('T')[0];
      }
      return next;
    });
  };

  useEffect(() => {
    localStorage.setItem('invoice_app_clients', JSON.stringify(clients));
  }, [clients]);

  const totals = computeTotals(data);

  return (
    <div className="card">
      {/* ── No. Invoice & PO ── */}
      <div className="field-row cols-2">
        <div className="field">
          <label htmlFor="inv-number">No. Invoice</label>
          <input
            id="inv-number"
            type="text"
            value={data.invoiceNumber}
            onChange={(e) => setData((d) => ({ ...d, invoiceNumber: e.target.value }))}
            placeholder="INV/2025/01/15/001"
          />
        </div>
        <div className="field">
          <label htmlFor="inv-po">No. PO <span className="text-muted text-sm">(Opsional)</span></label>
          <input
            id="inv-po"
            type="text"
            value={data.poNumber}
            onChange={(e) => setData((d) => ({ ...d, poNumber: e.target.value }))}
            placeholder="PO-12345"
          />
        </div>
        <div className="field">
          <label htmlFor="inv-issue">Tgl Terbit</label>
          <input
            id="inv-issue"
            type="date"
            value={data.issueDate}
            onChange={(e) => onIssueDateChange(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="inv-due">Tgl Jatuh Tempo</label>
          <input
            id="inv-due"
            type="date"
            value={data.dueDate}
            onChange={(e) => setData((d) => ({ ...d, dueDate: e.target.value }))}
          />
        </div>
      </div>

      {/* ── Ditagihkan Kepada ── */}
      <h3 className="section-subtitle">Ditagihkan Kepada</h3>
      <div className="field-row cols-2">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="inv-client">Nama Klien</label>
          <input
            id="inv-client"
            type="text"
            value={data.clientName}
            onChange={(e) => onClientChange(e.target.value)}
            placeholder="Nama klien atau perusahaan"
            list="clientDatalist"
            autoComplete="off"
          />
          <datalist id="clientDatalist">
            {clients.map((c, i) => (
              <option key={i} value={c.name} />
            ))}
          </datalist>
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="inv-phone">No. WhatsApp</label>
          <input
            id="inv-phone"
            type="tel"
            value={data.clientPhone}
            onChange={(e) => setData((d) => ({ ...d, clientPhone: e.target.value }))}
            placeholder="6281234567890"
          />
        </div>
      </div>

      {/* ── Detail Toko / Pengirim ── */}
      <h3 className="section-subtitle">Detail Toko / Pengirim</h3>
      <div className="field">
        <label htmlFor="inv-sender">Nama Toko</label>
        <input
          id="inv-sender"
          type="text"
          placeholder="Nama toko atau brand Anda"
          value={data.senderName}
          onChange={(e) => setData((d) => ({ ...d, senderName: e.target.value }))}
        />
      </div>
      <div className="field">
        <label htmlFor="inv-address">Alamat</label>
        <textarea
          id="inv-address"
          placeholder="Alamat lengkap toko"
          rows={2}
          value={data.senderAddress}
          onChange={(e) => setData((d) => ({ ...d, senderAddress: e.target.value }))}
        />
      </div>
      <div className="field-row cols-2">
        <div className="field">
          <label htmlFor="inv-npwp">NPWP <span className="text-muted text-sm">(Opsional)</span></label>
          <input
            id="inv-npwp"
            type="text"
            placeholder="09.123.456.7-123.000"
            value={data.senderNpwp}
            onChange={(e) => setData((d) => ({ ...d, senderNpwp: e.target.value }))}
          />
        </div>
      </div>

      {/* ── Barang / Jasa ── */}
      <h3 className="section-subtitle">Barang / Jasa</h3>

      <div id="itemsContainer">
        {data.items.map((item, i) => {
          const itemTotal = item.price * item.quantity;
          return (
            <div className="item-row" key={i}>
              <div className="field">
                <label className="sr-only" htmlFor={`item-desc-${i}`}>Deskripsi item {i + 1}</label>
                <input
                  id={`item-desc-${i}`}
                  type="text"
                  placeholder="Deskripsi"
                  value={item.description}
                  onChange={(e) => updateItem(i, 'description', e.target.value)}
                />
              </div>
              <div className="field">
                <label className="sr-only" htmlFor={`item-price-${i}`}>Harga item {i + 1}</label>
                <input
                  id={`item-price-${i}`}
                  type="number"
                  value={item.price || ''}
                  onChange={(e) => updateItem(i, 'price', Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label className="sr-only" htmlFor={`item-qty-${i}`}>Jumlah item {i + 1}</label>
                <input
                  id={`item-qty-${i}`}
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))}
                />
              </div>
              <div className="item-total-row">
                <span className="item-total-label tabular-nums">Total Rp {new Intl.NumberFormat('id-ID').format(itemTotal)}</span>
                <button
                  className="btn btn-ghost btn-sm btn-icon"
                  onClick={() => removeItem(i)}
                  aria-label="Hapus item"
                  disabled={data.items.length <= 1}
                  style={{ opacity: data.items.length <= 1 ? 0.3 : 1 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" strokeLinecap="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn btn-ghost btn-sm" onClick={addItem}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Tambah Item
      </button>

      {/* ── Kalkulasi & Biaya ── */}
      <h3 className="section-subtitle">Kalkulasi &amp; Biaya</h3>
      <div className="field-row cols-3">
        <div className="field">
          <label htmlFor="inv-ppn">PPN (%)</label>
          <input
            id="inv-ppn"
            type="number"
            value={data.ppn}
            min="0"
            max="100"
            onChange={(e) => setData((d) => ({ ...d, ppn: Number(e.target.value) }))}
          />
        </div>
        <div className="field">
          <label htmlFor="inv-discount">Diskon (Rp)</label>
          <input
            id="inv-discount"
            type="number"
            value={data.discount}
            min="0"
            onChange={(e) => setData((d) => ({ ...d, discount: Number(e.target.value) }))}
          />
        </div>
        <div className="field">
          <label htmlFor="inv-shipping">Ongkir (Rp)</label>
          <input
            id="inv-shipping"
            type="number"
            value={data.shipping}
            min="0"
            onChange={(e) => setData((d) => ({ ...d, shipping: Number(e.target.value) }))}
          />
        </div>
      </div>

      {/* ── Pembayaran ── */}
      <h3 className="section-subtitle">Pembayaran</h3>
      <div className="field-row cols-2">
        <div className="field">
          <label htmlFor="inv-bank">Nama Bank</label>
          <input
            id="inv-bank"
            type="text"
            placeholder="BCA, Mandiri, BNI, dll"
            value={data.bankName}
            onChange={(e) => setData((d) => ({ ...d, bankName: e.target.value }))}
          />
        </div>
        <div className="field">
          <label htmlFor="inv-account">No. Rekening</label>
          <input
            id="inv-account"
            type="text"
            placeholder="1234567890"
            value={data.bankAccount}
            onChange={(e) => setData((d) => ({ ...d, bankAccount: e.target.value }))}
          />
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="inv-holder">A/N Rekening</label>
          <input
            id="inv-holder"
            type="text"
            placeholder="Nama pemilik rekening"
            value={data.bankHolder}
            onChange={(e) => setData((d) => ({ ...d, bankHolder: e.target.value }))}
          />
        </div>
      </div>

      {/* ── Catatan & Syarat ── */}
      <h3 className="section-subtitle">Catatan &amp; Syarat</h3>
      <div className="field">
        <label className="sr-only" htmlFor="inv-notes">Catatan dan syarat</label>
        <textarea
          id="inv-notes"
          rows={2}
          placeholder="Contoh: Pembayaran maks 7 hari setelah invoice terbit."
          value={data.notes}
          onChange={(e) => setData((d) => ({ ...d, notes: e.target.value }))}
        />
      </div>
    </div>
  );
}
