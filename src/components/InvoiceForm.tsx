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

export default function InvoiceForm({ data, setData, isPro }: Props) {
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setData(d => ({ ...d, items: newItems }));
  };

  const addItem = () => setData(d => ({ ...d, items: [...d.items, { description: '', price: 0, quantity: 1 }] }));
  const removeItem = (index: number) => setData(d => ({ ...d, items: d.items.filter((_, i) => i !== index) }));

  // ponytail: computeTotals tiap render. O(items) murah untuk invoice MSME (<= ~50 baris).
  // Re-render tidak memotong fokus: controlled input + key={idx} = DOM node sama, React update in-place.
  const totals = computeTotals(data);

  return (
    <div className="bg-white p-6 rounded-lg shadow space-y-4">
      <h2 className="text-xl font-bold mb-4">Data Invoice</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">No. Invoice</label>
          <input type="text" value={data.invoiceNumber} onChange={e => setData(d => ({ ...d, invoiceNumber: e.target.value }))} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">No. PO (Opsional)</label>
          <input type="text" value={data.poNumber} onChange={e => setData(d => ({ ...d, poNumber: e.target.value }))} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tgl Terbit</label>
          <input type="date" value={data.issueDate} onChange={e => setData(d => ({ ...d, issueDate: e.target.value }))} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tgl Jatuh Tempo</label>
          <input type="date" value={data.dueDate} onChange={e => setData(d => ({ ...d, dueDate: e.target.value }))} className="w-full border rounded px-3 py-2" />
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Ditagihkan Kepada</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700">Nama Klien</label>
            <input type="text" value={data.clientName} onChange={e => setData(d => ({ ...d, clientName: e.target.value }))} className="w-full border rounded px-3 py-2" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700">No. WhatsApp</label>
            <input type="text" value={data.clientPhone} onChange={e => setData(d => ({ ...d, clientPhone: e.target.value }))} className="w-full border rounded px-3 py-2" placeholder="628..." />
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Detail Toko / Pengirim</h3>
        {!isPro && (
          <p className="text-xs text-orange-600 mb-2">💡 Login & Upgrade Pro untuk auto-fill data toko.</p>
        )}
        <div className="space-y-2">
          <input type="text" placeholder="Nama Toko" value={data.senderName} onChange={e => setData(d => ({ ...d, senderName: e.target.value }))} className="w-full border rounded px-3 py-2" />
          <textarea placeholder="Alamat" value={data.senderAddress} onChange={e => setData(d => ({ ...d, senderAddress: e.target.value }))} className="w-full border rounded px-3 py-2" rows={2} />
          <input type="text" placeholder="NPWP (Opsional)" value={data.senderNpwp} onChange={e => setData(d => ({ ...d, senderNpwp: e.target.value }))} className="w-full border rounded px-3 py-2" />
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Barang / Jasa</h3>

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
          // ponytail: key={idx} aman untuk controlled input. Refactor ke stable ID bila fitur reorder/drag muncul.
          return (
            <div key={idx} className="p-3 sm:p-0 bg-slate-50/50 sm:bg-transparent rounded-lg border border-slate-200 sm:border-0 mb-3 sm:mb-2">
              <div className="grid grid-cols-12 gap-2 items-center">
                {/* Deskripsi */}
                <div className="col-span-12 sm:col-span-4">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1">Deskripsi</label>
                  <input
                    type="text"
                    placeholder="Nama barang / jasa..."
                    value={item.description}
                    onChange={e => updateItem(idx, 'description', e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                {/* Harga Satuan */}
                <div className="col-span-7 sm:col-span-3">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={item.price || ''}
                    onChange={e => updateItem(idx, 'price', Number(e.target.value))}
                    className="w-full h-10 px-3 text-sm rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                {/* Qty */}
                <div className="col-span-5 sm:col-span-2">
                  <label className="block sm:hidden text-xs font-medium text-slate-500 mb-1 text-center">Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', Number(e.target.value))}
                    className="w-full h-10 px-2 text-sm text-center rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                {/* Total per baris (kalkulasi otomatis) */}
                <div className="col-span-9 sm:col-span-2 flex sm:block items-center justify-between mt-2 sm:mt-0 pt-2 sm:pt-0 border-t border-slate-200 sm:border-0 text-right">
                  <span className="sm:hidden text-xs text-slate-500 font-medium">Subtotal:</span>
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
        <button onClick={addItem} className="text-blue-600 text-sm font-medium">+ Tambah Item</button>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Kalkulasi & Biaya</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">PPN (%)</label>
            <input type="number" value={data.ppn} onChange={e => setData(d => ({ ...d, ppn: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Diskon (Rp)</label>
            <input type="number" value={data.discount} onChange={e => setData(d => ({ ...d, discount: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Ongkir (Rp)</label>
            <input type="number" value={data.shipping} onChange={e => setData(d => ({ ...d, shipping: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" />
          </div>
        </div>
      </div>

      {/* Ringkasan Total Tagihan — menempel section Kalkulasi, sebelum Pembayaran */}
      <div className="border-t pt-4">
        <h3 className="font-semibold mb-3">Ringkasan Tagihan</h3>
        <div className="space-y-2 text-sm">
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
            <span className="text-base font-bold text-slate-900">TOTAL TAGIHAN</span>
            <span className="text-lg font-bold text-blue-600">{formatRupiah(totals.total)}</span>
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Pembayaran</h3>
        <div className="grid grid-cols-2 gap-4">
          <input type="text" placeholder="Nama Bank" value={data.bankName} onChange={e => setData(d => ({ ...d, bankName: e.target.value }))} className="w-full border rounded px-3 py-2" />
          <input type="text" placeholder="No. Rekening" value={data.bankAccount} onChange={e => setData(d => ({ ...d, bankAccount: e.target.value }))} className="w-full border rounded px-3 py-2" />
          <input type="text" placeholder="A/N Rekening" value={data.bankHolder} onChange={e => setData(d => ({ ...d, bankHolder: e.target.value }))} className="w-full border rounded px-3 py-2 col-span-2" />
        </div>
      </div>

      <div className="border-t pt-4">
        <label className="block text-sm font-medium text-gray-700">Catatan & Syarat</label>
        <textarea value={data.notes} onChange={e => setData(d => ({ ...d, notes: e.target.value }))} className="w-full border rounded px-3 py-2" rows={2} />
      </div>
    </div>
  );
}
