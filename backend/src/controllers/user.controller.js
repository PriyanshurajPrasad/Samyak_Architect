import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Enquiry from '../models/Enquiry.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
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

const signUserAccessToken = (user) => {
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || env.jwtAccessSecret;
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || env.jwtAccessExpiresIn || '15m';
  return jwt.sign(
    { sub: user._id.toString(), role: 'user', actorType: 'user', type: 'access' },
    secret,
    { expiresIn }
  );
};

const signUserRefreshToken = (user) => {
  const secret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || env.jwtRefreshSecret;
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn || '7d';
  return jwt.sign(
    { sub: user._id.toString(), jti: crypto.randomUUID(), actorType: 'user', type: 'refresh' },
    secret,
    { expiresIn }
  );
};

const setUserAuthCookies = (res, accessToken, refreshToken) => {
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

  res.cookie('userAccessToken', accessToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge: accessMaxAge,
  });

  res.cookie('userRefreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api',
    maxAge: refreshMaxAge,
  });
};

const clearUserAuthCookies = (res) => {
  const isProd = (process.env.NODE_ENV || env.nodeEnv) === 'production';
  const secure = process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd;
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');

  res.clearCookie('userAccessToken', { httpOnly: true, secure, sameSite, path: '/' });
  res.clearCookie('userRefreshToken', { httpOnly: true, secure, sameSite, path: '/api' });
};

/**
 * POST /api/v1/users/register
 */
