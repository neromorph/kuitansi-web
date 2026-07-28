import type { InvoiceData } from '../lib/types';
import { formatRupiah } from '../lib/utils';

interface Props {
  data: InvoiceData;
  isPro: boolean;
}

function computeTotals(data: InvoiceData) {
  const subtotal = data.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const ppnAmount = subtotal * (data.ppn / 100);
  const total = subtotal + ppnAmount - data.discount + data.shipping;
  return { subtotal, ppnAmount, total };
}

export default function InvoicePreview({ data, isPro }: Props) {
  const { subtotal, ppnAmount, total } = computeTotals(data);

  return (
    <div id="pdf-template" className="bg-white border border-slate-200 rounded-lg p-6 text-xs text-slate-800 shadow-sm relative overflow-hidden min-h-[700px]">
      {/* Watermark */}
      {!isPro && (
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none rotate-[-30deg] text-5xl font-black tracking-widest text-slate-900">
          KUITANSI.WEB.ID
        </div>
      )}

      <div className="relative z-10 space-y-5">
        {/* Header Row */}
        <div className="flex justify-between items-start">
          <div className="w-20 h-10 rounded bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 font-medium">
            Logo
          </div>
          <div className="text-right">
            <h1 className="text-base font-bold uppercase tracking-wide">INVOICE</h1>
            <p className="text-slate-500 mt-0.5">{data.invoiceNumber}</p>
            <div className="mt-2 text-[11px] text-slate-600 space-y-0.5">
              <p><span className="font-semibold">Tgl Terbit:</span> {data.issueDate || '-'}</p>
              <p><span className="font-semibold">Jatuh Tempo:</span> {data.dueDate || '-'}</p>
            </div>
          </div>
        </div>

        {/* Parties Info */}
        <div>
          <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Dari:</p>
          <p className="font-semibold">{data.senderName || 'Nama Toko Anda'}</p>
          <p className="text-slate-500">{data.senderAddress || 'Alamat Toko'}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Ditagihkan Kepada:</p>
          <p className="font-semibold">{data.clientName || 'Nama Klien'}</p>
        </div>

        {/* Item Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-300">
              <th className="text-left py-2 text-[11px] font-semibold text-slate-500 uppercase">Deskripsi</th>
              <th className="text-right py-2 text-[11px] font-semibold text-slate-500 uppercase">Harga</th>
              <th className="text-center py-2 text-[11px] font-semibold text-slate-500 uppercase">Qty</th>
              <th className="text-right py-2 text-[11px] font-semibold text-slate-500 uppercase">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, i) => (
              <tr key={i} className="border-b border-slate-100">
                <td className="py-1.5">{item.description || '-'}</td>
                <td className="py-1.5 text-right">{formatRupiah(item.price)}</td>
                <td className="py-1.5 text-center">{item.quantity}</td>
                <td className="py-1.5 text-right">{formatRupiah(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals Block */}
        <div className="flex justify-end">
          <div className="w-1/2 space-y-0.5">
            <div className="flex justify-between text-[11px]">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>PPN ({data.ppn}%)</span>
              <span>{formatRupiah(ppnAmount)}</span>
            </div>
            {data.discount > 0 && (
              <div className="flex justify-between text-[11px] text-red-600">
                <span>Diskon</span>
                <span>-{formatRupiah(data.discount)}</span>
              </div>
            )}
            {data.shipping > 0 && (
              <div className="flex justify-between text-[11px]">
                <span>Ongkir</span>
                <span>{formatRupiah(data.shipping)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold border-t border-slate-300 pt-1 mt-1">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        {/* Footer: Payment + Signature */}
        <div className="flex justify-between items-end pt-2">
          <div>
            <p className="text-[11px] font-semibold mb-0.5">Pembayaran via Transfer:</p>
            <p>{data.bankName || '-'}</p>
            <p className="font-semibold">{data.bankAccount || '-'}</p>
            <p>a.n {data.bankHolder || '-'}</p>
          </div>
          <div className="w-32 h-20 bg-slate-50 border border-dashed border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400 text-center p-2">
            Tanda Tangan / Stempel
          </div>
        </div>

        {/* Notes */}
        {data.notes && (
          <div className="pt-1">
            <p className="text-[11px] font-semibold mb-0.5">Catatan:</p>
            <p className="text-slate-500 whitespace-pre-line">{data.notes}</p>
          </div>
        )}

        {/* Footer */}
        {!isPro && (
          <p className="text-[9px] text-slate-400 text-center pt-2 border-t border-slate-100">
            Dibuat via kuitansi.web.id - Aplikasi Invoice Gratis & Mudah untuk UMKM
          </p>
        )}
      </div>
    </div>
  );
}
