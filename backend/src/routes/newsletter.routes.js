import { Router } from 'express';
import { body } from 'express-validator';
import {
  subscribeNewsletter,
  getNewsletterSubscribers,
} from '../controllers/newsletter.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.middleware.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.post(
  '/subscribe',
  publicSubmitLimiter,
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email address is required')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail(),
    body('source').optional().isString().trim().isLength({ max: 60 }),
  ],
  validate,
  subscribeNewsletter
);

router.get('/', authenticate, requireAdmin, getNewsletterSubscribers);

export default router;
