import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import logSecurityEvent from '../services/securityAudit.service.js';
import env from '../config/env.js';

const extractAccessToken = (req, cookieKey = 'accessToken') => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.[cookieKey]) {
    return req.cookies[cookieKey];
  }
  return null;
};

/**
 * Require a valid JWT access token and an active Admin account.
 * Explicitly returns 403 when a public User token attempts admin routes.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractAccessToken(req, 'accessToken');
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || env.jwtAccessSecret;
  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Access token expired. Please refresh your session.');
    }
    throw new ApiError(401, 'Invalid authentication token.');
  }

  if (decoded.type !== 'access' || !decoded.sub) {
    throw new ApiError(401, 'Invalid token payload.');
  }

  if (decoded.actorType === 'user') {
    await logSecurityEvent({
      req,
      actorType: 'user',
      actorId: decoded.sub,
      action: 'unauthorized_admin_access_attempt',
      resourceType: 'admin_api',
      resourceId: req.originalUrl,
      outcome: 'denied',
      statusCode: 403,
    });
    throw new ApiError(403, 'Administrator privileges required.');
  }

  const admin = await Admin.findById(decoded.sub).select('-passwordHash -refreshTokens');
  if (!admin) {
    const isRegularUser = await User.exists({ _id: decoded.sub });
    if (isRegularUser) {
      await logSecurityEvent({
        req,
        actorType: 'user',
        actorId: decoded.sub,
        action: 'unauthorized_admin_access_attempt',
        resourceType: 'admin_api',
        resourceId: req.originalUrl,
        outcome: 'denied',
        statusCode: 403,
      });
      throw new ApiError(403, 'Administrator privileges required.');
    }
    throw new ApiError(401, 'Administrator account no longer exists.');
  }

  if (!admin.isActive || admin.status !== 'active') {
    throw new ApiError(403, 'Administrator account is inactive or suspended.');
  }

  req.admin = admin;
  next();
});

/**
 * Optionally attach req.admin if a valid admin access token is provided.
 * Does not fail for anonymous public visitors or regular users.
 */
export const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractAccessToken(req, 'accessToken');
    if (!token) {
      return next();
    }

    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || env.jwtAccessSecret;
    const decoded = jwt.verify(token, secret);
    if (decoded?.type === 'access' && decoded?.sub && decoded.actorType !== 'user') {
      const admin = await Admin.findById(decoded.sub).select('-passwordHash -refreshTokens');
      if (admin && admin.isActive && admin.status === 'active') {
        req.admin = admin;
      }
    }
  } catch {
    // Public routes treat expired/invalid optional tokens as anonymous
  }
  return next();
};

/**
 * Require a valid public User JWT access token and an active User account.
 */
export const authenticateUser = asyncHandler(async (req, _res, next) => {
  const token = extractAccessToken(req, 'userAccessToken');
  if (!token) {
    throw new ApiError(401, 'Please sign in to access your account.');
  }

  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || env.jwtAccessSecret;
  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
    throw new ApiError(401, 'Invalid authentication token.');
  }

  if (decoded.type !== 'access' || !decoded.sub || decoded.actorType !== 'user') {
    throw new ApiError(401, 'Invalid user authentication token.');
  }

  const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokens');
  if (!user) {
    throw new ApiError(401, 'User account no longer exists.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'User account is currently inactive.');
  }

  req.user = user;
  next();
});

/**
 * Optionally attach req.user for public forms (bookings, enquiries, testimonials).
 */
export const optionalUserAuth = async (req, _res, next) => {
  try {
    const token = extractAccessToken(req, 'userAccessToken');
    if (!token) {
      return next();
    }

    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || env.jwtAccessSecret;
    const decoded = jwt.verify(token, secret);
    if (decoded?.type === 'access' && decoded?.sub && decoded.actorType === 'user') {
      const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokens');
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch {
    // Public forms still work anonymously if user token is absent/expired
  }
  return next();
};
