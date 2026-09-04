import { forwardRef } from 'react';
import type { InvoiceData } from '../lib/types';
import { formatRupiah } from '../lib/utils';
import { computeTotals } from '../lib/invoice';

interface PreviewSettings {
  logoUrl: string;
  stampUrl: string;
  qrisUrl: string;
}

interface Props {
  data: InvoiceData;
  isPro: boolean;
  settings?: PreviewSettings;
}

function esc(s: string | undefined | null): string {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}

const InvoicePreview = forwardRef<HTMLDivElement, Props>(function InvoicePreview({ data, isPro, settings }: Props, ref) {
  const { subtotal, ppnAmount, total } = computeTotals(data);

  return (
    <div className="preview-frame" id="pdf-template" ref={ref}>
      <div className="preview-header">
        <div className="preview-header-left">
          <div className="preview-logo">
            {settings?.logoUrl
              ? <img src={esc(settings.logoUrl)} alt="Logo" />
              : 'Logo'}
          </div>
          <h2 style={{ fontWeight: 600, fontSize: 'var(--text-base)', marginBottom: '4px' }}>
            {esc(data.senderName || 'Nama Toko Anda')}
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--muted)', whiteSpace: 'pre-line', lineHeight: 1.4 }}>
            {esc(data.senderAddress || 'Alamat Toko')}
          </p>
          {data.senderNpwp && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: '4px' }}>
              NPWP: {esc(data.senderNpwp)}
            </p>
          )}
        </div>
        <div className="preview-header-right">
          <div className="preview-title">INVOICE</div>
          <p className="preview-meta">{esc(data.invoiceNumber)}</p>
          {data.poNumber && <p className="preview-meta">PO: {esc(data.poNumber)}</p>}
          <div className="preview-meta" style={{ marginTop: '8px' }}>
            <p><strong>Tgl Terbit:</strong> {esc(data.issueDate || '-')}</p>
            <p><strong>Jatuh Tempo:</strong> {esc(data.dueDate || '-')}</p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 'var(--space-8)' }} dangerouslySetInnerHTML={{
        __html: `<p style="font-size:var(--text-xs);color:var(--muted);margin-bottom:4px">Ditagihkan Kepada:</p>
          <h3 style="font-weight:600;font-size:var(--text-base);color:var(--fg)">${esc(data.clientName || 'Nama Klien')}</h3>
          ${data.clientPhone ? `<p style="font-size:var(--text-sm);color:var(--muted)">${esc(data.clientPhone)}</p>` : ''}`
      }} />

      <div className="preview-table-wrap">
        <table className="preview-table">
          <thead>
            <tr>
              <th>Deskripsi</th>
              <th style={{ textAlign: 'right' }}>Harga</th>
              <th style={{ textAlign: 'center' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((it, i) => (
              <tr key={i}>
                <td>{esc(it.description || '-')}</td>
                <td className="tabular-nums">{formatRupiah(it.price)}</td>
                <td style={{ textAlign: 'center' }}>{it.quantity}</td>
                <td className="tabular-nums">{formatRupiah(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="preview-totals">
        <div className="preview-totals-inner">
          <div className="preview-total-line"><span>Subtotal</span><span className="tabular-nums">{formatRupiah(subtotal)}</span></div>
          <div className="preview-total-line"><span>PPN ({data.ppn}%)</span><span className="tabular-nums">{formatRupiah(ppnAmount)}</span></div>
          {data.discount > 0 && (
            <div className="preview-total-line" style={{ color: 'var(--danger)' }}>
              <span>Diskon</span><span className="tabular-nums">-{formatRupiah(data.discount)}</span>
            </div>
          )}
          {data.shipping > 0 && (
            <div className="preview-total-line"><span>Ongkir</span><span className="tabular-nums">{formatRupiah(data.shipping)}</span></div>
          )}
          <div className="preview-total-line grand"><span>Total</span><span className="tabular-nums">{formatRupiah(total)}</span></div>
        </div>
      </div>

      <div className="preview-footer-grid">
        <div>
          <h4 style={{ fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: '8px' }}>Pembayaran via Transfer:</h4>
          <p style={{ fontSize: 'var(--text-sm)' }}>{esc(data.bankName || '-')}</p>
          <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{esc(data.bankAccount || '-')}</p>
          <p style={{ fontSize: 'var(--text-sm)' }}>a.n {esc(data.bankHolder || '-')}</p>
          {isPro && settings?.qrisUrl && (
            <div style={{ marginTop: '12px' }}>
              <p style={{ fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '4px' }}>ATAU SCAN QRIS:</p>
              <img src={esc(settings.qrisUrl)} alt="QRIS" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="preview-stamp" style={{ marginLeft: 'auto' }}>
            {isPro && settings?.stampUrl
              ? <img src={esc(settings.stampUrl)} alt="Stempel" />
              : 'Tanda Tangan / Stempel'}
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="preview-notes">
          <p style={{ fontWeight: 600, marginBottom: '4px' }}>Catatan:</p>
          <p style={{ whiteSpace: 'pre-line' }}>{esc(data.notes)}</p>
        </div>
      )}

      {!isPro && (
        <div className="preview-branding">
          Dibuat secara gratis dengan kuitansi.web.id
        </div>
      )}
    </div>
  );
});

export default InvoicePreview;
