import WebsiteSettings from '../models/WebsiteSettings.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { extractMediaItems, cleanupReplacedMedia } from '../services/cloudinary.service.js';
import logSecurityEvent from '../services/securityAudit.service.js';

const getOrCreateSettingsDoc = async () => {
  let settings = await WebsiteSettings.findOne({ singletonKey: 'default' });
  if (!settings) {
    settings = await WebsiteSettings.create({ singletonKey: 'default' });
  }
  return settings;
};

/**
 * GET /api/v1/settings/public
 */
export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettingsDoc();
  return sendResponse(res, 200, 'Public website settings fetched successfully', settings.toPublicJSON());
});

/**
 * GET /api/v1/settings/admin
 */
export const getAdminSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettingsDoc();
  return sendResponse(res, 200, 'Admin website settings fetched successfully', settings);
});

/**
 * PUT /api/v1/settings
 */
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettingsDoc();
  const oldMedia = extractMediaItems(settings, ['logo']);

  const allowedFields = [
    'companyName',
    'logo',
    'logoUrl',
    'companyDescription',
    'contactEmail',
    'contactPhone',
    'whatsappNumber',
    'officeAddress',
    'googleMapsUrl',
    'officeCoordinates',
    'socialMediaUrls',
    'businessHours',
    'footerContent',
    'seoDefaults',
    'internalAdminNotes',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  }

  settings.updatedBy = req.admin._id;
  await settings.save();

  const newMedia = extractMediaItems(settings, ['logo']);
  await cleanupReplacedMedia(oldMedia, newMedia);

  await logSecurityEvent({
    req,
    actorType: 'admin',
    actorId: req.admin._id,
    actorIdentifier: req.admin.email,
    action: 'website_settings_updated',
    resourceType: 'settings',
    resourceId: settings._id,
    outcome: 'success',
    statusCode: 200,
  });

  return sendResponse(res, 200, 'Website settings updated successfully', settings);
});
