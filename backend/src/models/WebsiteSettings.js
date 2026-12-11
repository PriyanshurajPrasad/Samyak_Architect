import mongoose from 'mongoose';
import { mediaItemSchema } from './schemas/media.schema.js';

const businessHourSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, trim: true },
    open: { type: String, trim: true, default: '' },
    close: { type: String, trim: true, default: '' },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: 'default',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    logo: {
      type: mediaItemSchema,
      default: null,
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    companyDescription: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '',
    },
    officeAddress: {
      street: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      postalCode: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      formattedAddress: { type: String, trim: true, default: '' },
    },
    googleMapsUrl: {
      type: String,
      trim: true,
      default: '',
    },
    officeCoordinates: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
    },
    socialMediaUrls: {
      instagram: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      pinterest: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      houzz: { type: String, trim: true, default: '' },
    },
    businessHours: {
      type: [businessHourSchema],
      default: [],
    },
    footerContent: {
      tagline: { type: String, trim: true, default: '' },
      copyrightText: { type: String, trim: true, default: '' },
    },
    seoDefaults: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
      keywords: { type: [String], default: [] },
      ogImageUrl: { type: String, trim: true, default: '' },
    },
    internalAdminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

websiteSettingsSchema.methods.toPublicJSON = function () {
  return {
    companyName: this.companyName,
    logo: this.logo,
    logoUrl: this.logoUrl || this.logo?.url || '',
    companyDescription: this.companyDescription,
    contactEmail: this.contactEmail,
    contactPhone: this.contactPhone,
    whatsappNumber: this.whatsappNumber,
    officeAddress: this.officeAddress,
    googleMapsUrl: this.googleMapsUrl,
    officeCoordinates: this.officeCoordinates,
    socialMediaUrls: this.socialMediaUrls,
    businessHours: this.businessHours,
    footerContent: this.footerContent,
    seoDefaults: this.seoDefaults,
    updatedAt: this.updatedAt,
  };
};

const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);

export default WebsiteSettings;
