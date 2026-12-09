import { Router } from 'express';
import { prisma } from '../../config/database.js';
import { rateLimit } from '../../middlewares/rateLimit.js';
import { asyncHandler, badRequest, notFound } from '../../utils/http.js';
import { serializeOrder } from '../orders/order.service.js';

const router = Router();

// "Nguyen Minh Quan" -> "N. M. Quan": enough to recognise a gift, without exposing the buyer.
function maskName(name) {
  const parts = String(name || '').trim().split(/\s+/);
  if (parts.length <= 1) return `${(parts[0] || '?')[0]}.`;
  return [...parts.slice(0, -1).map((p) => `${p[0]}.`), parts[parts.length - 1]].join(' ');
}

// Public check of a Craft Passport serial (the QR code on each certificate card points here).
router.get(
  '/:serial',
  rateLimit({ windowMs: 60 * 1000, max: 30, key: (req) => req.ip, message: 'Too many checks, please wait a minute.' }),
  asyncHandler(async (req, res) => {
    const serial = String(req.params.serial || '').trim().toUpperCase();
    if (!/^VC-[A-Z]{2}\d{2}-[A-Z0-9]{6}$/.test(serial)) throw badRequest('A serial looks like VC-CE26-7K2M9Q.');
    const cert = await prisma.certificate.findUnique({ where: { serial } });
    if (!cert) throw notFound('This serial is not in the V-CraftHub registry.');
    const [order, product] = await Promise.all([
      prisma.order.findUnique({ where: { orderCode: cert.orderCode } }),
      prisma.product.findUnique({ where: { id: cert.productId }, select: { image: true, desc: true } }),
    ]);
    const history = order ? serializeOrder(order).history : [];
    res.json({
      data: {
        serial: cert.serial,
        status: cert.status,
        issuedAt: cert.issuedAt,
        unitNo: cert.unitNo,
        unitsInLine: cert.unitsInLine,
        product: {
          id: cert.productId,
          name: cert.productName,
          category: cert.category,
          village: cert.village,
          artisan: cert.artisan,
          ocop: cert.ocop,
          image: product?.image || null,
          desc: product?.desc || null,
        },
        ownerHint: order ? maskName(order.customerName) : null,
        orderStatus: order?.status || null,
        deliveredAt: history.find((h) => h.status === 'DELIVERED')?.at || null,
      },
    });
  })
);

export default router;
