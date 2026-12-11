import { Router } from 'express';
import { param } from 'express-validator';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonial.controller.js';
import { authenticate, optionalAuth, optionalUserAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.middleware.js';
import {
  createTestimonialValidator,
  updateTestimonialValidator,
} from '../validators/testimonial.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', optionalAuth, getTestimonials);
router.post(
  '/',
  publicSubmitLimiter,
  optionalAuth,
  optionalUserAuth,
  createTestimonialValidator,
  validate,
  createTestimonial
);

router.put('/:id', authenticate, requireAdmin, updateTestimonialValidator, validate, updateTestimonial);
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid testimonial ID')],
  validate,
  deleteTestimonial
);

export default router;
