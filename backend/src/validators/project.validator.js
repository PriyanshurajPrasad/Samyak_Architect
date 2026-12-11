import { body, param } from 'express-validator';
import {
  PROJECT_CATEGORIES,
  PROJECT_WORK_STATUSES,
  PUBLICATION_STATUSES,
} from '../models/Project.js';

const validateMediaItem = (field, { optional = true } = {}) => {
  const chain = body(field);
  if (optional) chain.optional({ nullable: true });
  return [
    chain.isObject().withMessage(`${field} must be an object`),
    body(`${field}.url`)
      .if(body(field).exists({ checkNull: true }))
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage(`${field}.url must be a valid URL`),
    body(`${field}.publicId`)
      .if(body(field).exists({ checkNull: true }))
      .isString()
      .notEmpty()
      .withMessage(`${field}.publicId is required`),
  ];
};

const validateMediaArray = (field) => [
  body(field).optional().isArray().withMessage(`${field} must be an array`),
  body(`${field}.*.url`)
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`Each ${field} item must have a valid URL`),
  body(`${field}.*.publicId`)
    .isString()
    .notEmpty()
    .withMessage(`Each ${field} item must have a publicId`),
];

export const createProjectValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Project title is required')
    .isLength({ min: 3, max: 160 })
    .withMessage('Project title must be between 3 and 160 characters'),
  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ max: 400 })
    .withMessage('Short description cannot exceed 400 characters'),
  body('fullDescription')
    .trim()
    .notEmpty()
    .withMessage('Full description is required'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(PROJECT_CATEGORIES)
    .withMessage(`Category must be one of: ${PROJECT_CATEGORIES.join(', ')}`),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Project location is required')
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),
  body('areaSqFt')
    .notEmpty()
    .withMessage('Project area in square feet is required')
    .isFloat({ min: 1 })
    .withMessage('areaSqFt must be a positive number'),
  body('completionYear')
    .optional({ nullable: true })
    .isInt({ min: 1900, max: 2100 })
    .withMessage('completionYear must be between 1900 and 2100'),
  body('projectStatus')
    .optional()
    .isIn(PROJECT_WORK_STATUSES)
    .withMessage(`projectStatus must be one of: ${PROJECT_WORK_STATUSES.join(', ')}`),
  body('publicationStatus')
    .optional()
    .isIn(PUBLICATION_STATUSES)
    .withMessage(`publicationStatus must be one of: ${PUBLICATION_STATUSES.join(', ')}`),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be a boolean'),
  ...validateMediaItem('coverImage'),
  ...validateMediaArray('galleryImages'),
  ...validateMediaArray('videos'),
  ...validateMediaArray('beforeImages'),
  ...validateMediaArray('afterImages'),
];

export const updateProjectValidator = [
  param('id').isMongoId().withMessage('Invalid project ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 160 })
    .withMessage('Project title must be between 3 and 160 characters'),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ min: 1, max: 400 })
    .withMessage('Short description cannot exceed 400 characters'),
  body('fullDescription').optional().trim().notEmpty().withMessage('Full description cannot be empty'),
  body('category')
    .optional()
    .isIn(PROJECT_CATEGORIES)
    .withMessage(`Category must be one of: ${PROJECT_CATEGORIES.join(', ')}`),
  body('location').optional().trim().isLength({ min: 1, max: 150 }),
  body('areaSqFt').optional().isFloat({ min: 1 }).withMessage('areaSqFt must be a positive number'),
  body('completionYear').optional({ nullable: true }).isInt({ min: 1900, max: 2100 }),
  body('projectStatus').optional().isIn(PROJECT_WORK_STATUSES),
  body('publicationStatus').optional().isIn(PUBLICATION_STATUSES),
  body('isFeatured').optional().isBoolean(),
  ...validateMediaItem('coverImage'),
  ...validateMediaArray('galleryImages'),
  ...validateMediaArray('videos'),
  ...validateMediaArray('beforeImages'),
  ...validateMediaArray('afterImages'),
];
