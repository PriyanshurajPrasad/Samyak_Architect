import Testimonial from '../models/Testimonial.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import {
  extractMediaItems,
  cleanupReplacedMedia,
  cleanupDocumentMedia,
} from '../services/cloudinary.service.js';

/**
 * GET /api/v1/testimonials
 */
export const getTestimonials = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 12,
    defaultSort: '-isFeatured,-createdAt',
  });

  const filter = {};
  if (!req.admin) {
    filter.approvalStatus = 'approved';
  } else if (req.query.approvalStatus) {
    filter.approvalStatus = req.query.approvalStatus;
  }

  if (req.query.featured !== undefined) {
    filter.isFeatured = req.query.featured === 'true';
  }

  const [testimonials, total] = await Promise.all([
    Testimonial.find(filter)
      .populate('relatedProject', 'title slug category')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Testimonial.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Testimonials fetched successfully',
    testimonials,
    buildPagination(total, page, limit)
  );
});

/**
 * POST /api/v1/testimonials
 * Public submissions are forced to approvalStatus='pending' and isFeatured=false.
 */
export const createTestimonial = asyncHandler(async (req, res) => {
  const isAdmin = Boolean(req.admin);

  const testimonial = await Testimonial.create({
    clientName: req.body.clientName,
    clientDesignation: req.body.clientDesignation || '',
    clientLocation: req.body.clientLocation || '',
    projectCategory: req.body.projectCategory || '',
    content: req.body.content,
    rating: req.body.rating,
    clientImage: isAdmin ? req.body.clientImage || null : null,
    relatedProject: req.body.relatedProject || null,
    user: !isAdmin && req.user?._id ? req.user._id : null,
    approvalStatus: isAdmin && req.body.approvalStatus ? req.body.approvalStatus : 'pending',
    isFeatured: isAdmin ? Boolean(req.body.isFeatured) : false,
    reviewedBy: isAdmin ? req.admin._id : null,
    reviewedAt: isAdmin ? new Date() : null,
  });

  return sendResponse(
    res,
    201,
    isAdmin ? 'Testimonial created successfully' : 'Testimonial submitted for review',
    testimonial
  );
});

/**
 * PUT /api/v1/testimonials/:id (Admin)
 */
export const updateTestimonial = asyncHandler(async (req, res) => {
  const existing = await Testimonial.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Testimonial not found.');
  }

  const oldMedia = extractMediaItems(existing, ['clientImage']);

  const fields = [
    'clientName',
    'clientDesignation',
    'clientLocation',
    'projectCategory',
    'content',
    'rating',
    'clientImage',
    'relatedProject',
    'approvalStatus',
    'isFeatured',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  if (req.body.approvalStatus !== undefined) {
    existing.reviewedBy = req.admin._id;
    existing.reviewedAt = new Date();
  }

  await existing.save();

  const newMedia = extractMediaItems(existing, ['clientImage']);
  await cleanupReplacedMedia(oldMedia, newMedia);

  return sendResponse(res, 200, 'Testimonial updated successfully', existing);
});

/**
 * DELETE /api/v1/testimonials/:id (Admin)
 */
export const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    throw new ApiError(404, 'Testimonial not found.');
  }

  const mediaItems = extractMediaItems(testimonial, ['clientImage']);
  await testimonial.deleteOne();
  await cleanupDocumentMedia(mediaItems);

  return sendResponse(res, 200, 'Testimonial deleted successfully', { id: req.params.id });
});
