import Enquiry from '../models/Enquiry.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import * as enquiryService from '../services/enquiry.service.js';

/**
 * POST /api/v1/enquiries (Public)
 */
export const submitEnquiry = asyncHandler(async (req, res) => {
  const { enquiry, notifications } = await enquiryService.createEnquiry(req.body, req.user?._id || null);

  return sendResponse(res, 201, 'Enquiry submitted successfully', {
    enquiry: {
      id: enquiry._id,
      referenceNumber: enquiry.referenceNumber,
      status: enquiry.status,
      createdAt: enquiry.createdAt,
    },
    emailDelivery: notifications,
  });
});

/**
 * GET /api/v1/enquiries (Admin)
 */
export const getEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 15,
    defaultSort: '-createdAt',
  });

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.serviceCategory) filter.serviceCategory = req.query.serviceCategory;

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { referenceNumber: regex },
      { fullName: regex },
      { email: regex },
      { phone: regex },
      { subject: regex },
      { projectLocation: regex },
    ];
  }

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .populate('assignedTo.admin', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Enquiry.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Enquiries fetched successfully',
    enquiries,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/enquiries/:id (Admin)
 */
export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id)
    .populate('client', 'fullName email phone status')
    .populate('assignedTo.admin', 'name email role')
    .populate('internalNotes.addedBy', 'name email')
    .populate('responses.respondedBy', 'name email')
    .lean();

  if (!enquiry) {
    throw new ApiError(404, 'Enquiry not found.');
  }

  return sendResponse(res, 200, 'Enquiry fetched successfully', enquiry);
});

/**
 * PATCH /api/v1/enquiries/:id/status (Admin)
 */
export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.updateEnquiryStatus(req.params.id, req.body, req.admin._id);
  return sendResponse(res, 200, 'Enquiry updated successfully', enquiry);
});

/**
 * POST /api/v1/enquiries/:id/notes (Admin)
 */
export const addEnquiryNote = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.addEnquiryNote(req.params.id, req.body.note, req.admin._id);
  return sendResponse(res, 201, 'Internal note added successfully', enquiry);
});
