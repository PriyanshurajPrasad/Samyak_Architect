import Booking from '../models/Booking.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import * as bookingService from '../services/booking.service.js';

/**
 * POST /api/v1/bookings (Public)
 */
export const submitBooking = asyncHandler(async (req, res) => {
  const { booking, notifications } = await bookingService.createBooking(
    req.body,
    req.files || [],
    req.user?._id || null
  );

  return sendResponse(res, 201, 'Consultation booking submitted successfully', {
    booking,
    emailDelivery: notifications,
  });
});

/**
 * GET /api/v1/bookings (Admin)
 */
export const getBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = parsePagination(req.query, {
    defaultLimit: 15,
    defaultSort: '-createdAt',
  });

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.meetingType) filter.meetingType = req.query.meetingType;

  if (req.query.dateFrom || req.query.dateTo) {
    filter.preferredDate = {};
    if (req.query.dateFrom) {
      const fromDate = new Date(req.query.dateFrom);
      if (Number.isNaN(fromDate.getTime())) throw new ApiError(400, 'Invalid dateFrom query parameter.');
      filter.preferredDate.$gte = fromDate;
    }
    if (req.query.dateTo) {
      const toDate = new Date(req.query.dateTo);
      if (Number.isNaN(toDate.getTime())) throw new ApiError(400, 'Invalid dateTo query parameter.');
      filter.preferredDate.$lte = toDate;
    }
  }

  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { referenceNumber: regex },
      { fullName: regex },
      { email: regex },
      { phone: regex },
      { serviceName: regex },
    ];
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('selectedService', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return sendResponse(
    res,
    200,
    'Bookings fetched successfully',
    bookings,
    buildPagination(total, page, limit)
  );
});

/**
 * GET /api/v1/bookings/:id (Admin)
 */
export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('selectedService', 'name slug')
    .populate('client', 'fullName email phone status')
    .lean();

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  return sendResponse(res, 200, 'Booking fetched successfully', booking);
});

/**
 * PATCH /api/v1/bookings/:id/status (Admin)
 */
export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { booking, emailDelivery } = await bookingService.updateBookingStatus(
    req.params.id,
    req.body,
    req.admin._id
  );

  return sendResponse(res, 200, `Booking status updated to ${booking.status}`, {
    booking,
    emailDelivery,
  });
});

/**
 * PATCH /api/v1/bookings/:id/reschedule (Admin)
 */
export const rescheduleBooking = asyncHandler(async (req, res) => {
  const { booking, emailDelivery } = await bookingService.rescheduleBooking(
    req.params.id,
    req.body,
    req.admin._id
  );

  return sendResponse(res, 200, 'Booking rescheduled successfully', {
    booking,
    emailDelivery,
  });
});
