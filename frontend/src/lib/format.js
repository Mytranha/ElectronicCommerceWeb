export const formatVND = (n) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;

export const formatCompactVND = (n) => {
  const v = Number(n || 0);
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, '')}B ₫`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, '')}M ₫`;
  if (v >= 1e3) return `${Math.round(v / 1e3)}K ₫`;
  return `${v} ₫`;
};

export const formatDateTime = (d) =>
  new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const ORDER_STATUS_META = {
  PENDING: { label: 'Pending confirmation', short: 'Pending', tone: 'bg-amber-100 text-amber-900' },
  CONFIRMED: { label: 'Confirmed', short: 'Confirmed', tone: 'bg-sky-100 text-sky-900' },
  PACKED: { label: 'Packed (shockproof)', short: 'Packed', tone: 'bg-indigo-100 text-indigo-900' },
  SHIPPING: { label: 'Out for delivery', short: 'Shipping', tone: 'bg-blue-100 text-blue-900' },
  DELIVERED: { label: 'Delivered', short: 'Delivered', tone: 'bg-emerald-100 text-emerald-900' },
  CANCELLED: { label: 'Cancelled', short: 'Cancelled', tone: 'bg-stone-200 text-stone-700' },
};

export const PAYMENT_STATUS_META = {
  UNPAID: { label: 'Unpaid', tone: 'bg-stone-100 text-stone-700' },
  AWAITING_CONFIRMATION: { label: 'Transfer reported – verifying', tone: 'bg-amber-100 text-amber-900' },
  PAID: { label: 'Paid', tone: 'bg-emerald-100 text-emerald-900' },
  REFUNDED: { label: 'Refunded', tone: 'bg-purple-100 text-purple-900' },
};

export const ORDER_FLOW = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPING', 'DELIVERED'];
