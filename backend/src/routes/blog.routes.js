import { Router } from 'express';
import { param } from 'express-validator';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
} from '../controllers/blog.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { createBlogValidator, updateBlogValidator } from '../validators/blog.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', optionalAuth, getBlogs);
router.get('/:slug', optionalAuth, getBlogBySlug);

router.post('/', authenticate, requireAdmin, createBlogValidator, validate, createBlog);
router.put('/:id', authenticate, requireAdmin, updateBlogValidator, validate, updateBlog);
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  [param('id').isMongoId().withMessage('Invalid blog ID')],
  validate,
  deleteBlog
);

export default router;
