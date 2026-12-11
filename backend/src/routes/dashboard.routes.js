import { Router } from 'express';
import {
  getOverview,
  getAnalytics,
  getRecentActivity,
} from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/overview', getOverview);
router.get('/analytics', getAnalytics);
router.get('/recent-activity', getRecentActivity);

export default router;
