import { prisma } from '../../config/database.js';
import { conflict, notFound } from '../../utils/http.js';
import { cleanInt, cleanText } from '../../utils/validate.js';

// POST /products/:id/reviews  (customer with a verified phone number)
export const createReview = async (req, res) => {
  const productId = req.params.id;
  const phone = req.customer.phone;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.active) throw notFound('Product not found.');

  const name = cleanText(req.body?.name, { field: 'Your name', min: 2, max: 60, required: true });
  const rating = cleanInt(req.body?.rating, { field: 'Rating', min: 1, max: 5, required: true });
  const comment = cleanText(req.body?.comment, { field: 'Comment', min: 5, max: 500, required: true });

  const existing = await prisma.review.findFirst({ where: { productId, phone } });
  if (existing) throw conflict('You have already reviewed this product.');

  // "Verified purchase" if this phone has a delivered order containing the product.
  const delivered = await prisma.order.findMany({ where: { phone, status: 'DELIVERED' }, select: { itemsJson: true } });
  const verified = delivered.some((o) => {
    try {
      return JSON.parse(o.itemsJson).some((it) => it.id === productId);
    } catch {
      return false;
    }
  });

  const review = await prisma.review.create({ data: { productId, phone, name, rating, comment, verified } });
  res.status(201).json({ data: { id: review.id, name, rating, comment, verified, createdAt: review.createdAt } });
};
