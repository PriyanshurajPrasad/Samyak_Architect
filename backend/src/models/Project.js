import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

export const PROJECT_CATEGORIES = ['Residential', 'Commercial', 'Interior', 'Exterior'];
export const PROJECT_WORK_STATUSES = ['completed', 'ongoing', 'upcoming'];
export const PUBLICATION_STATUSES = ['draft', 'published'];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [3, 'Project title must be at least 3 characters'],
      maxlength: [160, 'Project title cannot exceed 160 characters'],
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
    fullDescription: {
      type: String,
      required: [true, 'Full description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Project category is required'],
      enum: {
        values: PROJECT_CATEGORIES,
        message: `Category must be one of: ${PROJECT_CATEGORIES.join(', ')}`,
      },
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Project location is required'],
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    areaSqFt: {
      type: Number,
      required: [true, 'Project area in square feet is required'],
      min: [1, 'Area must be greater than 0'],
    },
    completionYear: {
      type: Number,
      min: [1900, 'Completion year is invalid'],
      max: [2100, 'Completion year is invalid'],
      index: true,
    },
    projectStatus: {
      type: String,
      enum: PROJECT_WORK_STATUSES,
      default: 'completed',
    },
    publicationStatus: {
      type: String,
      enum: PUBLICATION_STATUSES,
      default: 'draft',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    coverImage: {
      type: mediaItemSchema,
      default: null,
    },
    galleryImages: {
      type: [mediaItemSchema],
      default: [],
    },
    videos: {
      type: [mediaItemSchema],
      default: [],
    },
    beforeImages: {
      type: [mediaItemSchema],
      default: [],
    },
    afterImages: {
      type: [mediaItemSchema],
      default: [],
    },
    specifications: {
      architecturalStyle: { type: String, trim: true, default: '' },
      structuralSystem: { type: String, trim: true, default: '' },
      materialsUsed: { type: [String], default: [] },
      floors: { type: Number, min: 0 },
      durationMonths: { type: Number, min: 0 },
      sustainabilityFeatures: { type: [String], default: [] },
      clientSector: { type: String, trim: true, default: '' },
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160 },
      metaDescription: { type: String, trim: true, maxlength: 320 },
      keywords: { type: [String], default: [] },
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

projectSchema.index({ publicationStatus: 1, category: 1, isFeatured: -1, createdAt: -1 });
projectSchema.index({ title: 'text', shortDescription: 'text', fullDescription: 'text', location: 'text' });

const Project = mongoose.model('Project', projectSchema);

export default Project;
