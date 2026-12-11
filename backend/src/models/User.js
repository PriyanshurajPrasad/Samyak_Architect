import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { mediaItemSchema } from './schemas/media.schema.js';

const userRefreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
    userAgent: { type: String, default: '' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [25, 'Phone number cannot exceed 25 characters'],
    },
    profileImage: {
      type: mediaItemSchema,
      default: null,
    },
    role: {
      type: String,
      enum: ['user'],
      default: 'user',
      immutable: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    refreshTokens: {
      type: [userRefreshTokenSchema],
      default: [],
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ isActive: 1, createdAt: -1 });

userSchema.pre('validate', function normalizeEmail(next) {
  if (typeof this.email === 'string') {
    this.email = this.email.trim().toLowerCase();
  }
  next();
});

userSchema.statics.hashPassword = async function (plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

userSchema.methods.comparePassword = async function (plainPassword) {
  if (!this.passwordHash || typeof plainPassword !== 'string') {
    return false;
  }
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone || '',
    profileImage: this.profileImage || null,
    role: this.role,
    isActive: Boolean(this.isActive),
    isVerified: Boolean(this.isVerified),
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

export default User;
