require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const path = require('path');

// Route imports
const authRoutes      = require('./routes/auth.routes');
const productRoutes   = require('./routes/product.routes');
const categoryRoutes  = require('./routes/category.routes');
const orderRoutes     = require('./routes/order.routes');
const rfqRoutes       = require('./routes/rfq.routes');
const paymentRoutes   = require('./routes/payment.routes');
const supplierRoutes  = require('./routes/supplier.routes');
const searchRoutes    = require('./routes/search.routes');
const tradeRoutes     = require('./routes/trade.routes');
const uploadRoutes    = require('./routes/upload.routes');
const adminRoutes     = require('./routes/admin.routes');
const messageRoutes   = require('./routes/message.routes');
const reviewRoutes    = require('./routes/review.routes');
const trackingRoutes  = require('./routes/tracking.routes');
const fxRoutes        = require('./routes/fx.routes');

// Middleware imports
const { errorHandler, notFound } = require('./middleware/error.middleware');
const { apiLimiter }             = require('./middleware/rateLimit.middleware');

const app = express();

// ── Security Headers ────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://cdn.meihuamart.com", "https://*.amazonaws.com"],
      connectSrc: ["'self'", process.env.CLIENT_URL],
    }
  }
}));

// ── CORS ────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'https://meihuamart.com',
    'https://www.meihuamart.com',
    'https://admin.meihuamart.com',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept-Language'],
}));

// ── Body Parsers ─────────────────────────────────────────────────────────────
// Note: Stripe webhooks need raw body — must be before express.json()
app.use('/api/v1/payments/webhook/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(mongoSanitize());  // Prevent NoSQL injection
app.use(hpp());            // Prevent HTTP param pollution
app.use(compression());    // Gzip compression

// ── Logging ──────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Rate Limiting ─────────────────────────────────────────────────────────────
app.use('/api/', apiLimiter);

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    platform: 'MeiHua Mart 美华',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
const API = '/api/v1';
app.use(`${API}/auth`,       authRoutes);
app.use(`${API}/products`,   productRoutes);
app.use(`${API}/categories`, categoryRoutes);
app.use(`${API}/orders`,     orderRoutes);
app.use(`${API}/rfqs`,       rfqRoutes);
app.use(`${API}/payments`,   paymentRoutes);
app.use(`${API}/suppliers`,  supplierRoutes);
app.use(`${API}/search`,     searchRoutes);
app.use(`${API}/trade`,      tradeRoutes);
app.use(`${API}/upload`,     uploadRoutes);
app.use(`${API}/admin`,      adminRoutes);
app.use(`${API}/messages`,   messageRoutes);
app.use(`${API}/reviews`,    reviewRoutes);
app.use(`${API}/tracking`,   trackingRoutes);
app.use(`${API}/fx`,         fxRoutes);

// ── Serve React in Production ─────────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

// ── 404 + Error Handler ───────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
