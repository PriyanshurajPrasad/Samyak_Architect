import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
export const PREFERRED_CONTACT_METHODS = ['Email', 'Phone', 'WhatsApp'];

const enquiryNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 2000 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquiryResponseSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    channel: { type: String, enum: ['Email', 'Phone', 'WhatsApp', 'In-Person'], default: 'Email' },
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    respondedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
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
      required: [true, 'Email is required'],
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
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
    },
    serviceCategory: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
      index: true,
    },
    projectType: {
      type: String,
      trim: true,
      default: '',
    },
    projectLocation: {
      type: String,
      required: [true, 'Project location is required'],
      trim: true,
      maxlength: [200, 'Project location cannot exceed 200 characters'],
    },
    projectDescription: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [4000, 'Project description cannot exceed 4000 characters'],
    },
    budgetRange: {
      type: String,
      trim: true,
      default: '',
    },
    preferredStartDate: {
      type: String,
      trim: true,
      default: '',
    },
    preferredContactMethod: {
      type: String,
      enum: PREFERRED_CONTACT_METHODS,
      default: 'Email',
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'New',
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
    assignedTo: {
      admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
      assigneeName: { type: String, trim: true, default: '' },
      assigneeEmail: { type: String, trim: true, lowercase: true, default: '' },
      assignedAt: { type: Date, default: null },
    },
    internalNotes: {
      type: [enquiryNoteSchema],
      default: [],
    },
    responses: {
      type: [enquiryResponseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ fullName: 'text', email: 'text', subject: 'text', projectLocation: 'text', referenceNumber: 'text' });

const Enquiry = mongoose.model('Enquiry', enquirySchema);

export default Enquiry;
