import {OrderStatus} from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Order Placed',
  'Confirmed',
  'Packed',
  'Out for Delivery',
  'Delivered',
];

export function getStatusStyle(status: OrderStatus): { text: string; bg: string; border: string } {
  switch (status) {
    case 'Delivered':
      return {text: 'text-[#145335]', bg: 'bg-[#E5F1EA]', border: 'border-[#BFE0CD]'};
    case 'Out for Delivery':
      return {text: 'text-[#0E5A6F]', bg: 'bg-[#E7F4F8]', border: 'border-[#BCE0EB]'};
    case 'Packed':
      return {text: 'text-[#6A4C10]', bg: 'bg-[#FCF5E3]', border: 'border-[#EBD9A8]'};
    case 'Confirmed':
      return {text: 'text-[#1F4E79]', bg: 'bg-[#EAF2FA]', border: 'border-[#C1D7EC]'};
    case 'Cancelled':
      return {text: 'text-[#991B1B]', bg: 'bg-[#FEF2F2]', border: 'border-[#FECACA]'};
    case 'Order Placed':
    default:
      return {text: 'text-[#3F5246]', bg: 'bg-[#F1F4F1]', border: 'border-[#D7DFDA]'};
  }
}

export function getNextStatus(current: OrderStatus): OrderStatus | null {
  const idx = ORDER_STATUS_SEQUENCE.indexOf(current);
  if (idx === -1 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return null;
  return ORDER_STATUS_SEQUENCE[idx + 1];
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
}
