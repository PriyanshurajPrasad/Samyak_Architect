import mongoose from 'mongoose';

export const mediaItemSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary publicId is required'],
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ['image', 'video', 'raw'],
      default: 'image',
    },
    alt: {
      type: String,
      trim: true,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      default: '',
    },
    width: { type: Number },
    height: { type: Number },
    duration: { type: Number },
    bytes: { type: Number },
    format: { type: String, trim: true },
  },
  { _id: false }
);
