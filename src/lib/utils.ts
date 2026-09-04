export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const random = String(Math.floor(100 + Math.random() * 900));
  return `INV/${yy}/${mm}/${dd}/${random}`;
}

// Renders an element to A4 PDF via html2pdf.js (dynamically imported).
export async function downloadPdf(element: HTMLElement, filename: string): Promise<void> {
  const html2pdf = (await import('html2pdf.js')).default;
  await html2pdf().set({
    margin: 0,
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(element).save();
}

function normalizeWaPhone(raw: string): string | null {
  let phone = (raw || '').replace(/\D/g, '');
  if (!phone) return null;
  if (!phone.startsWith('62')) phone = '62' + phone.replace(/^0/, '');
  return phone;
}

// Opens a WhatsApp chat with the given text. Returns false when no phone number.
export function sendWhatsApp(rawPhone: string, text: string): boolean {
  const phone = normalizeWaPhone(rawPhone);
  if (!phone) return false;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  return true;
}
