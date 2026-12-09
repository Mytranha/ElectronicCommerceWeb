import crypto from 'node:crypto';
import { prisma } from '../../config/database.js';
import {
  VAT_RATE,
  SHIPPING_OPTIONS,
  PAYMENT_METHODS,
  ORDER_FLOW,
  DEFAULT_STATUS_NOTES,
  GIFT_WRAPS,
  CATEGORY_CODES,
  CLAIM_WINDOW_DAYS,
  b2bTierFor,
  shippingFeeFor,
} from '../../config/business.js';
import { badRequest, conflict, notFound } from '../../utils/http.js';
import { cleanText, cleanInt, TAX_CODE_REGEX } from '../../utils/validate.js';

export function serializeOrder(order) {
  const parse = (text, fallback) => {
    try {
      return JSON.parse(text);
    } catch {
      return fallback;
    }
  };
  const { itemsJson, historyJson, ...rest } = order;
  return { ...rest, items: parse(itemsJson, []), history: parse(historyJson, []) };
}

function newOrderCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `VCH-${ymd}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

// Serial of a Craft Passport certificate, e.g. VC-CE26-7K2M9Q (no 0/O/1/I to avoid misreading).
const SERIAL_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function newSerial(category, date = new Date()) {
  const bytes = crypto.randomBytes(6);
  const tail = [...bytes].map((b) => SERIAL_ALPHABET[b % SERIAL_ALPHABET.length]).join('');
  return `VC-${CATEGORY_CODES[category] || 'XX'}${String(date.getFullYear()).slice(2)}-${tail}`;
}

export function certificatesFor(orderCode, products, verifiedItems, issuedAt = new Date()) {
  const certs = [];
  for (const it of verifiedItems) {
    const product = products.get(it.id);
    for (let unit = 1; unit <= it.qty; unit += 1) {
      certs.push({
        serial: newSerial(product.category, issuedAt),
        orderCode,
        productId: product.id,
        productName: product.name,
        category: product.category,
        village: product.village,
        artisan: product.artisan,
        ocop: product.ocop,
        unitNo: unit,
        unitsInLine: it.qty,
        issuedAt,
      });
    }
  }
  return certs;
}

function readItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) throw badRequest('Your cart is empty.');
  if (rawItems.length > 30) throw badRequest('Too many different products in one order.');
  const merged = new Map();
  for (const raw of rawItems) {
    const id = typeof raw?.id === 'string' ? raw.id.trim() : '';
    if (!id) throw badRequest('Each cart item needs a product id.');
    const qty = cleanInt(raw.qty ?? 1, { field: 'Quantity', min: 1, max: 50, required: true });
    merged.set(id, (merged.get(id) || 0) + qty);
  }
  for (const [id, qty] of merged) if (qty > 50) throw badRequest(`Quantity for ${id} must be at most 50.`);
  return [...merged].map(([id, qty]) => ({ id, qty }));
}

// Prices, VAT and shipping are always computed here from database values.
// The browser only sends product ids, quantities and the chosen option ids.
export async function createOrder(body, phone) {
  const customerName = cleanText(body.customerName, { field: 'Recipient name', min: 2, max: 80, required: true });
  const address = cleanText(body.address, { field: 'Shipping address', min: 10, max: 250, required: true });
  const note = cleanText(body.note, { field: 'Order note', max: 300 });
  const taxCode = cleanText(body.taxCode, { field: 'Tax code', max: 14 });
  const companyName = cleanText(body.companyName, { field: 'Company name', min: 2, max: 150 });
  if (taxCode && !TAX_CODE_REGEX.test(taxCode)) throw badRequest('Tax code must have 10 digits (or 10 digits + "-" + 3 digits).');
  if (taxCode && !companyName) throw badRequest('Company name is required for a VAT invoice.');

  const shippingMethod = String(body.shippingMethod || 'standard');
  if (!SHIPPING_OPTIONS.some((o) => o.id === shippingMethod)) throw badRequest('Unknown shipping method.');
  const paymentMethod = String(body.paymentMethod || 'COD');
  if (!PAYMENT_METHODS.some((m) => m.id === paymentMethod)) throw badRequest('Unknown payment method.');

  const giftWrapId = String(body.giftWrap || 'none');
  const wrap = GIFT_WRAPS.find((w) => w.id === giftWrapId);
  if (!wrap) throw badRequest('Unknown gift wrap option.');
  const giftMessage = cleanText(body.giftMessage, { field: 'Gift message', max: 200 });
  const giftFrom = giftMessage ? cleanText(body.giftFrom, { field: 'Gift card signature', max: 60 }) : null;

  const items = readItems(body.items);

  return prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({ where: { id: { in: items.map((i) => i.id) } } });
    const byId = new Map(products.map((p) => [p.id, p]));

    const verifiedItems = items.map(({ id, qty }) => {
      const product = byId.get(id);
      if (!product || !product.active) throw notFound(`Product ${id} is no longer available.`);
      if (product.stock < qty) {
        throw conflict(product.stock === 0 ? `"${product.name}" is sold out.` : `Only ${product.stock} of "${product.name}" left in stock.`);
      }
      return { id, name: product.name, price: product.price, qty, category: product.category, image: product.image };
    });

    // Reserve stock atomically: the update only succeeds if enough stock remains.
    for (const { id, qty, name } of verifiedItems) {
      const result = await tx.product.updateMany({ where: { id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
      if (result.count === 0) throw conflict(`"${name}" just went out of stock. Please update your cart.`);
    }

    const subtotal = verifiedItems.reduce((s, it) => s + it.price * it.qty, 0);
    const units = verifiedItems.reduce((s, it) => s + it.qty, 0);
    const tier = b2bTierFor(units, Boolean(taxCode));
    const discountRate = tier ? tier.rate : 0;
    const discountAmount = Math.round(subtotal * discountRate);
    const giftWrapFee = wrap.fee;
    const taxable = subtotal - discountAmount + giftWrapFee;
    const vatAmount = Math.round(taxable * VAT_RATE);
    const shippingFee = shippingFeeFor(shippingMethod, subtotal - discountAmount);
    const totalAmount = taxable + vatAmount + shippingFee;
    const now = new Date().toISOString();

    let orderCode = newOrderCode();
    while (await tx.order.findUnique({ where: { orderCode } })) orderCode = newOrderCode();

    const order = await tx.order.create({
      data: {
        orderCode,
        customerName,
        phone,
        address,
        note,
        companyName: taxCode ? companyName : null,
        taxCode,
        subtotal,
        vatAmount,
        shippingMethod,
        shippingFee,
        totalAmount,
        paymentMethod,
        paymentStatus: 'UNPAID',
        status: 'PENDING',
        trackingNote: DEFAULT_STATUS_NOTES.PENDING,
        historyJson: JSON.stringify([{ status: 'PENDING', note: DEFAULT_STATUS_NOTES.PENDING, at: now }]),
        invoiceIssued: Boolean(taxCode),
        discountRate,
        discountAmount,
        giftWrap: wrap.id,
        giftWrapFee,
        giftMessage,
        giftFrom,
        itemsJson: JSON.stringify(verifiedItems),
      },
    });
    const certificates = certificatesFor(orderCode, byId, verifiedItems);
    await tx.certificate.createMany({ data: certificates });
    return { ...serializeOrder(order), certificates };
  });
}

async function restock(tx, order) {
  const items = serializeOrder(order).items;
  for (const it of items) {
    await tx.product.updateMany({ where: { id: it.id }, data: { stock: { increment: it.qty } } });
  }
}

function appendHistory(order, status, note) {
  const history = serializeOrder(order).history;
  history.push({ status, note, at: new Date().toISOString() });
  return JSON.stringify(history);
}

export async function changeStatus(orderCode, nextStatus, note, { by }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { orderCode } });
    if (!order) throw notFound(`Order ${orderCode} not found.`);
    if (order.status === nextStatus) throw badRequest(`Order is already ${nextStatus}.`);
    if (['DELIVERED', 'CANCELLED'].includes(order.status)) throw badRequest(`A ${order.status.toLowerCase()} order cannot be changed.`);

    if (nextStatus === 'CANCELLED') {
      const customerCancellable = ['PENDING', 'CONFIRMED'];
      if (by === 'customer' && !customerCancellable.includes(order.status)) {
        throw badRequest('This order has already been packed and can no longer be cancelled online. Please contact support.');
      }
      await restock(tx, order);
      await tx.certificate.updateMany({ where: { orderCode }, data: { status: 'VOID' } });
    } else {
      const from = ORDER_FLOW.indexOf(order.status);
      const to = ORDER_FLOW.indexOf(nextStatus);
      if (to === -1) throw badRequest('Unknown order status.');
      if (to < from) throw badRequest('An order cannot move back to an earlier status.');
    }

    const finalNote = note || DEFAULT_STATUS_NOTES[nextStatus];
    let paymentStatus = order.paymentStatus;
    if (nextStatus === 'DELIVERED' && order.paymentMethod === 'COD') paymentStatus = 'PAID';
    if (nextStatus === 'CANCELLED' && order.paymentStatus === 'PAID') paymentStatus = 'REFUNDED';

    const updated = await tx.order.update({
      where: { orderCode },
      data: {
        status: nextStatus,
        trackingNote: finalNote,
        paymentStatus,
        historyJson: appendHistory(order, nextStatus, by === 'customer' ? 'Cancelled by customer.' : finalNote),
      },
    });
    return serializeOrder(updated);
  });
}

export async function changePayment(orderCode, paymentStatus) {
  const order = await prisma.order.findUnique({ where: { orderCode } });
  if (!order) throw notFound(`Order ${orderCode} not found.`);
  const updated = await prisma.order.update({ where: { orderCode }, data: { paymentStatus } });
  return serializeOrder(updated);
}

export function deliveredAt(order) {
  const entry = serializeOrder(order).history.find((h) => h.status === 'DELIVERED');
  return entry ? new Date(entry.at) : null;
}

// Breakage insurance: the customer reports damage within the claim window after delivery.
export async function requestClaim(order, rawNote) {
  const claimNote = cleanText(rawNote, { field: 'Description of the damage', min: 10, max: 500, required: true });
  if (order.status !== 'DELIVERED') throw badRequest('A breakage claim can be made once the order has been delivered.');
  if (order.claimStatus) throw badRequest('A claim has already been made for this order.');
  const delivered = deliveredAt(order);
  if (delivered && Date.now() - delivered.getTime() > CLAIM_WINDOW_DAYS * 86400000) {
    throw badRequest(`Claims are accepted within ${CLAIM_WINDOW_DAYS} days of delivery.`);
  }
  const updated = await prisma.order.update({
    where: { orderCode: order.orderCode },
    data: { claimStatus: 'REQUESTED', claimNote, claimAt: new Date() },
  });
  return serializeOrder(updated);
}

export async function resolveClaim(orderCode, decision, rawNote) {
  if (!['APPROVED', 'REJECTED'].includes(decision)) throw badRequest('Decision must be APPROVED or REJECTED.');
  const order = await prisma.order.findUnique({ where: { orderCode } });
  if (!order) throw notFound(`Order ${orderCode} not found.`);
  if (order.claimStatus !== 'REQUESTED') throw badRequest('There is no open claim on this order.');
  const fallback =
    decision === 'APPROVED'
      ? 'Approved: a free replacement is being packed and shipped with insurance.'
      : 'Rejected: the photos show the item intact. Please contact support if you disagree.';
  const claimResolution = cleanText(rawNote, { field: 'Resolution note', max: 300 }) || fallback;
  const updated = await prisma.order.update({
    where: { orderCode },
    data: { claimStatus: decision, claimResolution, claimResolvedAt: new Date() },
  });
  return serializeOrder(updated);
}
