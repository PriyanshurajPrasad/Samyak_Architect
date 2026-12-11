import { Router } from 'express';
import {
  getPublicSettings,
  getAdminSettings,
  updateSettings,
} from '../controllers/settings.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { updateSettingsValidator } from '../validators/settings.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.get('/public', getPublicSettings);
router.get('/admin', authenticate, requireAdmin, getAdminSettings);
router.put('/', authenticate, requireAdmin, updateSettingsValidator, validate, updateSettings);

export default router;
