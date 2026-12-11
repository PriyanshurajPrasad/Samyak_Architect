import { Router } from 'express';
import { param } from 'express-validator';
import {
  getServices,
  getServiceBySlug,
  createService,
  updateService,
  deleteService,
} from '../controllers/service.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { createServiceValidator, updateServiceValidator } from '../validators/service.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', optionalAuth, getServices);
router.get('/:slug', optionalAuth, getServiceBySlug);

router.post('/', authenticate, requireAdmin, createServiceValidator, validate, createService);
router.put('/:id', authenticate, requireAdmin, updateServiceValidator, validate, updateService);
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid service ID')],
  validate,
  deleteService
);

export default router;
