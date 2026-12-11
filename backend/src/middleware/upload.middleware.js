import path from 'path';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
];

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  'application/pdf',
];

const ALLOWED_EXTENSIONS_BY_MIME = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/jpg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
  'application/pdf': ['.pdf'],
  'video/mp4': ['.mp4', '.m4v'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov', '.qt'],
};

/**
 * Inspect actual binary magic bytes in buffer rather than trusting client headers alone.
 */
export const hasValidMagicSignature = (buffer, mimetype) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;

  if (mimetype === 'image/jpeg' || mimetype === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === 'image/png') {
    const hasPrefix =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    if (!hasPrefix) return false;
    if (buffer.length >= 8) {
      return (
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }
    return true;
  }
  if (mimetype === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimetype === 'image/avif') {
    if (buffer.length < 12) return false;
    const ftyp = buffer.subarray(4, 8).toString('ascii');
    const brand = buffer.subarray(8, 12).toString('ascii');
    return ftyp === 'ftyp' && ['avif', 'avis', 'mif1'].includes(brand);
  }
  if (mimetype === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimetype === 'video/mp4' || mimetype === 'video/quicktime') {
    return buffer.length >= 8 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (mimetype === 'video/webm') {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }

  return false;
};

const verifyUploadedFilesMiddleware = (typeLabel) => (req, _res, next) => {
  const files = req.file ? [req.file] : Array.isArray(req.files) ? req.files : [];
  for (const file of files) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExts = ALLOWED_EXTENSIONS_BY_MIME[file.mimetype] || [];
    if (ext && !allowedExts.includes(ext)) {
      return next(
        new ApiError(
          400,
          `Invalid ${typeLabel} file extension '${ext}' for declared type '${file.mimetype}'.`
        )
      );
    }

    if (!hasValidMagicSignature(file.buffer, file.mimetype)) {
      return next(
        new ApiError(
          400,
          `Uploaded ${typeLabel} content does not match a valid '${file.mimetype}' binary signature.`
        )
      );
    }
  }
  return next();
};

const memoryStorage = multer.memoryStorage();

const createFileFilter = (allowedMimeTypes, typeLabel) => {
  return (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(
        new ApiError(
          400,
          `Invalid ${typeLabel} file type (${file.mimetype}). Allowed types: ${allowedMimeTypes.join(', ')}`
        )
      );
    }
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExts = ALLOWED_EXTENSIONS_BY_MIME[file.mimetype] || [];
    if (ext && !allowedExts.includes(ext)) {
      return cb(
        new ApiError(
          400,
          `Invalid ${typeLabel} file extension (${ext}). Allowed extensions: ${allowedExts.join(', ')}`
        )
      );
    }
    return cb(null, true);
  };
};

const maxImageBytes = () =>
  (Number.parseInt(process.env.MAX_IMAGE_SIZE_MB || String(env.maxImageSizeMb), 10) || 10) * 1024 * 1024;
const maxVideoBytes = () =>
  (Number.parseInt(process.env.MAX_VIDEO_SIZE_MB || String(env.maxVideoSizeMb), 10) || 100) * 1024 * 1024;

export const uploadSingleImage = [
  multer({
    storage: memoryStorage,
    limits: { fileSize: maxImageBytes(), files: 1 },
    fileFilter: createFileFilter(ALLOWED_IMAGE_MIME_TYPES, 'image'),
  }).single('image'),
  verifyUploadedFilesMiddleware('image'),
];

export const uploadMultipleImages = [
  multer({
    storage: memoryStorage,
    limits: { fileSize: maxImageBytes(), files: 15 },
    fileFilter: createFileFilter(ALLOWED_IMAGE_MIME_TYPES, 'image'),
  }).array('images', 15),
  verifyUploadedFilesMiddleware('image'),
];

export const uploadSingleVideo = [
  multer({
    storage: memoryStorage,
    limits: { fileSize: maxVideoBytes(), files: 1 },
    fileFilter: createFileFilter(ALLOWED_VIDEO_MIME_TYPES, 'video'),
  }).single('video'),
  verifyUploadedFilesMiddleware('video'),
];

export const uploadBookingAttachments = [
  multer({
    storage: memoryStorage,
    limits: { fileSize: maxImageBytes(), files: 5 },
    fileFilter: createFileFilter(ALLOWED_ATTACHMENT_MIME_TYPES, 'attachment'),
  }).array('attachments', 5),
  verifyUploadedFilesMiddleware('attachment'),
];
