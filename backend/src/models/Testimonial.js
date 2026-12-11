import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

export const TESTIMONIAL_APPROVAL_STATUSES = ['pending', 'approved', 'rejected'];

const testimonialSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
      maxlength: [120, 'Client name cannot exceed 120 characters'],
    },
    clientDesignation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Designation cannot exceed 120 characters'],
    },
    clientLocation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    projectCategory: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Project category cannot exceed 120 characters'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Testimonial content is required'],
      trim: true,
      minlength: [10, 'Testimonial must be at least 10 characters'],
      maxlength: [2000, 'Testimonial cannot exceed 2000 characters'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    clientImage: {
      type: mediaItemSchema,
      default: null,
    },
    relatedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    approvalStatus: {
      type: String,
      enum: TESTIMONIAL_APPROVAL_STATUSES,
      default: 'pending',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

testimonialSchema.index({ approvalStatus: 1, isFeatured: -1, createdAt: -1 });

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
