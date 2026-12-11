import nodemailer from 'nodemailer';
import env from './env.js';

export const isEmailConfigured = () => {
  return Boolean(
    (process.env.EMAIL_HOST || env.emailHost) &&
      (process.env.EMAIL_USER || env.emailUser) &&
      (process.env.EMAIL_PASS || env.emailPass)
  );
};

/**
 * Create a configured Nodemailer transporter.
 * Returns null if SMTP credentials are not configured.
 */
export const createEmailTransporter = () => {
  if (!isEmailConfigured()) {
    return null;
  }

  const port = Number.parseInt(process.env.EMAIL_PORT || String(env.emailPort), 10);
  const secure = process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === 'true' : port === 465;

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || env.emailHost,
    port,
    secure,
    auth: {
      user: process.env.EMAIL_USER || env.emailUser,
      pass: process.env.EMAIL_PASS || env.emailPass,
    },
  });
};

export default createEmailTransporter;
