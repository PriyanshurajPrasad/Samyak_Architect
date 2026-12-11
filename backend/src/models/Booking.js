import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

export const BOOKING_STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'];
export const MEETING_TYPES = ['Online', 'Offline'];

const bookingHistorySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    preferredDate: { type: Date },
    preferredTime: { type: String, trim: true },
    note: { type: String, trim: true, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    selectedService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      default: null,
    },
    serviceName: {
      type: String,
      required: [true, 'Selected service is required'],
      trim: true,
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred date is required'],
      index: true,
    },
    preferredTime: {
      type: String,
      required: [true, 'Preferred time is required'],
      trim: true,
    },
    scheduledSlotKey: {
      type: String,
      required: true,
      index: true,
    },
    meetingType: {
      type: String,
      required: [true, 'Meeting type is required'],
      enum: MEETING_TYPES,
    },
    projectType: {
      type: String,
      required: [true, 'Project type is required'],
      trim: true,
    },
    projectDescription: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [3000, 'Project description cannot exceed 3000 characters'],
    },
    budgetRange: {
      type: String,
      trim: true,
      default: '',
    },
    attachments: {
      type: [mediaItemSchema],
      default: [],
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    history: {
      type: [bookingHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ scheduledSlotKey: 1, status: 1 });
bookingSchema.index({ createdAt: -1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
