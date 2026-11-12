import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import productRoutes from './modules/products/product.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';

const prisma = new PrismaClient();
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    project: 'V-CraftHub E-Commerce API (CO3027)',
    status: 'Running',
    endpoints: {
      health: '/api/v1/health',
      products: '/api/v1/products',
      orders: '/api/v1/orders'
    }
  });
});

app.get('/api/v1/health', (req, res) => res.json({ data: { status: 'ok' } }));
app.use('/api/v1/products', productRoutes);

// Fetch all orders
app.get('/api/v1/orders', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ data: orders });
  } catch (err) {
    next(err);
  }
});

// Create new order with server-side price verification
app.post('/api/v1/orders', async (req, res, next) => {
  try {
    const { customerName, phone, address, companyName, taxCode, items, shippingFeeOption, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: { message: 'Shopping cart cannot be empty' } });
    }

    let calculatedSubtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.id } });
      if (!product) {
        return res.status(404).json({ error: { message: `Product with ID ${item.id} not found` } });
      }
      const qty = Number(item.qty || 1);
      calculatedSubtotal += product.price * qty;
      verifiedItems.push({
        id: product.id,
        name: product.name,
        price: product.price,
        qty: qty
      });
    }

    const vatAmount = Math.round(calculatedSubtotal * 0.08);
    const shippingFee = Number(shippingFeeOption || 45000);
    const totalAmount = calculatedSubtotal + vatAmount + shippingFee;

    const orderCode = `VCH-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = await prisma.order.create({
      data: {
        orderCode,
        customerName: customerName || 'Valued Customer',
        phone: phone || '',
        address: address || '',
        companyName: companyName || null,
        taxCode: taxCode || null,
        totalAmount,
        vatAmount,
        status: `Processing (100% Breakage Insurance) - ${paymentMethod || 'Corporate QR Transfer'}`,
        trackingNote: 'Order received & verified by V-CraftHub system.',
        invoiceIssued: Boolean(taxCode),
        itemsJson: JSON.stringify(verifiedItems)
      }
    });

    res.status(201).json({ data: newOrder });
  } catch (err) {
    next(err);
  }
});

// Update Order Status & Tracking Note in SQLite Database
app.patch('/api/v1/orders/:orderCode/status', async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const { status, trackingNote } = req.body;

    const updated = await prisma.order.update({
      where: { orderCode },
      data: {
        status,
        ...(trackingNote !== undefined && { trackingNote })
      }
    });

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;