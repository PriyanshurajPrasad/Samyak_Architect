import { Router } from 'express';
import { param } from 'express-validator';
import {
  submitBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  rescheduleBooking,
} from '../controllers/booking.controller.js';
import { authenticate, optionalUserAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadBookingAttachments } from '../middleware/upload.middleware.js';
import {
  createBookingValidator,
  updateBookingStatusValidator,
  rescheduleBookingValidator,
} from '../validators/booking.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.post(
  '/',
  publicSubmitLimiter,
  optionalUserAuth,
  uploadBookingAttachments,
  createBookingValidator,
  validate,
  submitBooking
);

router.get('/', authenticate, requireAdmin, getBookings);
router.get(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid booking ID')],
  validate,
  getBookingById
);
router.patch(
  '/:id/status',
  authenticate,
  requireAdmin,
  updateBookingStatusValidator,
  validate,
  updateBookingStatus
);
router.patch(
  '/:id/reschedule',
  authenticate,
  requireAdmin,
  rescheduleBookingValidator,
  validate,
  rescheduleBooking
);

export default router;
