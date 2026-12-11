import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog.js';

const REDACTED_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'cookie',
  'secret',
  'mongodburi',
  'jwt',
]);

const sanitizeDetails = (value, depth = 0) => {
  if (depth > 3 || value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.slice(0, 10).map((item) => sanitizeDetails(item, depth + 1));
  }
  if (typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        clean[k] = '[REDACTED]';
      } else {
        clean[k] = sanitizeDetails(v, depth + 1);
      }
    }
    return clean;
  }
  if (typeof value === 'string') {
    return value.slice(0, 300);
  }
  return value;
};

/**
 * Persist an immutable security audit event to MongoDB.
 * Never logs secrets, tokens, or plaintext passwords, and never throws to break request flow.
 */
export const logSecurityEvent = async ({
  req = null,
  actorType = 'anonymous',
  actorId = null,
  actorIdentifier = '',
  action,
  resourceType = 'auth',
  resourceId = '',
  outcome = 'success',
  statusCode = 200,
  details = null,
}) => {
  try {
    if (mongoose.connection.readyState !== 1) return null;

    const ipAddress =
      req?.ip ||
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      '';
    const userAgent = String(req?.headers?.['user-agent'] || '').slice(0, 250);

    return await AuditLog.create({
      actorType,
      actorId: actorId || null,
      actorIdentifier: String(actorIdentifier || '').slice(0, 160),
      action: String(action || 'unknown_action').slice(0, 100),
      resourceType: String(resourceType || 'system').slice(0, 80),
      resourceId: resourceId ? String(resourceId).slice(0, 120) : '',
      outcome,
      statusCode,
      ipAddress: String(ipAddress).slice(0, 80),
      userAgent,
      details: details ? sanitizeDetails(details) : null,
    });
  } catch {
    // Audit telemetry must never crash primary business flows
    return null;
  }
};

export default logSecurityEvent;
