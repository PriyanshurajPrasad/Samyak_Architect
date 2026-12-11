import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      minlength: [5, 'Blog title must be at least 5 characters'],
      maxlength: [200, 'Blog title cannot exceed 200 characters'],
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
    content: {
      type: String,
      required: [true, 'Blog content is required'],
      trim: true,
    },
    featuredImage: {
      type: mediaItemSchema,
      default: null,
    },
    video: {
      type: mediaItemSchema,
      default: null,
    },
    author: {
      name: { type: String, required: true, trim: true },
      role: { type: String, trim: true, default: 'Editorial Team' },
      admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    },
    category: {
      type: String,
      required: [true, 'Blog category is required'],
      trim: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160 },
      metaDescription: { type: String, trim: true, maxlength: 320 },
      keywords: { type: [String], default: [] },
    },
    publicationStatus: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    readingTimeMinutes: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

blogSchema.pre('save', function (next) {
  if (this.isModified('content') && this.content) {
    const wordCount = this.content.trim().split(/\s+/).length;
    this.readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  }
  if (this.publicationStatus === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

blogSchema.index({ publicationStatus: 1, category: 1, publishedAt: -1 });
blogSchema.index({ title: 'text', shortDescription: 'text', content: 'text', tags: 'text' });

const Blog = mongoose.model('Blog', blogSchema);

export default Blog;
