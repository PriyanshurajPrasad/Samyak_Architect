import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

export const isCloudinaryConfigured = () => {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || env.cloudinaryCloudName) &&
      (process.env.CLOUDINARY_API_KEY || env.cloudinaryApiKey) &&
      (process.env.CLOUDINARY_API_SECRET || env.cloudinaryApiSecret)
  );
};

export const configureCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || env.cloudinaryCloudName,
    api_key: process.env.CLOUDINARY_API_KEY || env.cloudinaryApiKey,
    api_secret: process.env.CLOUDINARY_API_SECRET || env.cloudinaryApiSecret,
    secure: true,
  });

  return true;
};

configureCloudinary();

export default cloudinary;
