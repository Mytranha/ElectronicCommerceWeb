// End-to-end API tests for the business-critical flows.
// Run with: npm test   (uses the database configured in DATABASE_URL; run `npm run db:reset` first)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/database.js';

let server;
let base;
let customerToken;
let adminToken;
const phone = '0987000111';

async function call(method, path, { body, token } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
}

before(async () => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  // Give back the stock reserved by test orders, then remove them.
  const leftovers = await prisma.order.findMany({ where: { phone, status: { not: 'CANCELLED' } } });
  for (const o of leftovers) {
    for (const it of JSON.parse(o.itemsJson)) {
      await prisma.product.update({ where: { id: it.id }, data: { stock: { increment: it.qty } } });
    }
  }
  const codes = (await prisma.order.findMany({ where: { phone }, select: { orderCode: true } })).map((o) => o.orderCode);
  await prisma.certificate.deleteMany({ where: { orderCode: { in: codes } } });
  await prisma.order.deleteMany({ where: { phone } });
  server.close();
  await prisma.$disconnect();
});

test('admin endpoints reject requests without a token', async () => {
  const create = await call('POST', '/products', { body: { name: 'Hack' } });
  assert.equal(create.status, 401);
  const orders = await call('GET', '/orders');
  assert.equal(orders.status, 401);
});

test('admin login rejects a wrong password and accepts the right one', async () => {
  const bad = await call('POST', '/auth/admin/login', { body: { username: 'admin', password: 'wrong' } });
  assert.equal(bad.status, 401);
  const good = await call('POST', '/auth/admin/login', { body: { username: 'admin', password: process.env.ADMIN_PASSWORD || '123456' } });
  assert.equal(good.status, 200);
  adminToken = good.json.data.token;
});

test('OTP: wrong code is rejected, correct code returns a customer token', async () => {
  const req = await call('POST', '/auth/otp/request', { body: { phone } });
  assert.equal(req.status, 200);
  const code = req.json.data.demoCode;
  assert.match(code, /^\d{6}$/);
  const wrong = await call('POST', '/auth/otp/verify', { body: { phone, code: code === '000000' ? '111111' : '000000' } });
  assert.equal(wrong.status, 400);
  const ok = await call('POST', '/auth/otp/verify', { body: { phone, code } });
  assert.equal(ok.status, 200);
  customerToken = ok.json.data.token;
});

test('order total is computed on the server and ignores client prices and fees', async () => {
  const product = await prisma.product.findFirst({ where: { active: true, stock: { gte: 2 }, price: { lt: 2000000 } } });
  const before = product.stock;
  const res = await call('POST', '/orders', {
    token: customerToken,
    body: {
      customerName: 'Test Buyer',
      address: '1 Test Street, District 1, HCMC',
      items: [{ id: product.id, qty: 2, price: 1 }],
      shippingMethod: 'standard',
      shippingFeeOption: 0,
      totalAmount: 1,
      paymentMethod: 'COD',
    },
  });
  assert.equal(res.status, 201);
  const order = res.json.data;
  const subtotal = product.price * 2;
  assert.equal(order.subtotal, subtotal);
  assert.equal(order.vatAmount, Math.round(subtotal * 0.08));
  assert.equal(order.shippingFee, 45000);
  assert.equal(order.totalAmount, subtotal + Math.round(subtotal * 0.08) + 45000);
  const after = await prisma.product.findUnique({ where: { id: product.id } });
  assert.equal(after.stock, before - 2, 'stock is reserved');

  // Customer can cancel a pending order and the stock comes back
  const cancel = await call('POST', `/orders/${order.orderCode}/cancel`, { token: customerToken });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.json.data.status, 'CANCELLED');
  const restored = await prisma.product.findUnique({ where: { id: product.id } });
  assert.equal(restored.stock, before);
});

test('VIP B2B shipping is free only from 5,000,000 VND', async () => {
  const cheap = await prisma.product.findFirst({ where: { active: true, stock: { gte: 1 }, price: { lt: 1000000 } } });
  const res = await call('POST', '/orders', {
    token: customerToken,
    body: { customerName: 'Test Buyer', address: '1 Test Street, District 1, HCMC', items: [{ id: cheap.id, qty: 1 }], shippingMethod: 'vip_b2b' },
  });
  assert.equal(res.status, 201);
  assert.equal(res.json.data.shippingFee, 120000);
});

test('ordering more than the available stock is refused', async () => {
  const product = await prisma.product.findFirst({ where: { active: true } });
  const res = await call('POST', '/orders', {
    token: customerToken,
    body: { customerName: 'Test Buyer', address: '1 Test Street, District 1, HCMC', items: [{ id: product.id, qty: product.stock + 1 }] },
  });
  assert.ok([400, 409].includes(res.status));
});

