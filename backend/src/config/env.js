import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_IN_RUNTIME = ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];

const resolveAccessSecret = () => process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || '';
const resolveRefreshSecret = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || '';

/**
 * Validate required environment variables at startup.
 */
export const validateEnv = () => {
  const nodeEnv = process.env.NODE_ENV || 'development';

  if (nodeEnv !== 'test') {
    const missing = [];
    if (!process.env.MONGODB_URI?.trim()) missing.push('MONGODB_URI');
    if (!resolveAccessSecret().trim()) missing.push('JWT_ACCESS_SECRET');
    if (!resolveRefreshSecret().trim()) missing.push('JWT_REFRESH_SECRET');
    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env and configure these values.`
      );
    }
  }

  if (nodeEnv === 'production') {
    if (resolveAccessSecret().length < 32 || resolveRefreshSecret().length < 32) {
      throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be at least 32 characters in production');
    }
  }
};

export const env = {
  port: Number.parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtAccessSecret: resolveAccessSecret(),
  jwtRefreshSecret: resolveRefreshSecret(),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax'),
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  cloudinaryBaseFolder: process.env.CLOUDINARY_BASE_FOLDER || 'architecture-studio',
  maxImageSizeMb: Number.parseInt(process.env.MAX_IMAGE_SIZE_MB || '10', 10),
  maxVideoSizeMb: Number.parseInt(process.env.MAX_VIDEO_SIZE_MB || '100', 10),
  emailHost: process.env.EMAIL_HOST || '',
  emailPort: Number.parseInt(process.env.EMAIL_PORT || '587', 10),
  emailSecure: process.env.EMAIL_SECURE === 'true',
  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  emailFrom: process.env.EMAIL_FROM || '',
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
};

export default env;
