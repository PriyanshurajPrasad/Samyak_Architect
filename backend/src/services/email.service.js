import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import createEmailTransporter, { isEmailConfigured } from '../config/email.js';
import env from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.resolve(__dirname, '../templates');

const templateCache = new Map();

const escapeHtml = (value) => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

/**
 * Load and render an HTML template with safely escaped variables.
 */
export const renderEmailTemplate = async (templateName, variables = {}) => {
  let template = templateCache.get(templateName);
  if (!template) {
    const filePath = path.join(TEMPLATES_DIR, templateName);
    template = await fs.readFile(filePath, 'utf8');
    templateCache.set(templateName, template);
  }

  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    return escapeHtml(variables[key] ?? '');
  });
};

/**
 * Send a transactional email. Never reports sent=true if provider fails or is unconfigured.
 * @returns {Promise<{ sent: boolean, messageId?: string, error?: string }>}
 */
export const sendTransactionalEmail = async ({ to, subject, templateName, variables = {}, text }) => {
  if (!to) {
    return { sent: false, error: 'Recipient email address is missing' };
  }

  if (!isEmailConfigured()) {
    return { sent: false, error: 'Email provider is not configured' };
  }

  try {
    const transporter = createEmailTransporter();
    if (!transporter) {
      return { sent: false, error: 'Email transporter could not be initialized' };
    }

const stripCrlf = (value = '') => String(value).replace(/[\r\n]+/g, ' ').trim();

    const html = await renderEmailTemplate(templateName, variables);
    const rawFrom = process.env.EMAIL_FROM || env.emailFrom || process.env.EMAIL_USER || env.emailUser;

    const info = await transporter.sendMail({
      from: stripCrlf(rawFrom),
      to: stripCrlf(to),
      subject: stripCrlf(subject),
      html,
      text: text || stripCrlf(subject),
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    return {
      sent: true,
      messageId: info.messageId,
    };
  } catch (error) {
    if ((process.env.NODE_ENV || env.nodeEnv) !== 'test') {
      console.error(`[EMAIL] Delivery failed to ${to} (${templateName}): ${error.message}`);
    }
    return {
      sent: false,
      error: error.message,
    };
  }
};