test('a customer only sees their own orders', async () => {
  const mine = await call('GET', '/orders/mine', { token: customerToken });
  assert.equal(mine.status, 200);
  assert.ok(mine.json.data.every((o) => o.phone === phone));
  const other = await prisma.order.findFirst({ where: { phone: { not: phone } } });
  const peek = await call('GET', `/orders/${other.orderCode}`, { token: customerToken });
  assert.equal(peek.status, 404);
});

test('order status can only move forward', async () => {
  const order = (await call('GET', '/orders/mine', { token: customerToken })).json.data.find((o) => o.status === 'PENDING');
  const packed = await call('PATCH', `/orders/${order.orderCode}/status`, { token: adminToken, body: { status: 'PACKED' } });
  assert.equal(packed.status, 200);
  const back = await call('PATCH', `/orders/${order.orderCode}/status`, { token: adminToken, body: { status: 'CONFIRMED' } });
  assert.equal(back.status, 400);
  const custCancel = await call('POST', `/orders/${order.orderCode}/cancel`, { token: customerToken });
  assert.equal(custCancel.status, 400, 'customer cannot cancel after packing');
});

test('B2B volume tier discount and gift wrap are priced on the server', async () => {
  const product = await prisma.product.findFirst({ where: { active: true, stock: { gte: 10 }, price: { lt: 500000 } } });
  const res = await call('POST', '/orders', {
    token: customerToken,
    body: {
      customerName: 'Test Buyer',
      address: '1 Test Street, District 1, HCMC',
      items: [{ id: product.id, qty: 10 }],
      companyName: 'Test Co',
      taxCode: '0312345678',
      giftWrap: 'tet',
      giftMessage: 'Happy new year',
      discountRate: 0.9,
    },
  });
  assert.equal(res.status, 201);
  const o = res.json.data;
  const subtotal = product.price * 10;
  assert.equal(o.discountRate, 0.05, 'client cannot choose its own discount');
  assert.equal(o.discountAmount, Math.round(subtotal * 0.05));
  assert.equal(o.giftWrapFee, 60000);
  const taxable = subtotal - o.discountAmount + 60000;
  assert.equal(o.vatAmount, Math.round(taxable * 0.08));
  assert.equal(o.totalAmount, taxable + o.vatAmount + o.shippingFee);
  assert.equal(o.certificates.length, 10, 'one certificate per unit');
  await call('POST', `/orders/${o.orderCode}/cancel`, { token: customerToken });
});

test('Craft Passport serial can be verified publicly and is voided on cancel', async () => {
  const product = await prisma.product.findFirst({ where: { active: true, stock: { gte: 1 } } });
  const res = await call('POST', '/orders', {
    token: customerToken,
    body: { customerName: 'Nguyen Van Test', address: '1 Test Street, District 1, HCMC', items: [{ id: product.id, qty: 1 }] },
  });
  const serial = res.json.data.certificates[0].serial;
  const check = await call('GET', `/certificates/${serial}`);
  assert.equal(check.status, 200);
  assert.equal(check.json.data.status, 'VALID');
  assert.equal(check.json.data.product.id, product.id);
  assert.equal(check.json.data.ownerHint, 'N. V. Test');
  assert.equal(JSON.stringify(check.json.data).includes(phone), false, 'phone is never exposed');
  await call('POST', `/orders/${res.json.data.orderCode}/cancel`, { token: customerToken });
  const voided = await call('GET', `/certificates/${serial}`);
  assert.equal(voided.json.data.status, 'VOID');
  const fake = await call('GET', '/certificates/VC-CE26-ZZZZZZ');
  assert.equal(fake.status, 404);
});

test('breakage claim only after delivery, then resolved by admin', async () => {
  const product = await prisma.product.findFirst({ where: { active: true, stock: { gte: 1 } } });
  const { orderCode } = (await call('POST', '/orders', {
    token: customerToken,
    body: { customerName: 'Test Buyer', address: '1 Test Street, District 1, HCMC', items: [{ id: product.id, qty: 1 }] },
  })).json.data;
  const early = await call('POST', `/orders/${orderCode}/claim`, { token: customerToken, body: { note: 'The vase arrived broken in two.' } });
  assert.equal(early.status, 400);
  const done = await call('PATCH', `/orders/${orderCode}/status`, { token: adminToken, body: { status: 'DELIVERED' } });
  assert.equal(done.status, 200);
  const claim = await call('POST', `/orders/${orderCode}/claim`, { token: customerToken, body: { note: 'The vase arrived broken in two.' } });
  assert.equal(claim.status, 200);
  assert.equal(claim.json.data.claimStatus, 'REQUESTED');
  const again = await call('POST', `/orders/${orderCode}/claim`, { token: customerToken, body: { note: 'Second claim on same order.' } });
  assert.equal(again.status, 400);
  const resolved = await call('PATCH', `/orders/${orderCode}/claim`, { token: adminToken, body: { decision: 'APPROVED' } });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.json.data.claimStatus, 'APPROVED');
});
