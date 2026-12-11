import { body, param } from 'express-validator';
import { ENQUIRY_STATUSES, PREFERRED_CONTACT_METHODS } from '../models/Enquiry.js';

export const createEnquiryValidator = [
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
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 200 }),
  body('serviceCategory')
    .trim()
    .notEmpty()
    .withMessage('Service category is required'),
  body('projectType').optional().isString().trim().isLength({ max: 120 }),
  body('projectLocation')
    .trim()
    .notEmpty()
    .withMessage('Project location is required')
    .isLength({ max: 200 }),
  body('projectDescription')
    .trim()
    .notEmpty()
    .withMessage('Project description is required')
    .isLength({ min: 10, max: 4000 })
    .withMessage('Project description must be between 10 and 4000 characters'),
  body('budgetRange').optional().isString().trim(),
  body('preferredStartDate').optional().isString().trim().isLength({ max: 40 }),
  body('preferredContactMethod')
    .optional()
    .isIn(PREFERRED_CONTACT_METHODS)
    .withMessage(`Preferred contact method must be one of: ${PREFERRED_CONTACT_METHODS.join(', ')}`),
];

export const updateEnquiryStatusValidator = [
  param('id').isMongoId().withMessage('Invalid enquiry ID'),
  body('status')
    .optional()
    .isIn(ENQUIRY_STATUSES)
    .withMessage(`Status must be one of: ${ENQUIRY_STATUSES.join(', ')}`),
  body('assignedTo').optional().isObject(),
  body('assignedTo.adminId').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee admin ID'),
  body('assignedTo.assigneeName').optional().isString().trim(),
  body('assignedTo.assigneeEmail').optional().isEmail(),
  body('responseMessage').optional().isString().trim().isLength({ max: 4000 }),
  body('responseChannel').optional().isIn(['Email', 'Phone', 'WhatsApp', 'In-Person']),
];

export const addEnquiryNoteValidator = [
  param('id').isMongoId().withMessage('Invalid enquiry ID'),
  body('note')
    .trim()
    .notEmpty()
    .withMessage('Note content is required')
    .isLength({ max: 2000 })
    .withMessage('Note cannot exceed 2000 characters'),
];
