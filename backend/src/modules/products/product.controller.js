import { prisma } from '../../config/database.js';
import { CATEGORIES } from '../../config/business.js';
import { badRequest, conflict, notFound } from '../../utils/http.js';
import { cleanInt, cleanText, cleanUrl } from '../../utils/validate.js';

const CATEGORY_TAG = {
  'Traditional Ceramics': 'Ceramics',
  'Silk & Lacquer': 'Silk',
  'Tea & Incense': 'Tea',
  'Gift Bundles': 'Bundle',
};

async function ratingSummaries(productIds) {
  if (productIds.length === 0) return new Map();
  const rows = await prisma.review.groupBy({
    by: ['productId'],
    where: { productId: { in: productIds } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  return new Map(rows.map((r) => [r.productId, { rating: Math.round((r._avg.rating || 0) * 10) / 10, reviewCount: r._count._all }]));
}

async function withRatings(products) {
  const summaries = await ratingSummaries(products.map((p) => p.id));
  return products.map((p) => ({ ...p, ...(summaries.get(p.id) || { rating: 0, reviewCount: 0 }) }));
}

const maskName = (name) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts.slice(1).map((p) => `${p[0]}.`).join(' ')}`;
};

// GET /products  (public: active products only)
export const getAllProducts = async (req, res) => {
  const { category, search } = req.query;
  const where = { active: true };
  if (category && category !== 'all') where.category = String(category);
  if (search) {
    const q = String(search);
    where.OR = [{ name: { contains: q } }, { village: { contains: q } }, { artisan: { contains: q } }, { category: { contains: q } }];
  }
  const products = await prisma.product.findMany({ where, orderBy: [{ featured: 'asc' }, { createdAt: 'desc' }] });
  res.json({ data: await withRatings(products) });
};

// GET /products/admin/all  (admin: includes archived products)
export const getAllProductsAdmin = async (req, res) => {
  const products = await prisma.product.findMany({ orderBy: [{ active: 'desc' }, { featured: 'asc' }, { createdAt: 'desc' }] });
  res.json({ data: await withRatings(products) });
};

// GET /products/:id
export const getProductById = async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: { reviews: { orderBy: { createdAt: 'desc' } } },
  });
  if (!product || !product.active) throw notFound('Product not found.');

  const reviews = product.reviews.map((r) => ({
    id: r.id,
    name: maskName(r.name),
    rating: r.rating,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.createdAt,
  }));
  const reviewCount = reviews.length;
  const rating = reviewCount ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviewCount) * 10) / 10 : 0;

  const related = await prisma.product.findMany({
    where: { active: true, category: product.category, id: { not: product.id } },
    orderBy: { featured: 'asc' },
    take: 4,
  });

  const { reviews: _omit, ...rest } = product;
  res.json({ data: { ...rest, rating, reviewCount, reviews, related: await withRatings(related) } });
};

function readProductBody(body, { partial }) {
  const required = !partial;
  const data = {};
  const name = cleanText(body.name, { field: 'Product name', min: 3, max: 120, required });
  if (name !== null) data.name = name;

  if (body.category !== undefined || required) {
    if (!CATEGORIES.includes(body.category)) throw badRequest(`Category must be one of: ${CATEGORIES.join(', ')}.`);
    data.category = body.category;
  }
  const tag = cleanText(body.tag, { field: 'Tag', max: 30 });
  if (tag !== null) data.tag = tag;
  else if (data.category && required) data.tag = CATEGORY_TAG[data.category];

  const village = cleanText(body.village, { field: 'Craft village', min: 2, max: 120, required });
  if (village !== null) data.village = village;
  const artisan = cleanText(body.artisan, { field: 'Artisan', min: 2, max: 120, required });
  if (artisan !== null) data.artisan = artisan;
  const image = cleanUrl(body.image, { field: 'Image link', required });
  if (image !== null) data.image = image;
  const desc = cleanText(body.desc, { field: 'Description', max: 1000 });
  if (desc !== null) data.desc = desc;

  const ocop = cleanInt(body.ocop, { field: 'OCOP rating', min: 3, max: 5 });
  if (ocop !== undefined) data.ocop = ocop;
  const price = cleanInt(body.price, { field: 'Price', min: 10000, max: 500000000, required });
  if (price !== undefined) data.price = price;
  const stock = cleanInt(body.stock, { field: 'Stock', min: 0, max: 100000 });
  if (stock !== undefined) data.stock = stock;
  const featured = cleanInt(body.featured, { field: 'Display order', min: 1, max: 999 });
  if (featured !== undefined) data.featured = featured;
  return data;
}

// POST /products  (admin)
export const createProduct = async (req, res) => {
  const data = readProductBody(req.body || {}, { partial: false });
  let id = cleanText(req.body?.id, { field: 'Product code', max: 20 });
  if (id) {
    id = id.toUpperCase();
    if (!/^[A-Z0-9-]+$/.test(id)) throw badRequest('Product code may only contain letters, numbers and dashes.');
    if (await prisma.product.findUnique({ where: { id } })) throw conflict(`Product code ${id} already exists.`);
  } else {
    id = `SP${Date.now().toString(36).toUpperCase()}`;
  }
  const product = await prisma.product.create({ data: { id, stock: 20, featured: 99, ocop: 5, ...data } });
  res.status(201).json({ data: product });
};

// PUT /products/:id  (admin)
export const updateProduct = async (req, res) => {
  const data = readProductBody(req.body || {}, { partial: true });
  if (data.category && !req.body.tag) data.tag = CATEGORY_TAG[data.category];
  const product = await prisma.product.update({ where: { id: req.params.id }, data });
  res.json({ data: product });
};

// DELETE /products/:id  (admin) -> archive, so past orders still reference it
export const archiveProduct = async (req, res) => {
  const product = await prisma.product.update({ where: { id: req.params.id }, data: { active: false } });
  res.json({ data: product });
};

// POST /products/:id/restore  (admin)
export const restoreProduct = async (req, res) => {
  const product = await prisma.product.update({ where: { id: req.params.id }, data: { active: true } });
  res.json({ data: product });
};
