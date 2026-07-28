import { computeTotals } from '../lib/invoice';
import { formatRupiah } from '../lib/utils';
import type { InvoiceData, InvoiceItem } from '../lib/types';

interface Props {
  data: InvoiceData;
  setData: React.Dispatch<React.SetStateAction<InvoiceData>>;
  isPro: boolean;
}

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
);

const inputClass =
  'w-full h-10 px-3 py-2 text-sm rounded-md border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all';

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

  return (
    <div className="bg-slate-50/50 p-4 sm:p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Data Invoice</h2>

      {/* ── No. Invoice & PO ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            No. Invoice
          </label>
          <input
            type="text"
            value={data.invoiceNumber}
            onChange={(e) =>
              setData((d) => ({ ...d, invoiceNumber: e.target.value }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            No. PO (Opsional)
          </label>
          <input
            type="text"
            value={data.poNumber}
            onChange={(e) =>
              setData((d) => ({ ...d, poNumber: e.target.value }))
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* ── Tgl Terbit & Jatuh Tempo ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tgl Terbit
          </label>
          <input
            type="date"
            value={data.issueDate}
            onChange={(e) =>
              setData((d) => ({ ...d, issueDate: e.target.value }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tgl Jatuh Tempo
          </label>
          <input
            type="date"
            value={data.dueDate}
            onChange={(e) =>
              setData((d) => ({ ...d, dueDate: e.target.value }))
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* ── Ditagihkan Kepada ── */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Ditagihkan Kepada
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Klien
            </label>
            <input
              type="text"
              value={data.clientName}
              onChange={(e) =>
                setData((d) => ({ ...d, clientName: e.target.value }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              No. WhatsApp
            </label>
            <input
              type="text"
              value={data.clientPhone}
              onChange={(e) =>
                setData((d) => ({ ...d, clientPhone: e.target.value }))
              }
              className={inputClass}
              placeholder="628..."
            />
          </div>
        </div>
      </div>

      {/* ── Detail Toko / Pengirim ── */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Detail Toko / Pengirim
        </h3>
        {!isPro && (
          <p className="text-xs text-orange-600 mb-2">
            Login & Upgrade Pro untuk auto-fill data toko.
          </p>
        )}
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Nama Toko"
            value={data.senderName}
            onChange={(e) =>
              setData((d) => ({ ...d, senderName: e.target.value }))
            }
            className={inputClass}
          />
          <textarea
            placeholder="Alamat"
            value={data.senderAddress}
            onChange={(e) =>
              setData((d) => ({ ...d, senderAddress: e.target.value }))
            }
            className={`${inputClass} min-h-[60px]`}
            rows={2}
          />
          <input
            type="text"
            placeholder="NPWP (Opsional)"
            value={data.senderNpwp}
            onChange={(e) =>
              setData((d) => ({ ...d, senderNpwp: e.target.value }))
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* ── Barang / Jasa ── */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Barang / Jasa
        </h3>

        {/* Header kolom — desktop only */}
        <div className="hidden sm:grid grid-cols-12 gap-2 text-xs font-medium text-slate-500 px-1 mb-1">
          <div className="col-span-4">Deskripsi Produk / Jasa</div>
          <div className="col-span-3">Harga Satuan (Rp)</div>
          <div className="col-span-2 text-center">Qty</div>
          <div className="col-span-2 text-right">Total (Rp)</div>
          <div className="col-span-1"></div>
        </div>

        {data.items.map((item, idx) => {
          const itemTotal = (item.price || 0) * (item.quantity || 0);
          // ponytail: key={idx} aman untuk controlled input.
          return (
            <div
              key={idx}
              className="p-3 sm:p-0 bg-white sm:bg-transparent rounded-lg border border-slate-200 sm:border-0 mb-3 sm:mb-2"
            >
              <div className="grid grid-cols-12 gap-2 items-center">
                {/* Deskripsi */}
                <div className="col-span-12 sm:col-span-4">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1">
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    placeholder="Nama barang / jasa..."
                    value={item.description}
                    onChange={(e) =>
                      updateItem(idx, 'description', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                {/* Harga Satuan */}
                <div className="col-span-7 sm:col-span-3">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={item.price || ''}
                    onChange={(e) =>
                      updateItem(idx, 'price', Number(e.target.value))
                    }
                    className={inputClass}
                  />
                </div>

                {/* Qty */}
                <div className="col-span-5 sm:col-span-2">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1 text-center">
                    Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(idx, 'quantity', Number(e.target.value))
                    }
                    className={`${inputClass} text-center`}
                  />
                </div>

                {/* Total per baris */}
                <div className="col-span-9 sm:col-span-2 flex sm:block items-center justify-between mt-2 sm:mt-0 pt-2 sm:pt-0 border-t border-slate-200 sm:border-0 text-right">
                  <span className="sm:hidden text-xs text-slate-500 font-medium">
                    Subtotal:
                  </span>
                  <span className="font-semibold text-xs sm:text-sm text-slate-800 truncate">
                    {formatRupiah(itemTotal)}
                  </span>
                </div>

                {/* Hapus */}
                <div className="col-span-3 sm:col-span-1 text-right sm:text-center mt-2 sm:mt-0 pt-2 sm:pt-0 border-t border-slate-200 sm:border-0">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 text-slate-400 hover:text-red-500 transition-colors rounded"
                    title="Hapus Item"
                    aria-label={`Hapus item ${idx + 1}`}
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <button
          onClick={addItem}
          className="text-blue-600 text-sm font-medium mt-1"
        >
          + Tambah Item
        </button>
      </div>

      {/* ── Kalkulasi & Biaya ── */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Kalkulasi & Biaya
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              PPN (%)
            </label>
            <input
              type="number"
              value={data.ppn}
              onChange={(e) =>
                setData((d) => ({ ...d, ppn: Number(e.target.value) }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Diskon (Rp)
            </label>
            <input
              type="number"
              value={data.discount}
              onChange={(e) =>
                setData((d) => ({ ...d, discount: Number(e.target.value) }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Ongkir (Rp)
            </label>
            <input
              type="number"
              value={data.shipping}
              onChange={(e) =>
                setData((d) => ({ ...d, shipping: Number(e.target.value) }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* ── Ringkasan Tagihan ── */}
      <div className="mt-6 pt-4 border-t border-slate-200 space-y-2 text-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Ringkasan Tagihan
        </h3>
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{formatRupiah(totals.subtotal)}</span>
        </div>
        {data.ppn > 0 && (
          <div className="flex justify-between text-slate-600 border-t border-slate-100 pt-2">
            <span>PPN ({data.ppn}%)</span>
            <span>+{formatRupiah(totals.ppnAmount)}</span>
          </div>
        )}
        {data.discount > 0 && (
          <div className="flex justify-between text-slate-600 border-t border-slate-100 pt-2">
            <span>Diskon</span>
            <span>-{formatRupiah(data.discount)}</span>
          </div>
        )}
        {data.shipping > 0 && (
          <div className="flex justify-between text-slate-600 border-t border-slate-100 pt-2">
            <span>Ongkir</span>
            <span>+{formatRupiah(data.shipping)}</span>
          </div>
        )}
        <div className="flex justify-between items-center border-t-2 border-slate-300 pt-3 mt-1">
          <span className="text-base font-bold text-slate-900">
            TOTAL TAGIHAN
          </span>
          <span className="text-lg font-bold text-blue-600">
            {formatRupiah(totals.total)}
          </span>
        </div>
      </div>

      {/* ── Pembayaran ── */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900 mb-3">
          Pembayaran
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Bank
            </label>
            <input
              type="text"
              placeholder="BCA, Mandiri, dll"
              value={data.bankName}
              onChange={(e) =>
                setData((d) => ({ ...d, bankName: e.target.value }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              No. Rekening
            </label>
            <input
              type="text"
              placeholder="1234567890"
              value={data.bankAccount}
              onChange={(e) =>
                setData((d) => ({ ...d, bankAccount: e.target.value }))
              }
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              A/N Rekening
            </label>
            <input
              type="text"
              placeholder="Nama pemilik rekening"
              value={data.bankHolder}
              onChange={(e) =>
                setData((d) => ({ ...d, bankHolder: e.target.value }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* ── Catatan ── */}
      <div className="border-t border-slate-200 pt-4">
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Catatan & Syarat
        </label>
        <textarea
          value={data.notes}
          onChange={(e) =>
            setData((d) => ({ ...d, notes: e.target.value }))
          }
          className={`${inputClass} min-h-[60px]`}
          rows={2}
        />
      </div>
    </div>
  );
}
