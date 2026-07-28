interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ProUpgradeModal({ open, onClose }: Props) {
  return (
    <div
      className={`modal-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <h3>Upgrade ke Pro</h3>
        <p>Unlock simpan riwayat, hapus watermark, upload stempel &amp; QRIS, dan auto-fill data toko.</p>
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={() => { onClose(); /* TODO: wire to real checkout */ }}>
            Upgrade Sekarang
          </button>
          <button className="btn btn-ghost" onClick={onClose}>
            Nanti Saja
          </button>
        </div>
      </div>
    </div>
  );
}
