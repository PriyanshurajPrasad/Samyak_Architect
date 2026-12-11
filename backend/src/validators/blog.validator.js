import { body, param } from 'express-validator';

export const createBlogValidator = [
  body('title').trim().notEmpty().withMessage('Blog title is required').isLength({ min: 5, max: 200 }),
  body('shortDescription')
    .trim()
    .notEmpty()
    .withMessage('Short description is required')
    .isLength({ max: 400 }),
  body('content').trim().notEmpty().withMessage('Blog content is required'),
  body('category').trim().notEmpty().withMessage('Blog category is required'),
  body('tags').optional().isArray(),
  body('publicationStatus').optional().isIn(['draft', 'published', 'archived']),
  body('author.name').optional().trim().isLength({ min: 2, max: 120 }),
  body('author.role').optional().trim().isLength({ max: 120 }),
];

export const updateBlogValidator = [
  param('id').isMongoId().withMessage('Invalid blog ID'),
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('shortDescription').optional().trim().isLength({ min: 1, max: 400 }),
  body('content').optional().trim().notEmpty(),
  body('category').optional().trim().notEmpty(),
  body('tags').optional().isArray(),
  body('publicationStatus').optional().isIn(['draft', 'published', 'archived']),
];
