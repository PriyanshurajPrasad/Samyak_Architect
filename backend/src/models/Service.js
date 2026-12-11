import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

const processStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { _id: false }
);

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [140, 'Service name cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [400, 'Short description cannot exceed 400 characters'],
    },
    detailedDescription: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
    },
    coverImage: {
      type: mediaItemSchema,
      default: null,
    },
    galleryImages: {
      type: [mediaItemSchema],
      default: [],
    },
    promotionalVideo: {
      type: mediaItemSchema,
      default: null,
    },
    features: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    processSteps: {
      type: [processStepSchema],
      default: [],
    },
    estimatedDuration: {
      type: String,
      trim: true,
      default: '',
    },
    startingPrice: {
      amount: { type: Number, min: 0 },
      currency: { type: String, trim: true, default: 'INR' },
      unit: { type: String, trim: true, default: 'project' },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
serviceSchema.index({ name: 'text', shortDescription: 'text', detailedDescription: 'text' });

const Service = mongoose.model('Service', serviceSchema);

export default Service;
