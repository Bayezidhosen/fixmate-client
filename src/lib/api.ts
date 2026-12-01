import { format } from 'date-fns';
import { Payment } from '../types/index.ts';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'FixMate');
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.error || `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export async function uploadImageFile(file: File): Promise<{ url: string; provider: string }> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Only JPEG, PNG, or WEBP images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file must be 5 MB or smaller.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  return apiFetch<{ url: string; provider: string }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });
}

// jsPDF is imported lazily so the ~350 kB library only loads when an invoice
// is actually downloaded, keeping it out of the main application bundle.
export async function downloadInvoicePdf(payment: Payment): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('FixMate Repair Invoice', 20, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Smart Device & Home Appliance Repair Platform', 20, 31);

  doc.setDrawColor(226, 232, 240);
  doc.line(20, 38, 190, 38);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  const rows: Array<[string, string]> = [
    ['Transaction ID', payment.transactionId],
    ['Booking ID', payment.bookingId],
    ['Paid Date', format(new Date(payment.paidAt), 'PPpp')],
    ['Service', payment.serviceTitle],
    ['Customer', `${payment.customerName} (${payment.customerEmail})`],
    ['Technician', `${payment.technicianName} (${payment.technicianEmail})`],
    ['Payment Status', 'PAID (Verified via Stripe Test Mode)'],
  ];

  let y = 50;
  for (const [label, value] of rows) {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(value, 68, y, { maxWidth: 120 });
    y += 11;
  }

  doc.line(20, y + 4, 190, y + 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Total Paid: $${payment.amount.toFixed(2)} ${payment.currency.toUpperCase()}`, 20, y + 16);

  doc.save(`FixMate-Invoice-${payment.transactionId}.pdf`);
}
