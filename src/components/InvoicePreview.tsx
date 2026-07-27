import type { InvoiceData } from '../lib/types';
import { formatRupiah } from '../lib/utils';
import ProUpgradeButton from './ui/ProUpgradeButton';

interface Props {
  data: InvoiceData;
  subtotal: number;
  ppnAmount: number;
  total: number;
  isPro: boolean;
  profile: any;
  user: any;
  onDownload: () => void;
  onWhatsApp: () => void;
  onSave: () => void;
}

export default function InvoicePreview({ data, subtotal, ppnAmount, total, isPro, profile, user, onDownload, onWhatsApp, onSave }: Props) {
  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg shadow flex flex-col md:flex-row justify-between items-center gap-3 no-print">
        <div className="flex gap-2">
          <button onClick={onDownload} className="bg-green-600 text-white px-4 py-2 rounded font-medium hover:bg-green-700 transition">📄 Download PDF</button>
          {data.clientPhone && <button onClick={onWhatsApp} className="bg-emerald-500 text-white px-4 py-2 rounded font-medium hover:bg-emerald-600 transition">💬 Kirim WA</button>}
          {user && <button onClick={onSave} className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 transition">💾 Simpan Invoice</button>}
        </div>
        {!isPro && (
          <ProUpgradeButton />
        )}
      </div>

      <div id="pdf-template" className="bg-white p-8 min-h-[1123px] w-full max-w-[794px] mx-auto shadow-md relative">
        {!isPro && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
            <span className="text-6xl font-bold text-gray-400 rotate-[-45deg]">WATERMARK</span>
          </div>
        )}

        <div className="flex justify-between items-start mb-8">
          <div>
            {isPro && profile?.logo_url ? (
              <img src={profile.logo_url} alt="Logo" className="h-16 object-contain mb-2" crossOrigin="anonymous" />
            ) : (
              <div className="h-16 w-32 bg-gray-200 flex items-center justify-center text-xs text-gray-500 mb-2">
                {isPro ? 'Upload Logo' : 'Free Tier'}
              </div>
            )}
            <h2 className="text-xl font-bold">{data.senderName || 'Nama Toko Anda'}</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line">{data.senderAddress || 'Alamat Toko'}</p>
            {data.senderNpwp && <p className="text-sm text-gray-600">NPWP: {data.senderNpwp}</p>}
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-800">INVOICE</h1>
            <p className="text-sm text-gray-600">{data.invoiceNumber}</p>
            {data.poNumber && <p className="text-sm text-gray-600">PO: {data.poNumber}</p>}
            <div className="mt-2 text-sm">
              <p><span className="text-gray-500">Tgl Terbit:</span> {data.issueDate || '-'}</p>
              <p><span className="text-gray-500">Jatuh Tempo:</span> {data.dueDate || '-'}</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-sm text-gray-500 mb-1">Ditagihkan Kepada:</p>
          <h3 className="font-bold text-lg">{data.clientName || 'Nama Klien'}</h3>
          {data.clientPhone && <p className="text-sm text-gray-600">{data.clientPhone}</p>}
        </div>

        <table className="w-full mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-2">Deskripsi</th>
              <th className="text-right py-2">Harga</th>
              <th className="text-right py-2">Qty</th>
              <th className="text-right py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-200">
                <td className="py-2">{item.description || '-'}</td>
                <td className="text-right py-2">{formatRupiah(item.price)}</td>
                <td className="text-right py-2">{item.quantity}</td>
                <td className="text-right py-2">{formatRupiah(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-8">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatRupiah(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>PPN ({data.ppn}%)</span><span>{formatRupiah(ppnAmount)}</span></div>
            {data.discount > 0 && <div className="flex justify-between text-sm text-red-600"><span>Diskon</span><span>-{formatRupiah(data.discount)}</span></div>}
            {data.shipping > 0 && <div className="flex justify-between text-sm"><span>Ongkir</span><span>{formatRupiah(data.shipping)}</span></div>}
            <div className="flex justify-between font-bold text-lg border-t-2 border-gray-800 pt-2">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h4 className="font-bold text-sm mb-2">Pembayaran via Transfer:</h4>
            <p className="text-sm">{data.bankName}</p>
            <p className="text-sm font-medium">{data.bankAccount}</p>
            <p className="text-sm">a.n {data.bankHolder}</p>
            {isPro && profile?.qris_url && (
              <div className="mt-3">
                <p className="text-xs font-bold mb-1">ATAU SCAN QRIS:</p>
                <img src={profile.qris_url} alt="QRIS" className="w-32 h-32 object-contain" crossOrigin="anonymous" />
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="mb-4">
              {isPro && profile?.stempel_url ? (
                <img src={profile.stempel_url} alt="Stempel" className="h-24 object-contain ml-auto" crossOrigin="anonymous" />
              ) : (
                <div className="h-24 w-32 bg-gray-100 ml-auto flex items-center justify-center text-xs text-gray-400">Tanda Tangan / Stempel</div>
              )}
            </div>
          </div>
        </div>

        {data.notes && (
          <div className="bg-gray-50 p-3 rounded text-sm text-gray-700 mb-4">
            <p className="font-medium mb-1">Catatan:</p>
            <p className="whitespace-pre-line">{data.notes}</p>
          </div>
        )}

        {!isPro && (
          <div className="text-center mt-8 pt-4 border-t">
            <p className="text-xs text-gray-400">Dibuat via kuitansi.web.id - Aplikasi Invoice Gratis & Mudah untuk UMKM</p>
          </div>
        )}
      </div>
    </div>
  );
}
