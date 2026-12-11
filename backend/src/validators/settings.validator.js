import { body } from 'express-validator';

export const updateSettingsValidator = [
  body('companyName').optional().isString().trim().isLength({ max: 160 }),
  body('logoUrl').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('companyDescription').optional().isString().trim().isLength({ max: 2000 }),
  body('contactEmail').optional({ values: 'falsy' }).isEmail().normalizeEmail(),
  body('contactPhone').optional().isString().trim().isLength({ max: 30 }),
  body('whatsappNumber').optional().isString().trim().isLength({ max: 30 }),
  body('googleMapsUrl').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('officeCoordinates.latitude').optional({ nullable: true }).isFloat({ min: -90, max: 90 }),
  body('officeCoordinates.longitude').optional({ nullable: true }).isFloat({ min: -180, max: 180 }),
  body('businessHours').optional().isArray(),
  body('socialMediaUrls.instagram').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.facebook').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.linkedin').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.youtube').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.pinterest').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.twitter').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('socialMediaUrls.houzz').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
  body('seoDefaults.ogImageUrl').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
];
