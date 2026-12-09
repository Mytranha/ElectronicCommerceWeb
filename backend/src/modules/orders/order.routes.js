import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import { config } from '../../config/env.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../config/business.js';
import { requireAdmin, requireCustomer } from '../../middlewares/auth.js';
import { rateLimit } from '../../middlewares/rateLimit.js';
import { asyncHandler, badRequest, notFound, unauthorized } from '../../utils/http.js';
import { cleanText } from '../../utils/validate.js';
import { createOrder, changeStatus, changePayment, serializeOrder, requestClaim, resolveClaim } from './order.service.js';

const router = Router();

// ---------- Customer ----------
router.post(
  '/',
  requireCustomer,
  rateLimit({ windowMs: 60 * 1000, max: 10, key: (req) => req.customer.phone, message: 'Too many orders in a short time.' }),
  asyncHandler(async (req, res) => {
    const order = await createOrder(req.body || {}, req.customer.phone);
    res.status(201).json({ data: order });
  })
);

router.get(
  '/mine',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({ where: { phone: req.customer.phone }, orderBy: { createdAt: 'desc' } });
    res.json({ data: orders.map(serializeOrder) });
  })
);

// Either the admin or the customer who owns the order can open it (e.g. for the invoice page).
router.get(
  '/:code',
  asyncHandler(async (req, res) => {
    const [, token] = (req.headers.authorization || '').split(' ');
    let viewer;
    try {
      viewer = jwt.verify(token || '', config.jwtSecret);
    } catch {
      throw unauthorized('Please verify your phone number to view this order.');
    }
    const order = await prisma.order.findUnique({ where: { orderCode: req.params.code } });
    if (!order || (viewer.role === 'customer' && order.phone !== viewer.phone)) throw notFound('Order not found.');
    if (!['customer', 'admin'].includes(viewer.role)) throw unauthorized();
    const certificates = await prisma.certificate.findMany({ where: { orderCode: order.orderCode }, orderBy: [{ productId: 'asc' }, { unitNo: 'asc' }] });
    res.json({ data: { ...serializeOrder(order), certificates } });
  })
);

router.post(
  '/:code/cancel',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({ where: { orderCode: req.params.code } });
    if (!order || order.phone !== req.customer.phone) throw notFound('Order not found.');
    res.json({ data: await changeStatus(order.orderCode, 'CANCELLED', null, { by: 'customer' }) });
  })
);

// Customer confirms they have made the VietQR bank transfer; the store then verifies it.
router.post(
  '/:code/payment/notify',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({ where: { orderCode: req.params.code } });
    if (!order || order.phone !== req.customer.phone) throw notFound('Order not found.');
    if (order.paymentMethod !== 'BANK_QR') throw badRequest('This order is paid on delivery.');
    if (order.status === 'CANCELLED') throw badRequest('This order was cancelled.');
    if (order.paymentStatus !== 'UNPAID') throw badRequest('Payment has already been reported for this order.');
    res.json({ data: await changePayment(order.orderCode, 'AWAITING_CONFIRMATION') });
  })
);

router.post(
  '/:code/claim',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({ where: { orderCode: req.params.code } });
    if (!order || order.phone !== req.customer.phone) throw notFound('Order not found.');
    res.json({ data: await requestClaim(order, req.body?.note) });
  })
);

// ---------- Admin ----------
router.get(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const where = {};
    if (req.query.status && ORDER_STATUSES.includes(req.query.status)) where.status = req.query.status;
    if (req.query.claims === 'open') where.claimStatus = 'REQUESTED';
    if (req.query.search) {
      const q = String(req.query.search);
      where.OR = [{ orderCode: { contains: q } }, { customerName: { contains: q } }, { phone: { contains: q } }];
    }
    const orders = await prisma.order.findMany({ where, orderBy: { createdAt: 'desc' } });
    res.json({ data: orders.map(serializeOrder) });
  })
);

router.patch(
  '/:code/status',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = String(req.body?.status || '');
    if (!ORDER_STATUSES.includes(status)) throw badRequest(`Status must be one of: ${ORDER_STATUSES.join(', ')}.`);
    const note = cleanText(req.body?.note, { field: 'Note', max: 300 });
    res.json({ data: await changeStatus(req.params.code, status, note, { by: 'admin' }) });
  })
);

router.patch(
  '/:code/payment',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const paymentStatus = String(req.body?.paymentStatus || '');
    if (!PAYMENT_STATUSES.includes(paymentStatus)) throw badRequest(`Payment status must be one of: ${PAYMENT_STATUSES.join(', ')}.`);
    res.json({ data: await changePayment(req.params.code, paymentStatus) });
  })
);

router.patch(
  '/:code/claim',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({ data: await resolveClaim(req.params.code, String(req.body?.decision || ''), req.body?.note) });
  })
);

export default router;
