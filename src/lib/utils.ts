import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: any) {
  if (!date) return '';
  const d = date.toDate ? date.toDate() : new Date(date);
  return d.toLocaleString('uk-UA');
}

export function normalizeBarcode(barcode: string): string {
  const trimmed = String(barcode).trim();
  // If barcode is 12 digits, prepend '0' to make it EAN-13
  if (trimmed.length === 12 && /^\d+$/.test(trimmed)) {
    return '0' + trimmed;
  }
  return trimmed;
}
