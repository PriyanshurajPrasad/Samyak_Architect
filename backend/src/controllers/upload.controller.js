import MediaAsset from '../models/MediaAsset.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import {
  uploadBufferToCloudinary,
  uploadMultipleBuffersToCloudinary,
  deleteFromCloudinary,
} from '../services/cloudinary.service.js';

/**
 * GET /api/v1/uploads (Admin)
 */
export const getMediaAssets = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 24 });

  const filter = {};
  if (req.query.folder && String(req.query.folder).trim()) {
    const folderTerm = String(req.query.folder).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.folder = new RegExp(`(^|/)${folderTerm}$`, 'i');
  }
  if (req.query.resourceType && ['image', 'video', 'raw'].includes(req.query.resourceType)) {
    filter.resourceType = req.query.resourceType;
  }
  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(
      String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    filter.$or = [{ fileName: regex }, { publicId: regex }, { altText: regex }];
  }

  const [assets, total] = await Promise.all([
    MediaAsset.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    MediaAsset.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Media library fetched successfully',
    assets,
    buildPagination(total, page, limit)
  );
});

/**
 * PATCH /api/v1/uploads/:id (Admin)
 */
export const updateMediaMetadata = asyncHandler(async (req, res) => {
  const asset = await MediaAsset.findById(req.params.id);
  if (!asset) {
    throw new ApiError(404, 'Media asset record not found.');
  }

  if (req.body.fileName !== undefined) {
    asset.fileName = String(req.body.fileName).trim();
  }
  if (req.body.altText !== undefined) {
    asset.altText = String(req.body.altText).trim();
  }

  await asset.save();
  return sendResponse(res, 200, 'Media metadata updated successfully', asset);
});

/**
 * POST /api/v1/uploads/image
 */
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Image file is required under field name "image".');
  }

  const folder = req.body?.folder || req.query?.folder || 'other';
  const uploaded = await uploadBufferToCloudinary({
    buffer: req.file.buffer,
    folder,
    resourceType: 'image',
    uploadedBy: req.admin._id,
    fileName: req.file.originalname || '',
    mimeType: req.file.mimetype || '',
    altText: req.body?.altText || '',
  });

  return sendResponse(res, 201, 'Image uploaded successfully', uploaded);
});

/**
 * POST /api/v1/uploads/video
 */
export const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Video file is required under field name "video".');
  }

  const folder = req.body?.folder || req.query?.folder || 'other';
  const uploaded = await uploadBufferToCloudinary({
    buffer: req.file.buffer,
    folder,
    resourceType: 'video',
    uploadedBy: req.admin._id,
    fileName: req.file.originalname || '',
    mimeType: req.file.mimetype || '',
    altText: req.body?.altText || '',
  });

  return sendResponse(res, 201, 'Video uploaded successfully', uploaded);
});

/**
 * POST /api/v1/uploads/multiple-images
 */
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'At least one image file is required under field name "images".');
  }

  const folder = req.body?.folder || req.query?.folder || 'projects';
  const uploaded = await uploadMultipleBuffersToCloudinary({
    files: req.files,
    folder,
    uploadedBy: req.admin._id,
  });

  return sendResponse(res, 201, `${uploaded.length} image(s) uploaded successfully`, uploaded);
});

/**
 * DELETE /api/v1/uploads/:publicId(*)
 */
export const deleteUploadedMedia = asyncHandler(async (req, res) => {
  const rawPublicId = req.params.publicId || req.query.publicId;
  if (!rawPublicId) {
    throw new ApiError(400, 'Cloudinary publicId is required.');
  }

  const publicId = decodeURIComponent(rawPublicId).trim();
  if (
    !publicId ||
    publicId.includes('..') ||
    publicId.includes('\0') ||
    !/^[a-zA-Z0-9/_-]+$/.test(publicId)
  ) {
    throw new ApiError(400, 'Invalid Cloudinary publicId format.');
  }

  const resourceType = req.query.resourceType || req.body?.resourceType || 'image';

  const result = await deleteFromCloudinary(publicId, resourceType, {
    requestingAdmin: req.admin,
  });

  return sendResponse(res, 200, 'Media asset deleted successfully', result);
});