export const registerUser = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const { name, password, phone } = req.body;

  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const passwordHash = await User.hashPassword(password);
  const user = new User({
    name: String(name || '').trim(),
    email: normalizedEmail,
    passwordHash,
    phone: phone ? String(phone).trim() : '',
    role: 'user',
    isActive: true,
    isVerified: true,
    lastLoginAt: new Date(),
  });

  const accessToken = signUserAccessToken(user);
  const refreshToken = signUserRefreshToken(user);
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  user.refreshTokens = [
    {
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshMaxAge),
      userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
    },
  ];

  await user.save();
  setUserAuthCookies(res, accessToken, refreshToken);

  await logSecurityEvent({
    req,
    actorType: 'user',
    actorId: user._id,
    actorIdentifier: user.email,
    action: 'user_registered',
    resourceType: 'user',
    resourceId: user._id,
    outcome: 'success',
    statusCode: 201,
  });

  return sendResponse(res, 201, 'Account registered successfully', {
    user: user.toSafeJSON(),
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/v1/users/login
 */
export const loginUser = asyncHandler(async (req, res) => {
  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash +refreshTokens');
  if (!user) {
    await logSecurityEvent({
      req,
      actorType: 'anonymous',
      actorIdentifier: normalizedEmail,
      action: 'user_login_failed',
      resourceType: 'user',
      outcome: 'denied',
      statusCode: 401,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    await logSecurityEvent({
      req,
      actorType: 'user',
      actorId: user._id,
      actorIdentifier: user.email,
      action: 'user_login_blocked_inactive',
      resourceType: 'user',
      resourceId: user._id,
      outcome: 'denied',
      statusCode: 403,
    });
    throw new ApiError(403, 'Your account is currently inactive.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await logSecurityEvent({
      req,
      actorType: 'user',
      actorId: user._id,
      actorIdentifier: user.email,
      action: 'user_login_failed',
      resourceType: 'user',
      resourceId: user._id,
      outcome: 'denied',
      statusCode: 401,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  const accessToken = signUserAccessToken(user);
  const refreshToken = signUserRefreshToken(user);
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  const now = new Date();
  const activeTokens = (user.refreshTokens || []).filter((t) => t.expiresAt > now).slice(-4);
  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshMaxAge),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  user.refreshTokens = activeTokens;
  user.lastLoginAt = now;
  await user.save();

  setUserAuthCookies(res, accessToken, refreshToken);

  await logSecurityEvent({
    req,
    actorType: 'user',
    actorId: user._id,
    actorIdentifier: user.email,
    action: 'user_login_success',
    resourceType: 'user',
    resourceId: user._id,
    outcome: 'success',
    statusCode: 200,
  });

  return sendResponse(res, 200, 'Signed in successfully', {
    user: user.toSafeJSON(),
    accessToken,
    refreshToken,
  });
});

/**
 * POST /api/v1/users/refresh
 */
export const refreshUserSession = asyncHandler(async (req, res) => {
  const token = req.cookies?.userRefreshToken || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token is required.');
  }

  const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || env.jwtRefreshSecret;
  let decoded;
  try {
    decoded = jwt.verify(token, refreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  if (decoded.type !== 'refresh' || decoded.actorType !== 'user' || !decoded.sub) {
    throw new ApiError(401, 'Invalid refresh token payload.');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account is unavailable.');
  }

  const incomingHash = hashToken(token);
  const now = new Date();
  const matchingEntry = (user.refreshTokens || []).find(
    (entry) => entry.tokenHash === incomingHash && entry.expiresAt > now
  );

  if (!matchingEntry) {
    throw new ApiError(401, 'Refresh token has been revoked or expired.');
  }

  const newAccessToken = signUserAccessToken(user);
  const newRefreshToken = signUserRefreshToken(user);
  const refreshMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN || env.jwtRefreshExpiresIn,
    7 * 24 * 60 * 60 * 1000
  );

  user.refreshTokens = user.refreshTokens
    .filter((entry) => entry.tokenHash !== incomingHash && entry.expiresAt > now)
    .slice(-4);
  user.refreshTokens.push({
    tokenHash: hashToken(newRefreshToken),
    expiresAt: new Date(Date.now() + refreshMaxAge),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  await user.save();
  setUserAuthCookies(res, newAccessToken, newRefreshToken);

  return sendResponse(res, 200, 'Session refreshed successfully', {
    user: user.toSafeJSON(),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });
});

/**
 * POST /api/v1/users/logout
 */
export const logoutUser = asyncHandler(async (req, res) => {
  const token = req.cookies?.userRefreshToken || req.body?.refreshToken;
  if (token) {
    const tokenHash = hashToken(token);
    await User.updateOne(
      { 'refreshTokens.tokenHash': tokenHash },
      { $pull: { refreshTokens: { tokenHash } } }
    );
  }
  clearUserAuthCookies(res);
  return sendResponse(res, 200, 'Signed out successfully', null);
});

/**
 * GET /api/v1/users/me
 */
export const getMyProfile = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Profile fetched successfully', {
    user: req.user.toSafeJSON(),
  });
});

/**
 * PATCH /api/v1/users/me
 */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  if (req.body.name !== undefined) {
    user.name = String(req.body.name).trim();
  }
  if (req.body.phone !== undefined) {
    user.phone = String(req.body.phone).trim();
  }
  if (req.body.profileImage !== undefined) {
    user.profileImage = req.body.profileImage;
  }

  await user.save();

  return sendResponse(res, 200, 'Profile updated successfully', {
    user: user.toSafeJSON(),
  });
});

/**
 * GET /api/v1/users/me/bookings
 */
export const getMyBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10 });

  const filter = {
    $or: [{ user: req.user._id }, { email: req.user.email }],
  };

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .select(
        'referenceNumber serviceName preferredDate preferredTime meetingType projectType budgetRange status createdAt updatedAt'
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Your bookings fetched successfully',
    bookings,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/users/me/enquiries
 */
export const getMyEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10 });

  const filter = {
    $or: [{ user: req.user._id }, { email: req.user.email }],
  };

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .select(
        'referenceNumber subject serviceCategory projectType projectLocation budgetRange preferredStartDate preferredContactMethod status createdAt updatedAt'
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Enquiry.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Your enquiries fetched successfully',
    enquiries,
    buildPagination(total, page, limit)
  );
});
