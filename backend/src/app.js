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

// API lấy danh sách đơn hàng từ Database
app.get('/api/v1/orders', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ data: orders });
  } catch (err) {
    next(err);
  }
});

// API tạo đơn hàng mới khi khách Thanh toán
app.post('/api/v1/orders', async (req, res, next) => {
  try {
    const { customerName, companyName, taxCode, totalAmount, vatAmount, items, shippingMethod } = req.body;
    const orderCode = `VCH-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = await prisma.order.create({
      data: {
        orderCode,
        customerName: customerName || 'Khách hàng cá nhân',
        companyName: companyName || null,
        taxCode: taxCode || null,
        totalAmount: Number(totalAmount),
        vatAmount: Number(vatAmount || 0),
        status: shippingMethod
          ? `Đang xử lý (${shippingMethod})`
          : 'Đang vận chuyển (Bảo hiểm rơi vỡ 100%)',
        invoiceIssued: Boolean(taxCode),
        itemsJson: JSON.stringify(items || [])
      }
    });
    res.status(201).json({ data: newOrder });
  } catch (err) {
    next(err);
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;