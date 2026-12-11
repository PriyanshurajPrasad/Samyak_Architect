import { body, param } from 'express-validator';

export const createServiceValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ min: 2, max: 140 })
    .withMessage('Service name must be between 2 and 140 characters'),
  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ max: 400 })
    .withMessage('Short description cannot exceed 400 characters'),
  body('detailedDescription')
    .trim()
    .notEmpty()
    .withMessage('Detailed description is required'),
  body('features').optional().isArray().withMessage('features must be an array of strings'),
  body('benefits').optional().isArray().withMessage('benefits must be an array of strings'),
  body('processSteps').optional().isArray().withMessage('processSteps must be an array'),
  body('processSteps.*.stepNumber')
    .optional()
    .isInt({ min: 1 })
    .withMessage('stepNumber must be a positive integer'),
  body('processSteps.*.title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Process step title is required'),
  body('processSteps.*.description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Process step description is required'),
  body('estimatedDuration').optional().isString().trim(),
  body('startingPrice.amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('seoTitle').optional().isString().isLength({ max: 160 }),
  body('seoDescription').optional().isString().isLength({ max: 320 }),
];

export const updateServiceValidator = [
  param('id').isMongoId().withMessage('Invalid service ID'),
  body('name').optional().trim().isLength({ min: 2, max: 140 }),
  body('shortDescription').optional().trim().isLength({ min: 1, max: 400 }),
  body('detailedDescription').optional().trim().notEmpty(),
  body('features').optional().isArray(),
  body('benefits').optional().isArray(),
  body('processSteps').optional().isArray(),
  body('estimatedDuration').optional().isString().trim(),
  body('startingPrice.amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('isActive').optional().isBoolean(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('seoTitle').optional().isString().isLength({ max: 160 }),
  body('seoDescription').optional().isString().isLength({ max: 320 }),
];
