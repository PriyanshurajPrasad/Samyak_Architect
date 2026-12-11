import env from './env.js';
import ApiError from '../utils/ApiError.js';

/**
 * Strict CORS options configured from ALLOWED_ORIGINS / CLIENT_URL.
 */
export const getCorsOptions = () => {
  const rawOrigins = process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || env.clientUrl;
  const whitelist = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin: (origin, callback) => {
      // Allow non-browser / server-to-server requests with no Origin header (e.g., curl, health checks, supertest)
      if (!origin) {
        return callback(null, true);
      }

      if (whitelist.includes(origin)) {
        return callback(null, true);
      }

      return callback(new ApiError(403, `CORS policy blocked request from origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count'],
    maxAge: 86400,
  };
};

export default getCorsOptions;
