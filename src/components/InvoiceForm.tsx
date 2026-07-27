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
    setData(d => ({ ...d, items: newItems }));
  };

  const addItem = () => setData(d => ({ ...d, items: [...d.items, { description: '', price: 0, quantity: 1 }] }));
  const removeItem = (index: number) => setData(d => ({ ...d, items: d.items.filter((_, i) => i !== index) }));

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
        {data.items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2 mb-2 items-end">
            <div className="col-span-5">
              <input type="text" placeholder="Deskripsi" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-3">
              <input type="number" placeholder="Harga" value={item.price} onChange={e => updateItem(idx, 'price', Number(e.target.value))} className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <input type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <button onClick={() => removeItem(idx)} className="text-red-500 text-sm">Hapus</button>
            </div>
          </div>
        ))}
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
