import mongoose from 'mongoose';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

/**
 * Handle unmatched routes with 404 ApiError.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized error handler middleware.
 * Normalizes Mongoose, JWT, Multer, and operational errors without leaking internal details.
 */
export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Invalid MongoDB ObjectId
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid identifier format for field '${err.path}'`;
    errors = [{ field: err.path, message }];
  }

  // Mongoose Schema ValidationError
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = 'Database validation failed';
    errors = Object.values(err.errors).map((valErr) => ({
      field: valErr.path,
      message: valErr.message,
    }));
  }

  // MongoDB Connectivity / Topology Errors
  if (
    err?.name === 'MongooseServerSelectionError' ||
    err?.name === 'MongoServerSelectionError' ||
    err?.name === 'MongoNetworkError' ||
    err?.name === 'MongoTopologyClosedError'
  ) {
    statusCode = 503;
    message = 'Database service is temporarily unavailable. Please try again shortly.';
    errors = [];
  }

  // MongoDB Duplicate Key Error
  if (err?.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    message = duplicateFields.length
      ? `Duplicate value for ${duplicateFields.join(', ')}`
      : 'Duplicate record already exists';
    errors = duplicateFields.map((field) => ({
      field,
      message: `${field} must be unique`,
    }));
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token expired';
  }

  // Multer Upload Errors
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the maximum allowed size limit';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded at once';
    } else {
      message = err.message || 'File upload error';
    }
  }

  const isProd = (process.env.NODE_ENV || env.nodeEnv) === 'production';

  if (statusCode >= 500 && (process.env.NODE_ENV || env.nodeEnv) !== 'test') {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${statusCode}: ${err.message}`);
    if (!isProd && err.stack) {
      console.error(err.stack);
    }
  }

  if (isProd && statusCode >= 500) {
    message = 'Internal server error';
    errors = [];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
