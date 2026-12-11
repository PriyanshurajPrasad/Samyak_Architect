import rateLimit from 'express-rate-limit';

const buildLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.DISABLE_RATE_LIMIT === 'true',
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
        errors: [],
      });
    },
  });

/**
 * General API rate limiter.
 */
export const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests from this IP. Please try again later.',
});

/**
 * Strict limiter for admin login attempts.
 */
export const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.',
});

/**
 * Anti-spam limiter for public booking & enquiry submissions.
 */
export const publicSubmitLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many submissions from this IP. Please try again shortly.',
});
