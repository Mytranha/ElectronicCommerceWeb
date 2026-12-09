// Business rules shared by every module. The frontend reads them from GET /api/v1/config,
// so prices, fees and labels have a single source of truth on the server.

export const VAT_RATE = 0.08; // Reduced VAT rate (10% -> 8%) under the Government's VAT reduction policy

export const SHIPPING_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard Delivery',
    description: '3–5 days nationwide, 100% breakage insurance',
    fee: 45000,
  },
  {
    id: 'express',
    label: 'Express Inner-City (2 hours)',
    description: 'Ho Chi Minh City & Hanoi only, shockproof courier',
    fee: 95000,
  },
  {
    id: 'vip_b2b',
    label: 'VIP B2B Freight',
    description: 'Free for orders from 5,000,000 ₫, otherwise 120,000 ₫',
    fee: 120000,
    freeFrom: 5000000,
  },
];

export const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on Delivery (COD)', description: 'Pay the courier when the package arrives' },
  { id: 'BANK_QR', label: 'Bank Transfer via VietQR', description: 'Scan the QR code with any Vietnamese banking app' },
];

// Simulated receiving account shown on the VietQR payment screen (demo only, not a real account).
export const BANK_ACCOUNT = {
  bankName: 'Demo Bank (simulated)',
  accountNumber: '0000 1234 5678',
  accountName: 'V-CRAFTHUB DEMO STORE',
};

export const ORDER_FLOW = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPING', 'DELIVERED'];
export const ORDER_STATUSES = [...ORDER_FLOW, 'CANCELLED'];
export const PAYMENT_STATUSES = ['UNPAID', 'AWAITING_CONFIRMATION', 'PAID', 'REFUNDED'];

export const DEFAULT_STATUS_NOTES = {
  PENDING: 'Order received. Waiting for store confirmation.',
  CONFIRMED: 'Order confirmed. Artisan items are being prepared.',
  PACKED: 'Wrapped in 3-layer shockproof foam and sealed at the V-CraftHub warehouse.',
  SHIPPING: 'Handed over to the insured logistics carrier.',
  DELIVERED: 'Package delivered intact and signed by the recipient.',
  CANCELLED: 'Order cancelled. Reserved stock has been released.',
};

export const CATEGORIES = ['Traditional Ceramics', 'Silk & Lacquer', 'Tea & Incense', 'Gift Bundles'];

export function shippingFeeFor(methodId, subtotal) {
  const option = SHIPPING_OPTIONS.find((o) => o.id === methodId);
  if (!option) return null;
  if (option.freeFrom && subtotal >= option.freeFrom) return 0;
  return option.fee;
}
