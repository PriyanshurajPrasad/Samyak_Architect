import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actorType: {
      type: String,
      enum: ['admin', 'user', 'anonymous', 'system'],
      default: 'anonymous',
      index: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    actorIdentifier: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    resourceType: {
      type: String,
      trim: true,
      default: 'auth',
      maxlength: 80,
    },
    resourceId: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    outcome: {
      type: String,
      enum: ['success', 'denied', 'failure'],
      required: true,
      index: true,
    },
    statusCode: {
      type: Number,
      default: 200,
    },
    ipAddress: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    userAgent: {
      type: String,
      trim: true,
      default: '',
      maxlength: 250,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, outcome: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
