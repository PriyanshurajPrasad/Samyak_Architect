import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import generateReference from '../utils/generateReference.js';
import { upsertClientFromSubmission } from './client.service.js';
import { uploadBufferToCloudinary } from './cloudinary.service.js';
import {
  notifyBookingSubmitted,
  notifyBookingApproved,
  notifyBookingRejected,
  notifyBookingRescheduled,
} from './notification.service.js';

/**
 * Validate and normalize preferredDate + preferredTime into a future slot.
 * Accepts preferredTime in HH:MM 24-hour format (e.g. "09:30", "14:00").
 */
export const parseAndValidateBookingSlot = (preferredDateInput, preferredTimeInput) => {
  const timeMatch = String(preferredTimeInput || '').trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!timeMatch) {
    throw new ApiError(422, 'Preferred time must be in valid 24-hour HH:MM format (e.g., 10:30 or 15:00).');
  }

  const hours = timeMatch[1].padStart(2, '0');
  const minutes = timeMatch[2];
  const normalizedTime = `${hours}:${minutes}`;

  const parsedDate = new Date(preferredDateInput);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(422, 'Preferred date is invalid.');
  }

  const dateStr = parsedDate.toISOString().split('T')[0];
  const slotDateTime = new Date(`${dateStr}T${normalizedTime}:00.000Z`);

  if (slotDateTime.getTime() <= Date.now()) {
    throw new ApiError(422, 'Preferred booking date and time must be in the future.');
  }

  return {
    preferredDate: new Date(`${dateStr}T00:00:00.000Z`),
    preferredTime: normalizedTime,
    scheduledSlotKey: `${dateStr}T${normalizedTime}`,
  };
};

/**
 * Prevent double-booking of confirmed/approved appointment slots.
 */
export const ensureNoConfirmedSlotConflict = async (scheduledSlotKey, excludeBookingId = null) => {
  const query = {
    scheduledSlotKey,
    status: 'Approved',
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflict = await Booking.findOne(query).select('referenceNumber scheduledSlotKey').lean();
  if (conflict) {
    throw new ApiError(
      409,
      `The selected appointment slot (${scheduledSlotKey}) is already booked and confirmed.`
    );
  }
};

export const createBooking = async (payload, files = [], userId = null) => {
  const { preferredDate, preferredTime, scheduledSlotKey } = parseAndValidateBookingSlot(
    payload.preferredDate,
    payload.preferredTime
  );

  await ensureNoConfirmedSlotConflict(scheduledSlotKey);

  let selectedServiceDoc = null;
  let serviceName = payload.selectedServiceName || payload.serviceName || '';

  if (payload.selectedService) {
    if (mongoose.Types.ObjectId.isValid(payload.selectedService)) {
      selectedServiceDoc = await Service.findOne({ _id: payload.selectedService, isActive: true }).lean();
    } else {
      selectedServiceDoc = await Service.findOne({ slug: String(payload.selectedService).toLowerCase(), isActive: true }).lean();
    }
    if (!selectedServiceDoc) {
      throw new ApiError(404, 'Selected service was not found or is currently inactive.');
    }
    serviceName = selectedServiceDoc.name;
  }

  if (!serviceName) {
    throw new ApiError(422, 'Selected service is required.');
  }

  const attachments = [];
  if (Array.isArray(files) && files.length > 0) {
    for (const file of files) {
      const resourceType = file.mimetype === 'application/pdf' ? 'raw' : 'image';
      const uploaded = await uploadBufferToCloudinary({
        buffer: file.buffer,
        folder: 'bookings',
        resourceType,
        fileName: file.originalname || '',
        mimeType: file.mimetype || '',
      });
      attachments.push(uploaded);
    }
  } else if (Array.isArray(payload.attachments)) {
    attachments.push(...payload.attachments);
  }

  const booking = new Booking({
    referenceNumber: generateReference('BK'),
    user: userId || null,
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    selectedService: selectedServiceDoc?._id || null,
    serviceName,
    preferredDate,
    preferredTime,
    scheduledSlotKey,
    meetingType: payload.meetingType,
    projectType: payload.projectType,
    projectDescription: payload.projectDescription,
    budgetRange: payload.budgetRange || '',
    attachments,
    status: 'Pending',
    history: [
      {
        action: 'submitted',
        status: 'Pending',
        preferredDate,
        preferredTime,
        note: 'Consultation request submitted by customer.',
      },
    ],
  });

  const client = await upsertClientFromSubmission({
    fullName: booking.fullName,
    email: booking.email,
    phone: booking.phone,
    bookingId: booking._id,
  });

  booking.client = client._id;
  await booking.save();

  const notifications = await notifyBookingSubmitted(booking);

  return { booking, notifications };
};

export const updateBookingStatus = async (bookingId, { status, adminNotes, rejectionReason }, adminId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (status === 'Approved') {
    await ensureNoConfirmedSlotConflict(booking.scheduledSlotKey, booking._id);
  }

  booking.status = status;
  if (typeof adminNotes === 'string') {
    booking.adminNotes = adminNotes.trim();
  }
  if (typeof rejectionReason === 'string') {
    booking.rejectionReason = rejectionReason.trim();
  }

  booking.history.push({
    action: `status_${status.toLowerCase()}`,
    status,
    preferredDate: booking.preferredDate,
    preferredTime: booking.preferredTime,
    note: rejectionReason || adminNotes || `Booking status updated to ${status}`,
    changedBy: adminId,
  });

  await booking.save();

  let emailDelivery = null;
  if (status === 'Approved') {
    emailDelivery = await notifyBookingApproved(booking);
  } else if (status === 'Rejected') {
    emailDelivery = await notifyBookingRejected(booking);
  }

  return { booking, emailDelivery };
};

export const rescheduleBooking = async (bookingId, { preferredDate, preferredTime, adminNotes }, adminId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (['Cancelled', 'Completed'].includes(booking.status)) {
    throw new ApiError(400, `Cannot reschedule a booking that is already ${booking.status}.`);
  }

  const slot = parseAndValidateBookingSlot(preferredDate, preferredTime);

  if (booking.status === 'Approved') {
    await ensureNoConfirmedSlotConflict(slot.scheduledSlotKey, booking._id);
  }

  booking.preferredDate = slot.preferredDate;
  booking.preferredTime = slot.preferredTime;
  booking.scheduledSlotKey = slot.scheduledSlotKey;
  if (typeof adminNotes === 'string') {
    booking.adminNotes = adminNotes.trim();
  }

  booking.history.push({
    action: 'rescheduled',
    status: booking.status,
    preferredDate: slot.preferredDate,
    preferredTime: slot.preferredTime,
    note: adminNotes || `Rescheduled to ${slot.scheduledSlotKey}`,
    changedBy: adminId,
  });

  await booking.save();

  const emailDelivery = await notifyBookingRescheduled(booking);

  return { booking, emailDelivery };
};
