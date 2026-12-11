import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const getAllowedOrigins = () => {
  const raw = process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || env.clientUrl || '';
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
};

/**
 * Defense-in-depth CSRF protection for cookie-authenticated endpoints.
 * Enforces origin/referer verification and blocks HTML simple-form content types
 * when cookies authenticate a state-changing request without a Bearer header or X-Requested-With.
 */
export const csrfProtection = (req, _res, next) => {
  if (!UNSAFE_METHODS.has(req.method)) {
    return next();
  }

  const hasAuthCookie = Boolean(
    req.cookies?.accessToken ||
      req.cookies?.refreshToken ||
      req.cookies?.userAccessToken ||
      req.cookies?.userRefreshToken
  );

  if (!hasAuthCookie) {
    return next();
  }

  const whitelist = getAllowedOrigins();
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (origin && whitelist.length > 0 && !whitelist.includes(origin)) {
    return next(new ApiError(403, 'CSRF protection: untrusted request origin.'));
  }

  if (!origin && referer && whitelist.length > 0) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!whitelist.includes(refOrigin)) {
        return next(new ApiError(403, 'CSRF protection: untrusted referer origin.'));
      }
    } catch {
      return next(new ApiError(403, 'CSRF protection: invalid referer header.'));
    }
  }

  // Block simple form-encoded / plain-text CSRF requests when relying on cookies without Bearer or X-Requested-With
  const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  const hasCustomHeader = Boolean(req.headers['x-requested-with']);
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  const isSimpleFormContentType =
    contentType.startsWith('application/x-www-form-urlencoded') ||
    contentType.startsWith('text/plain');

  if (!hasBearer && !hasCustomHeader && isSimpleFormContentType) {
    return next(new ApiError(403, 'CSRF protection: custom header or JSON content type required.'));
  }

  return next();
};

export default csrfProtection;
