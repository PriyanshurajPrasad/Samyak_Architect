import { Router } from 'express';
import { param } from 'express-validator';
import {
  getProjects,
  getFeaturedProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/project.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { createProjectValidator, updateProjectValidator } from '../validators/project.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', optionalAuth, getProjects);
router.get('/featured', getFeaturedProjects);
router.get('/:slug', optionalAuth, getProjectBySlug);

router.post('/', authenticate, requireAdmin, createProjectValidator, validate, createProject);
router.put('/:id', authenticate, requireAdmin, updateProjectValidator, validate, updateProject);
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid project ID')],
  validate,
  deleteProject
);

export default router;
