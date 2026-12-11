import { Router } from 'express';
import { param } from 'express-validator';
import {
  submitEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  addEnquiryNote,
} from '../controllers/enquiry.controller.js';
import { authenticate, optionalUserAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.middleware.js';
import {
  createEnquiryValidator,
  updateEnquiryStatusValidator,
  addEnquiryNoteValidator,
} from '../validators/enquiry.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.post('/', publicSubmitLimiter, optionalUserAuth, createEnquiryValidator, validate, submitEnquiry);

router.get('/', authenticate, requireAdmin, getEnquiries);
router.get(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid enquiry ID')],
  validate,
  getEnquiryById
);
router.patch(
  '/:id/status',
  authenticate,
  requireAdmin,
  updateEnquiryStatusValidator,
  validate,
  updateEnquiryStatus
);
router.post(
  '/:id/notes',
  authenticate,
  requireAdmin,
  addEnquiryNoteValidator,
  validate,
  addEnquiryNote
);

export default router;
