import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import logSecurityEvent from '../services/securityAudit.service.js';
import env from '../config/env.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const parseDurationMs = (durationStr, fallbackMs) => {
  const match = String(durationStr || '').trim().match(/^(\d+)([smhd])$/i);
  if (!match) return fallbackMs;
  const amount = Number.parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return amount * multipliers[unit];
};

const signAccessToken = (admin) => {
  const secret = process.env.JWT_ACCESS_SECRET || env.jwtAccessSecret;
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || env.jwtAccessExpiresIn || '15m';
  return jwt.sign(
    { sub: admin._id.toString(), role: admin.role, type: 'access' },
    secret,
    { expiresIn }
  );
};

const signRefreshToken = (admin) => {
  const secret = process.env.JWT_REFRESH_SECRET || env.jwtRefreshSecret;
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn || '7d';
  return jwt.sign(
    { sub: admin._id.toString(), jti: crypto.randomUUID(), type: 'refresh' },
    secret,
    { expiresIn }
  );
};

const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = (process.env.NODE_ENV || env.nodeEnv) === 'production';
  const secure = process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd;
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');

  const accessMaxAge = parseDurationMs(
    process.env.JWT_ACCESS_EXPIRES_IN || env.jwtAccessExpiresIn,
    15 * 60 * 1000
  );
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge: accessMaxAge,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api',
    maxAge: refreshMaxAge,
  });
};

const clearAuthCookies = (res) => {
  const isProd = (process.env.NODE_ENV || env.nodeEnv) === 'production';
  const secure = process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd;
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');

  res.clearCookie('accessToken', { httpOnly: true, secure, sameSite, path: '/' });
  res.clearCookie('refreshToken', { httpOnly: true, secure, sameSite, path: '/api' });
};

/**
 * POST /api/v1/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const { password } = req.body;

  const admin = await Admin.findOne({ email: normalizedEmail }).select('+passwordHash +refreshTokens');
  if (!admin) {
    await logSecurityEvent({
      req,
      actorType: 'anonymous',
      actorIdentifier: normalizedEmail,
      action: 'admin_login_failed',
      resourceType: 'admin',
      outcome: 'denied',
      statusCode: 401,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!admin.isActive || admin.status !== 'active') {
    await logSecurityEvent({
      req,
      actorType: 'admin',
      actorId: admin._id,
      actorIdentifier: admin.email,
      action: 'admin_login_blocked_inactive',
      resourceType: 'admin',
      resourceId: admin._id,
      outcome: 'denied',
      statusCode: 403,
    });
    throw new ApiError(403, 'Administrator account is inactive or suspended.');
  }

  const isPasswordValid = await admin.comparePassword(password);
  if (!isPasswordValid) {
    await logSecurityEvent({
      req,
      actorType: 'admin',
      actorId: admin._id,
      actorIdentifier: admin.email,
      action: 'admin_login_failed',
      resourceType: 'admin',
      resourceId: admin._id,
      outcome: 'denied',
      statusCode: 401,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  const accessToken = signAccessToken(admin);
  const refreshToken = signRefreshToken(admin);
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  const now = new Date();
  const activeTokens = (admin.refreshTokens || []).filter((t) => t.expiresAt > now).slice(-4);
  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshMaxAge),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  admin.refreshTokens = activeTokens;
  admin.lastLoginAt = now;
  await admin.save();

  setAuthCookies(res, accessToken, refreshToken);

  await logSecurityEvent({
    req,
    actorType: 'admin',
    actorId: admin._id,
    actorIdentifier: admin.email,
    action: 'admin_login_success',
    resourceType: 'admin',
    resourceId: admin._id,
    outcome: 'success',
    statusCode: 200,
  });

  return sendResponse(res, 200, 'Login successful', {
    admin: admin.toSafeJSON(),
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/v1/auth/refresh
 */
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token is required.');
  }

  const refreshSecret = process.env.JWT_REFRESH_SECRET || env.jwtRefreshSecret;
  let decoded;
  try {
    decoded = jwt.verify(token, refreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new ApiError(401, 'Invalid refresh token payload.');
  }

  const admin = await Admin.findById(decoded.sub).select('+refreshTokens');
  if (!admin || !admin.isActive || admin.status !== 'active') {
    throw new ApiError(401, 'Administrator account is unavailable.');
  }

  const incomingHash = hashToken(token);
  const now = new Date();
  const matchingEntry = (admin.refreshTokens || []).find(
    (entry) => entry.tokenHash === incomingHash && entry.expiresAt > now
  );

  if (!matchingEntry) {
    throw new ApiError(401, 'Refresh token has been revoked or expired.');
  }

  const newAccessToken = signAccessToken(admin);
  const newRefreshToken = signRefreshToken(admin);
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  admin.refreshTokens = admin.refreshTokens
    .filter((entry) => entry.tokenHash !== incomingHash && entry.expiresAt > now)
    .slice(-4);
  admin.refreshTokens.push({
    tokenHash: hashToken(newRefreshToken),
    expiresAt: new Date(Date.now() + refreshMaxAge),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  await admin.save();

  setAuthCookies(res, newAccessToken, newRefreshToken);

  return sendResponse(res, 200, 'Session refreshed successfully', {
    admin: admin.toSafeJSON(),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
});

/**
 * POST /api/v1/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (token) {
    const tokenHash = hashToken(token);
    await Admin.updateOne(
      { 'refreshTokens.tokenHash': tokenHash },
      { $pull: { refreshTokens: { tokenHash } } }
    );
  } else if (req.admin?._id) {
    await Admin.updateOne({ _id: req.admin._id }, { $set: { refreshTokens: [] } });
  }

  clearAuthCookies(res);
  await logSecurityEvent({
    req,
    actorType: req.admin ? 'admin' : 'anonymous',
    actorId: req.admin?._id || null,
    actorIdentifier: req.admin?.email || '',
    action: 'admin_logout',
    resourceType: 'admin',
    outcome: 'success',
    statusCode: 200,
  });
  return sendResponse(res, 200, 'Logged out successfully', null);
});

/**
 * GET /api/v1/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Administrator profile fetched successfully', {
    admin: req.admin.toSafeJSON(),
  });
});
