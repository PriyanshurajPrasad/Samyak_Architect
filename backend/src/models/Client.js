import mongoose from 'mongoose';

const clientNoteSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const clientSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Client full name is required'],
      trim: true,
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Client email is required'],
      lowercase: true,
      trim: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    normalizedPhone: {
      type: String,
      trim: true,
      index: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Address cannot exceed 500 characters'],
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['lead', 'active', 'completed', 'archived'],
      default: 'lead',
      index: true,
    },
    enquiries: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Enquiry',
      },
    ],
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
      },
    ],
    notes: {
      type: [clientNoteSchema],
      default: [],
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

clientSchema.pre('save', function (next) {
  if (this.phone) {
    this.normalizedPhone = this.phone.replace(/[^\d+]/g, '');
  }
  next();
});

clientSchema.index({ fullName: 'text', email: 'text', phone: 'text', address: 'text' });

const Client = mongoose.model('Client', clientSchema);

export default Client;
