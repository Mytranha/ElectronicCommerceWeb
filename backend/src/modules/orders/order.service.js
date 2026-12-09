import crypto from 'node:crypto';
import { prisma } from '../../config/database.js';
import {
  VAT_RATE,
  SHIPPING_OPTIONS,
  PAYMENT_METHODS,
  ORDER_FLOW,
  DEFAULT_STATUS_NOTES,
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
    const vatAmount = Math.round(subtotal * VAT_RATE);
    const shippingFee = shippingFeeFor(shippingMethod, subtotal);
    const totalAmount = subtotal + vatAmount + shippingFee;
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
        itemsJson: JSON.stringify(verifiedItems),
      },
    });
    return serializeOrder(order);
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
