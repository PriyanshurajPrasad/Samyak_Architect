import cloudinary, { isCloudinaryConfigured, configureCloudinary } from '../config/cloudinary.js';
import env from '../config/env.js';
import MediaAsset from '../models/MediaAsset.js';
import ApiError from '../utils/ApiError.js';

export const ALLOWED_MEDIA_FOLDERS = [
  'projects',
  'services',
  'blogs',
  'testimonials',
  'bookings',
  'settings',
  'other',
];

export const resolveMediaFolder = (folder = 'other') => {
  const normalized = String(folder || 'other').trim().toLowerCase();
  if (!ALLOWED_MEDIA_FOLDERS.includes(normalized)) {
    throw new ApiError(
      400,
      `Invalid media folder '${folder}'. Allowed folders: ${ALLOWED_MEDIA_FOLDERS.join(', ')}`
    );
  }
  const base = process.env.CLOUDINARY_BASE_FOLDER || env.cloudinaryBaseFolder || 'architecture-studio';
  return `${base}/${normalized}`;
};

/**
 * Upload an in-memory buffer directly to Cloudinary without saving permanently on disk.
 */
export const uploadBufferToCloudinary = async ({
  buffer,
  folder = 'other',
  resourceType = 'image',
  uploadedBy = null,
  fileName = '',
  mimeType = '',
  altText = '',
}) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, 'Cloudinary media storage is not configured on the server.');
  }
  configureCloudinary();

  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new ApiError(400, 'No valid file buffer provided for upload.');
  }

  const targetFolder = resolveMediaFolder(folder);

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        resource_type: resourceType,
        use_filename: false,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(502, `Cloudinary upload failed: ${error.message}`));
        }
        return resolve(result);
      }
    );
    stream.end(buffer);
  });

  const assetData = {
    publicId: uploadResult.public_id,
    url: uploadResult.secure_url,
    fileName: String(fileName || uploadResult.original_filename || '').trim(),
    mimeType: String(mimeType || '').trim(),
    altText: String(altText || '').trim(),
    resourceType: uploadResult.resource_type || resourceType,
    folder: targetFolder,
    format: uploadResult.format || '',
    bytes: uploadResult.bytes || 0,
    width: uploadResult.width || undefined,
    height: uploadResult.height || undefined,
    duration: uploadResult.duration || undefined,
    uploadedBy,
  };

  const createdAsset = await MediaAsset.create(assetData);

  return {
    _id: createdAsset._id,
    url: assetData.url,
    publicId: assetData.publicId,
    fileName: assetData.fileName,
    mimeType: assetData.mimeType,
    altText: assetData.altText,
    resourceType: assetData.resourceType,
    folder: assetData.folder,
    format: assetData.format,
    bytes: assetData.bytes,
    width: assetData.width,
    height: assetData.height,
    duration: assetData.duration,
    createdAt: createdAsset.createdAt,
  };
};

/**
 * Upload multiple image buffers sequentially/concurrently and roll back on failure.
 */
export const uploadMultipleBuffersToCloudinary = async ({ files, folder = 'other', uploadedBy = null }) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw new ApiError(400, 'At least one image file is required.');
  }

  const uploaded = [];
  try {
    for (const file of files) {
      const item = await uploadBufferToCloudinary({
        buffer: file.buffer,
        folder,
        resourceType: 'image',
        uploadedBy,
        fileName: file.originalname || '',
        mimeType: file.mimetype || '',
      });
      uploaded.push(item);
    }
    return uploaded;
  } catch (error) {
    // Roll back already uploaded files in this batch to avoid orphaned assets
    await Promise.allSettled(
      uploaded.map((item) => deleteFromCloudinary(item.publicId, item.resourceType, { ignoreMissing: true }))
    );
    throw error;
  }
};

/**
 * Delete a media asset from Cloudinary and remove its MediaAsset record.
 */
export const deleteFromCloudinary = async (
  publicId,
  resourceType = 'image',
  { ignoreMissing = false, requestingAdmin = null } = {}
) => {
  if (!publicId) return { deleted: false };

  const assetRecord = await MediaAsset.findOne({ publicId });

  if (requestingAdmin && assetRecord) {
    const isOwner = assetRecord.uploadedBy && assetRecord.uploadedBy.toString() === requestingAdmin._id.toString();
    const isElevated = ['super_admin', 'admin'].includes(requestingAdmin.role);
    if (!isOwner && !isElevated) {
      throw new ApiError(403, 'You do not have permission to delete this media asset.');
    }
  }

  if (!isCloudinaryConfigured()) {
    if (ignoreMissing) {
      await MediaAsset.deleteOne({ publicId });
      return { deleted: false, reason: 'Cloudinary not configured' };
    }
    throw new ApiError(503, 'Cloudinary media storage is not configured on the server.');
  }

  configureCloudinary();

  const resolvedType = resourceType || assetRecord?.resourceType || 'image';
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resolvedType,
    invalidate: true,
  });

  if (!ignoreMissing && result.result !== 'ok' && result.result !== 'not found') {
    throw new ApiError(502, `Cloudinary deletion failed: ${result.result}`);
  }

  await MediaAsset.deleteOne({ publicId });

  return {
    deleted: result.result === 'ok',
    result: result.result,
    publicId,
  };
};

/**
 * Extract normalized { publicId, resourceType } entries from mixed media fields.
 */
export const extractMediaItems = (doc, fields = []) => {
  if (!doc) return [];
  const items = [];

  for (const field of fields) {
    const value = doc[field];
    if (!value) continue;

    if (Array.isArray(value)) {
      for (const entry of value) {
        if (entry?.publicId) {
          items.push({
            publicId: entry.publicId,
            resourceType: entry.resourceType || (field.toLowerCase().includes('video') ? 'video' : 'image'),
          });
        }
      }
    } else if (value?.publicId) {
      items.push({
        publicId: value.publicId,
        resourceType: value.resourceType || (field.toLowerCase().includes('video') ? 'video' : 'image'),
      });
    }
  }

  return items;
};

/**
 * Clean up Cloudinary assets that were removed or replaced during an update.
 */
export const cleanupReplacedMedia = async (oldItems = [], newItems = []) => {
  if (!isCloudinaryConfigured()) return;

  const newIds = new Set(newItems.map((item) => item.publicId));
  const removed = oldItems.filter((item) => item.publicId && !newIds.has(item.publicId));

  if (removed.length === 0) return;

  await Promise.allSettled(
    removed.map((item) =>
      deleteFromCloudinary(item.publicId, item.resourceType, { ignoreMissing: true })
    )
  );
};

/**
 * Clean up all Cloudinary assets belonging to a deleted document.
 */
export const cleanupDocumentMedia = async (items = []) => {
  if (!isCloudinaryConfigured() || items.length === 0) return;

  await Promise.allSettled(
    items.map((item) =>
      deleteFromCloudinary(item.publicId, item.resourceType, { ignoreMissing: true })
    )
  );
};
