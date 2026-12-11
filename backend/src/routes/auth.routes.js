import { Router } from 'express';
import { login, refresh, logout, getMe } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { loginValidator, refreshTokenValidator } from '../validators/auth.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/refresh', refreshTokenValidator, validate, refresh);
router.post('/logout', logout);
router.get('/me', authenticate, requireAdmin, getMe);

export default router;
