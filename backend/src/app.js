import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import getCorsOptions from './config/cors.js';
import env from './config/env.js';
import { getDatabaseStatus } from './config/db.js';
import v1Routes from './routes/index.js';
import authRoutes from './routes/auth.routes.js';
import sanitizeRequest from './middleware/sanitize.middleware.js';
import csrfProtection from './middleware/csrfProtection.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import ApiError from './utils/ApiError.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';

const requireDatabaseReady = (req, _res, next) => {
  if (req.path === '/health' || req.path === '/api/v1/health') {
    return next();
  }
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(503, 'Database service is temporarily unavailable. Please try again shortly.')
    );
  }
  return next();
};

const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers (CSP, X-Frame-Options, Referrer-Policy, HSTS in production, Permissions-Policy)
  const isProd = (process.env.NODE_ENV || env.nodeEnv) === 'production';
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
    })
  );

  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Strict CORS
  app.use(cors(getCorsOptions()));

  // Request logging (skip noisy logs in test environment)
  if ((process.env.NODE_ENV || env.nodeEnv) !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  // Body & cookie parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // MongoDB injection & XSS-conscious payload sanitization
  app.use(sanitizeRequest);

  // Defense-in-depth CSRF check for cookie-authenticated mutations
  app.use('/api', csrfProtection);

  // Global API rate limit
  app.use('/api', apiLimiter);

  // Fail fast with 503 if database connection is unavailable
  app.use('/api', requireDatabaseReady);

  // Versioned REST API & direct /api/admin auth alias
  app.use('/api/v1', v1Routes);
  app.use('/api/admin', authRoutes);

  // Root health endpoint
  app.get('/health', (_req, res) => {
    const dbStatus = getDatabaseStatus();
    const httpCode = dbStatus.isConnected ? 200 : 503;
    res.status(httpCode).json({
      success: dbStatus.isConnected,
      message: dbStatus.isConnected ? 'Server is running' : 'Database connection unavailable',
      data: {
        uptime: process.uptime(),
        database: dbStatus.status,
      },
      pagination: null,
    });
  });

  // 404 and centralized error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp;
