import { computeTotals } from '../lib/invoice';
import { formatRupiah } from '../lib/utils';
import type { InvoiceData, InvoiceItem } from '../lib/types';

interface Props {
  data: InvoiceData;
  setData: React.Dispatch<React.SetStateAction<InvoiceData>>;
  isPro: boolean;
}

export default function InvoiceForm({ data, setData, isPro }: Props) {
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

  // ponytail: computeTotals tiap render. O(items) murah untuk invoice MSME (<= ~50 baris).
  const totals = computeTotals(data);

  // ponytail: template ampel saja. CSS vars reusable.
  return (
    <div className="card space-y-5">
      {/* ── No. Invoice & PO ── */}
      <div className="field-row cols-2">
        <div className="field">
          <label>No. Invoice</label>
          <input
            type="text"
            value={data.invoiceNumber}
            onChange={(e) =>
              setData((d) => ({ ...d, invoiceNumber: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label>No. PO <span className="text-muted text-sm">(Opsional)</span></label>
          <input
            type="text"
            value={data.poNumber}
            onChange={(e) =>
              setData((d) => ({ ...d, poNumber: e.target.value }))
            }
          />
        </div>
      </div>

      {/* ── Tgl Terbit & Jatuh Tempo ── */}
      <div className="field-row cols-2">
        <div className="field">
          <label>Tgl Terbit</label>
          <input
            type="date"
            value={data.issueDate}
            onChange={(e) =>
              setData((d) => ({ ...d, issueDate: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label>Tgl Jatuh Tempo</label>
          <input
            type="date"
            value={data.dueDate}
            onChange={(e) =>
              setData((d) => ({ ...d, dueDate: e.target.value }))
            }
          />
        </div>
      </div>

      {/* ── Ditagihkan Kepada ── */}
      <h3 className="section-subtitle">Ditagihkan Kepada</h3>
      <div className="field-row cols-2">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Nama Klien</label>
          <input
            type="text"
            value={data.clientName}
            onChange={(e) =>
              setData((d) => ({ ...d, clientName: e.target.value }))
            }
            placeholder="Nama klien atau perusahaan"
          />
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>No. WhatsApp</label>
          <input
            type="tel"
            value={data.clientPhone}
            onChange={(e) =>
              setData((d) => ({ ...d, clientPhone: e.target.value }))
            }
            placeholder="6281234567890"
          />
        </div>
      </div>

      {/* ── Detail Toko / Pengirim ── */}
      <h3 className="section-subtitle">Detail Toko / Pengirim</h3>
      {!isPro && (
        <p className="text-sm text-muted" style={{ marginBottom: 'var(--space-2)' }}>
          Login & Upgrade Pro untuk auto-fill data toko.
        </p>
      )}
      <div className="field">
        <label>Nama Toko</label>
        <input
          type="text"
          placeholder="Nama toko atau brand Anda"
          value={data.senderName}
          onChange={(e) =>
            setData((d) => ({ ...d, senderName: e.target.value }))
          }
        />
      </div>
      <div className="field">
        <label>Alamat</label>
        <textarea
          placeholder="Alamat lengkap toko"
          rows={2}
          value={data.senderAddress}
          onChange={(e) =>
            setData((d) => ({ ...d, senderAddress: e.target.value }))
          }
        />
      </div>
      <div className="field-row cols-2">
        <div className="field">
          <label>NPWP <span className="text-muted text-sm">(Opsional)</span></label>
          <input
            type="text"
            placeholder="09.123.456.7-123.000"
            value={data.senderNpwp}
            onChange={(e) =>
              setData((d) => ({ ...d, senderNpwp: e.target.value }))
            }
          />
        </div>
      </div>

      {/* ── Barang / Jasa ── */}
      <h3 className="section-subtitle">Barang / Jasa</h3>

      <div id="itemsContainer">
        {data.items.map((item, i) => (
          <div className="item-row" key={i}>
            <div className="field">
              <input
                type="text"
                placeholder="Deskripsi barang / jasa"
                value={item.description}
                onChange={(e) => updateItem(i, 'description', e.target.value)}
              />
            </div>
            <div className="field">
              <input
                type="number"
                placeholder="Harga"
                value={item.price || ''}
                onChange={(e) => updateItem(i, 'price', Number(e.target.value))}
              />
            </div>
            <div className="field">
              <input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))}
              />
            </div>
            <button
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => removeItem(i)}
              aria-label="Hapus item"
              style={{ opacity: data.items.length <= 1 ? 0.3 : 1 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2" strokeLinecap="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      <button className="btn btn-ghost btn-sm" onClick={addItem}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Tambah Item
      </button>

      {/* ── Ringkasan Tagihan (instant) ── */}
      <h3 className="section-subtitle">Ringkasan Tagihan</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
        <div className="preview-total-line"><span>Subtotal</span><span>{formatRupiah(totals.subtotal)}</span></div>
        {data.ppn > 0 && (
          <div className="preview-total-line"><span>PPN ({data.ppn}%)</span><span>{formatRupiah(totals.ppnAmount)}</span></div>
        )}
        {data.discount > 0 && (
          <div className="preview-total-line" style={{ color: 'var(--danger)' }}><span>Diskon</span><span>-{formatRupiah(data.discount)}</span></div>
        )}
        {data.shipping > 0 && (
          <div className="preview-total-line"><span>Ongkir</span><span>{formatRupiah(data.shipping)}</span></div>
        )}
        <div className="preview-total-line grand" style={{ width: '100%' }}><span>Total</span><span>{formatRupiah(totals.total)}</span></div>
      </div>

      {/* ── Kalkulasi & Biaya ── */}
      <h3 className="section-subtitle">Kalkulasi & Biaya</h3>
      <div className="field-row cols-3">
        <div className="field">
          <label>PPN (%)</label>
          <input
            type="number"
            value={data.ppn}
            min="0"
            max="100"
            onChange={(e) =>
              setData((d) => ({ ...d, ppn: Number(e.target.value) }))
            }
          />
        </div>
        <div className="field">
          <label>Diskon (Rp)</label>
          <input
            type="number"
            value={data.discount}
            min="0"
            onChange={(e) =>
              setData((d) => ({ ...d, discount: Number(e.target.value) }))
            }
          />
        </div>
        <div className="field">
          <label>Ongkir (Rp)</label>
          <input
            type="number"
            value={data.shipping}
            min="0"
            onChange={(e) =>
              setData((d) => ({ ...d, shipping: Number(e.target.value) }))
            }
          />
        </div>
      </div>

      {/* ── Pembayaran ── */}
      <h3 className="section-subtitle">Pembayaran</h3>
      <div className="field-row cols-2">
        <div className="field">
          <label>Nama Bank</label>
          <input
            type="text"
            placeholder="BCA, Mandiri, BNI, dll"
            value={data.bankName}
            onChange={(e) =>
              setData((d) => ({ ...d, bankName: e.target.value }))
            }
          />
        </div>
        <div className="field">
          <label>No. Rekening</label>
          <input
            type="text"
            placeholder="1234567890"
            value={data.bankAccount}
            onChange={(e) =>
              setData((d) => ({ ...d, bankAccount: e.target.value }))
            }
          />
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>A/N Rekening</label>
          <input
            type="text"
            placeholder="Nama pemilik rekening"
            value={data.bankHolder}
            onChange={(e) =>
              setData((d) => ({ ...d, bankHolder: e.target.value }))
            }
          />
        </div>
      </div>

      {/* ── Catatan & Syarat ── */}
      <h3 className="section-subtitle">Catatan & Syarat</h3>
      <div className="field">
        <textarea
          rows={2}
          placeholder="Contoh: Pembayaran maks 7 hari setelah invoice terbit."
          value={data.notes}
          onChange={(e) =>
            setData((d) => ({ ...d, notes: e.target.value }))
          }
        />
      </div>
    </div>
  );
}
