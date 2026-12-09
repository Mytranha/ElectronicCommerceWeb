import { Router } from 'express';
import { prisma } from '../../config/database.js';
import { requireAdmin } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/http.js';
import { CATEGORIES, ORDER_STATUSES } from '../../config/business.js';
import { serializeOrder } from '../orders/order.service.js';

const router = Router();

const dayKey = (date) => new Date(date).toISOString().slice(0, 10);

// GET /admin/stats — sales analytics computed from real orders in the database.
router.get(
  '/stats',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const days = Math.min(Math.max(Number(req.query.days) || 14, 7), 90);
    const [rawOrders, products] = await Promise.all([
      prisma.order.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.product.findMany({ where: { active: true }, select: { id: true, name: true, stock: true, price: true, image: true } }),
    ]);
    const orders = rawOrders.map(serializeOrder);
    const valid = orders.filter((o) => o.status !== 'CANCELLED');

    const grossRevenue = valid.reduce((s, o) => s + o.totalAmount, 0);
    const vatCollected = valid.reduce((s, o) => s + o.vatAmount, 0);
    const shippingCollected = valid.reduce((s, o) => s + o.shippingFee, 0);
    const merchandiseRevenue = valid.reduce((s, o) => s + o.subtotal - (o.discountAmount || 0), 0);
    const discountGiven = valid.reduce((s, o) => s + (o.discountAmount || 0), 0);
    const giftWrapRevenue = valid.reduce((s, o) => s + (o.giftWrapFee || 0), 0);
    const unitsSold = valid.reduce((s, o) => s + o.items.reduce((n, it) => n + it.qty, 0), 0);

    const byStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
    for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;

    // Revenue per day for the last N days (merchandise value, excluding VAT and shipping)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daily = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const d = new Date(today.getTime() - i * 86400000);
      daily.push({ date: dayKey(d), revenue: 0, orders: 0 });
    }
    const dailyIndex = new Map(daily.map((d, i) => [d.date, i]));
    for (const o of valid) {
      const idx = dailyIndex.get(dayKey(o.createdAt));
      if (idx !== undefined) {
        daily[idx].revenue += o.subtotal - (o.discountAmount || 0);
        daily[idx].orders += 1;
      }
    }

    const categoryRevenue = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    const productSales = new Map();
    for (const o of valid) {
      for (const it of o.items) {
        if (it.category) categoryRevenue[it.category] = (categoryRevenue[it.category] || 0) + it.price * it.qty;
        const entry = productSales.get(it.id) || { id: it.id, name: it.name, units: 0, revenue: 0 };
        entry.units += it.qty;
        entry.revenue += it.price * it.qty;
        productSales.set(it.id, entry);
      }
    }

    res.json({
      data: {
        totals: {
          orders: orders.length,
          validOrders: valid.length,
          cancelledOrders: byStatus.CANCELLED,
          grossRevenue,
          vatCollected,
          shippingCollected,
          merchandiseRevenue,
          netRevenue: grossRevenue - vatCollected,
          unitsSold,
          averageOrderValue: valid.length ? Math.round(grossRevenue / valid.length) : 0,
          averageUnitPrice: unitsSold ? Math.round(merchandiseRevenue / unitsSold) : 0,
          b2bOrders: valid.filter((o) => o.taxCode).length,
          customers: new Set(valid.map((o) => o.phone)).size,
          repeatCustomers: [...valid.reduce((m, o) => m.set(o.phone, (m.get(o.phone) || 0) + 1), new Map()).values()].filter((n) => n > 1).length,
          discountGiven,
          giftWrapRevenue,
          giftOrders: valid.filter((o) => o.giftMessage || (o.giftWrap && o.giftWrap !== 'none')).length,
          openClaims: orders.filter((o) => o.claimStatus === 'REQUESTED').length,
          paymentsAwaiting: orders.filter((o) => o.paymentStatus === 'AWAITING_CONFIRMATION').length,
        },
        byStatus,
        daily,
        categories: Object.entries(categoryRevenue).map(([category, revenue]) => ({ category, revenue })),
        topProducts: [...productSales.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
        lowStock: products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock),
      },
    });
  })
);

export default router;
