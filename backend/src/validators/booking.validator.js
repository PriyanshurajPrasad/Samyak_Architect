import { body, param } from 'express-validator';
import { BOOKING_STATUSES, MEETING_TYPES } from '../models/Booking.js';

export const createBookingValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 120 }),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .isLength({ min: 7, max: 20 })
    .withMessage('Please provide a valid phone number'),
  body('selectedService')
    .optional({ nullable: true })
    .isString()
    .trim(),
  body('serviceName')
    .optional()
    .isString()
    .trim(),
  body('preferredDate')
    .notEmpty()
    .withMessage('Preferred date is required')
    .isISO8601()
    .withMessage('Preferred date must be a valid date (YYYY-MM-DD)'),
  body('preferredTime')
    .trim()
    .notEmpty()
    .withMessage('Preferred time is required')
    .matches(/^([01]?\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Preferred time must be in HH:MM 24-hour format'),
  body('meetingType')
    .trim()
    .notEmpty()
    .withMessage('Meeting type is required')
    .isIn(MEETING_TYPES)
    .withMessage(`Meeting type must be one of: ${MEETING_TYPES.join(', ')}`),
  body('projectType')
    .trim()
    .notEmpty()
    .withMessage('Project type is required'),
  body('projectDescription')
    .trim()
    .notEmpty()
    .withMessage('Project description is required')
    .isLength({ min: 10, max: 3000 })
    .withMessage('Project description must be between 10 and 3000 characters'),
  body('budgetRange').optional().isString().trim(),
];

export const updateBookingStatusValidator = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('status')
    .trim()
    .customSanitizer((v) => (v === 'Confirmed' ? 'Approved' : v))
    .notEmpty()
    .withMessage('Status is required')
    .isIn(BOOKING_STATUSES)
    .withMessage(`Status must be one of: ${BOOKING_STATUSES.join(', ')}`),
  body('adminNotes').optional().isString().trim().isLength({ max: 2000 }),
  body('rejectionReason').optional().isString().trim().isLength({ max: 1000 }),
];

export const rescheduleBookingValidator = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('preferredDate')
    .notEmpty()
    .withMessage('New preferred date is required')
    .isISO8601()
    .withMessage('Preferred date must be a valid date'),
  body('preferredTime')
    .trim()
    .notEmpty()
    .withMessage('New preferred time is required')
    .matches(/^([01]?\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Preferred time must be in HH:MM 24-hour format'),
  body('adminNotes').optional().isString().trim().isLength({ max: 2000 }),
];
