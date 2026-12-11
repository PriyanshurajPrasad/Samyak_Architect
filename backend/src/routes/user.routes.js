import { Router } from 'express';
import {
  registerUser,
  loginUser,
  refreshUserSession,
  logoutUser,
  getMyProfile,
  updateMyProfile,
  getMyBookings,
  getMyEnquiries,
} from '../controllers/user.controller.js';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import {
  registerUserValidator,
  loginUserValidator,
  updateUserProfileValidator,
  userRefreshTokenValidator,
} from '../validators/user.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.post('/register', authLimiter, registerUserValidator, validate, registerUser);
router.post('/login', authLimiter, loginUserValidator, validate, loginUser);
router.post('/refresh', userRefreshTokenValidator, validate, refreshUserSession);
router.post('/logout', logoutUser);

router.get('/me', authenticateUser, getMyProfile);
router.patch('/me', authenticateUser, updateUserProfileValidator, validate, updateMyProfile);
router.get('/me/bookings', authenticateUser, getMyBookings);
router.get('/me/enquiries', authenticateUser, getMyEnquiries);

export default router;
