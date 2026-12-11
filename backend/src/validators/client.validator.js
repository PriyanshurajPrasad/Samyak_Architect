import { body, param } from 'express-validator';

export const updateClientValidator = [
  param('id').isMongoId().withMessage('Invalid client ID'),
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('phone').optional().trim().isLength({ min: 7, max: 20 }),
  body('address').optional().trim().isLength({ max: 500 }),
  body('company').optional().trim().isLength({ max: 160 }),
  body('status').optional().isIn(['lead', 'active', 'completed', 'archived']),
  body('note').optional().trim().isLength({ min: 1, max: 2000 }),
];
