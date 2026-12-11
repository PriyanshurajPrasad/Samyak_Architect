import { body, param } from 'express-validator';
import { TESTIMONIAL_APPROVAL_STATUSES } from '../models/Testimonial.js';

export const createTestimonialValidator = [
  body('clientName').trim().notEmpty().withMessage('Client name is required').isLength({ max: 120 }),
  body('clientDesignation').optional().trim().isLength({ max: 120 }),
  body('clientLocation').optional().trim().isLength({ max: 120 }),
  body('projectCategory').optional().trim().isLength({ max: 120 }),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Testimonial content is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Testimonial content must be between 10 and 2000 characters'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('relatedProject').optional({ nullable: true }).isMongoId().withMessage('Invalid relatedProject ID'),
  body('approvalStatus').optional().isIn(TESTIMONIAL_APPROVAL_STATUSES),
  body('isFeatured').optional().isBoolean(),
];

export const updateTestimonialValidator = [
  param('id').isMongoId().withMessage('Invalid testimonial ID'),
  body('clientName').optional().trim().isLength({ min: 1, max: 120 }),
  body('clientDesignation').optional().trim().isLength({ max: 120 }),
  body('clientLocation').optional().trim().isLength({ max: 120 }),
  body('projectCategory').optional().trim().isLength({ max: 120 }),
  body('content').optional().trim().isLength({ min: 10, max: 2000 }),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('relatedProject').optional({ nullable: true }).isMongoId(),
  body('approvalStatus').optional().isIn(TESTIMONIAL_APPROVAL_STATUSES),
  body('isFeatured').optional().isBoolean(),
];
