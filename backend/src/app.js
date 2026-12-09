import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import { VAT_RATE, SHIPPING_OPTIONS, PAYMENT_METHODS, BANK_ACCOUNT, CATEGORIES, B2B_TIERS, GIFT_WRAPS, CLAIM_WINDOW_DAYS } from './config/business.js';
import authRoutes from './modules/auth/auth.routes.js';
import productRoutes from './modules/products/product.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import statsRoutes from './modules/admin/stats.routes.js';
import certificateRoutes from './modules/certificates/certificate.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';

const app = express();

app.set('trust proxy', 1); // correct client IPs behind Render's proxy (used by the rate limiter)
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin tools (curl, health checks) and the configured frontends only.
      if (!origin || config.clientUrls.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({
    project: 'V-CraftHub E-Commerce API (CO3027)',
    status: 'Running',
    endpoints: {
      health: '/api/v1/health',
      config: '/api/v1/config',
      products: '/api/v1/products',
      orders: '/api/v1/orders (requires sign-in)',
    },
  });
});

app.get('/api/v1/health', (req, res) => res.json({ data: { status: 'ok' } }));

// Public business configuration: the single source of truth for fees, VAT and payment options.
app.get('/api/v1/config', (req, res) => {
  res.json({
    data: {
      vatRate: VAT_RATE,
      shippingOptions: SHIPPING_OPTIONS,
      paymentMethods: PAYMENT_METHODS,
      bankAccount: BANK_ACCOUNT,
      categories: CATEGORIES,
      b2bTiers: B2B_TIERS,
      giftWraps: GIFT_WRAPS,
      claimWindowDays: CLAIM_WINDOW_DAYS,
    },
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/admin', statsRoutes);
app.use('/api/v1/certificates', certificateRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
