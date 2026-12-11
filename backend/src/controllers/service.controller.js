import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateUniqueSlug from '../utils/generateSlug.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import {
  extractMediaItems,
  cleanupReplacedMedia,
  cleanupDocumentMedia,
} from '../services/cloudinary.service.js';

const SERVICE_MEDIA_FIELDS = ['coverImage', 'galleryImages', 'promotionalVideo'];

/**
 * GET /api/v1/services
 */
export const getServices = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 20,
    defaultSort: 'displayOrder,-createdAt',
    allowedSortFields: ['displayOrder', 'createdAt', 'updatedAt', 'name'],
  });

  const filter = {};
  if (!req.admin) {
    filter.isActive = true;
  } else if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { detailedDescription: regex }];
  }

  const [services, total] = await Promise.all([
    Service.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Service.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Services fetched successfully',
    services,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/services/:slug
 */
export const getServiceBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug.toLowerCase() };
  if (!req.admin) {
    filter.isActive = true;
  }

  const service = await Service.findOne(filter).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  return sendResponse(res, 200, 'Service fetched successfully', service);
});

/**
 * POST /api/v1/services
 */
export const createService = asyncHandler(async (req, res) => {
  const slug = await generateUniqueSlug(Service, req.body.slug || req.body.name);

  const service = await Service.create({
    name: req.body.name,
    slug,
    shortDescription: req.body.shortDescription,
    detailedDescription: req.body.detailedDescription,
    coverImage: req.body.coverImage || null,
    galleryImages: req.body.galleryImages || [],
    promotionalVideo: req.body.promotionalVideo || null,
    features: req.body.features || [],
    benefits: req.body.benefits || [],
    processSteps: req.body.processSteps || [],
    estimatedDuration: req.body.estimatedDuration || '',
    startingPrice: req.body.startingPrice || undefined,
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    displayOrder: req.body.displayOrder ?? 0,
    seoTitle: req.body.seoTitle || '',
    seoDescription: req.body.seoDescription || '',
    createdBy: req.admin._id,
    updatedBy: req.admin._id,
  });

  return sendResponse(res, 201, 'Service created successfully', service);
});

/**
 * PUT /api/v1/services/:id
 */
export const updateService = asyncHandler(async (req, res) => {
  const existing = await Service.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Service not found.');
  }

  const oldMedia = extractMediaItems(existing, SERVICE_MEDIA_FIELDS);

  const updatableFields = [
    'name',
    'shortDescription',
    'detailedDescription',
    'coverImage',
    'galleryImages',
    'promotionalVideo',
    'features',
    'benefits',
    'processSteps',
    'estimatedDuration',
    'startingPrice',
    'isActive',
    'displayOrder',
    'seoTitle',
    'seoDescription',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  if (req.body.slug) {
    existing.slug = await generateUniqueSlug(Service, req.body.slug, existing._id);
  }

  existing.updatedBy = req.admin._id;
  await existing.save();

  const newMedia = extractMediaItems(existing, SERVICE_MEDIA_FIELDS);
  await cleanupReplacedMedia(oldMedia, newMedia);

  return sendResponse(res, 200, 'Service updated successfully', existing);
});

/**
 * DELETE /api/v1/services/:id
 */
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  const mediaItems = extractMediaItems(service, SERVICE_MEDIA_FIELDS);
  await service.deleteOne();
  await cleanupDocumentMedia(mediaItems);

  return sendResponse(res, 200, 'Service deleted successfully', { id: req.params.id });
});
