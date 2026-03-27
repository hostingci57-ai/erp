// ============================================================================
// Nebim V3 ERP - Express Application Setup
// ============================================================================

import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { env } from './config/env';
import { redis } from './config/redis';
import { globalErrorHandler, notFoundHandler } from './middleware/error.middleware';
import { RATE_LIMIT } from './shared/constants';

// Module routes
import { authRoutes } from './modules/auth/auth.routes';
import { itemRoutes } from './modules/items/items.routes';
import { currentAccountRoutes } from './modules/current-accounts/current-accounts.routes';
import { orderRoutes } from './modules/orders/orders.routes';
import { invoiceRoutes } from './modules/invoices/invoices.routes';
import { bankRoutes } from './modules/banks/banks.routes';
import { cashRoutes } from './modules/cash/cash.routes';
import { chequeRoutes } from './modules/cheques/cheques.routes';
import { glRoutes } from './modules/gl/gl.routes';
import { shipmentRoutes } from './modules/shipments/shipments.routes';
import { pickingRoutes } from './modules/pickings/pickings.routes';
import { priceListRoutes } from './modules/price-lists/price-lists.routes';
import { hrRoutes } from './modules/hr/hr.routes';
import { payrollRoutes } from './modules/payroll/payroll.routes';
import { roleRoutes } from './modules/roles/roles.routes';
import { reportRoutes } from './modules/reports/reports.routes';
import { colorRoutes } from './modules/colors/colors.routes';
import { dimensionRoutes } from './modules/dimensions/dimensions.routes';
import { brandRoutes } from './modules/brands/brands.routes';
import { unitRoutes } from './modules/units/units.routes';
import { proposalRoutes } from './modules/proposals/proposals.routes';
import { exchangeRateRoutes } from './modules/exchange-rates/exchange-rates.routes';
import { discountOfferRoutes } from './modules/discount-offers/discount-offers.routes';
import { fixedAssetRoutes } from './modules/fixed-assets/fixed-assets.routes';
import { requisitionRoutes } from './modules/requisitions/requisitions.routes';
import { bomRoutes } from './modules/bom/bom.routes';

// ---------------------------------------------------------------------------
// Create Express app
// ---------------------------------------------------------------------------

export function createApp(): Application {
  const app = express();

  // =========================================================================
  // Security headers
  // =========================================================================
  app.use(
    helmet({
      contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  // =========================================================================
  // CORS
  // =========================================================================
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Company-Id',
        'X-Request-Id',
      ],
      exposedHeaders: ['X-Total-Count', 'X-Request-Id'],
      maxAge: 86400, // 24 hours
    }),
  );

  // =========================================================================
  // Body parsers
  // =========================================================================
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // =========================================================================
  // Request logging
  // =========================================================================
  if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // =========================================================================
  // Rate limiting (Redis-based)
  // =========================================================================
  const limiter = rateLimit({
    windowMs: RATE_LIMIT.WINDOW_MS,
    max: RATE_LIMIT.MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      data: null,
      message: 'Too many requests, please try again later',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    store: new RedisStore({
      // @ts-expect-error ioredis type compatibility
      sendCommand: (...args: string[]) => redis.call(...args),
    }),
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise IP
      const authReq = req as { user?: { userId: number } };
      return authReq.user?.userId
        ? `uid:${authReq.user.userId}`
        : req.ip || 'unknown';
    },
  });
  app.use('/api/', limiter);

  // =========================================================================
  // Health check (before auth)
  // =========================================================================
  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env.NODE_ENV,
      },
      message: 'Server is healthy',
    });
  });

  // =========================================================================
  // API Routes
  // =========================================================================
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/items', itemRoutes);
  app.use('/api/v1/current-accounts', currentAccountRoutes);
  app.use('/api/v1/orders', orderRoutes);
  app.use('/api/v1/invoices', invoiceRoutes);
  app.use('/api/v1/banks', bankRoutes);
  app.use('/api/v1/cash', cashRoutes);
  app.use('/api/v1/cheques', chequeRoutes);
  app.use('/api/v1/gl', glRoutes);
  app.use('/api/v1/shipments', shipmentRoutes);
  app.use('/api/v1/pickings', pickingRoutes);
  app.use('/api/v1/price-lists', priceListRoutes);
  app.use('/api/v1/hr', hrRoutes);
  app.use('/api/v1/payroll', payrollRoutes);
  app.use('/api/v1/roles', roleRoutes);
  app.use('/api/v1/reports', reportRoutes);
  app.use('/api/v1/colors', colorRoutes);
  app.use('/api/v1/dimensions', dimensionRoutes);
  app.use('/api/v1/brands', brandRoutes);
  app.use('/api/v1/units', unitRoutes);
  app.use('/api/v1/proposals', proposalRoutes);
  app.use('/api/v1/exchange-rates', exchangeRateRoutes);
  app.use('/api/v1/discount-offers', discountOfferRoutes);
  app.use('/api/v1/fixed-assets', fixedAssetRoutes);
  app.use('/api/v1/requisitions', requisitionRoutes);
  app.use('/api/v1/bom', bomRoutes);

  // =========================================================================
  // 404 handler (unmatched routes)
  // =========================================================================
  app.use(notFoundHandler);

  // =========================================================================
  // Global error handler (must be last)
  // =========================================================================
  app.use(globalErrorHandler);

  return app;
}
