import ApiError from '../utils/ApiError.js';

const ADMIN_ROLES = new Set(['super_admin', 'admin']);

/**
 * Ensure request has an authenticated active administrator with admin privileges.
 */
export const requireAdmin = (req, _res, next) => {
  if (!req.admin) {
    return next(new ApiError(401, 'Administrator authentication required.'));
  }
  if (!req.admin.isActive || req.admin.status !== 'active') {
    return next(new ApiError(403, 'Administrator account is not active.'));
  }
  if (!ADMIN_ROLES.has(req.admin.role)) {
    return next(new ApiError(403, 'Administrator privileges required.'));
  }
  return next();
};

/**
 * Role-based authorization middleware.
 * @param  {...string} allowedRoles Roles permitted to access the route
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.admin) {
      return next(new ApiError(401, 'Administrator authentication required.'));
    }
    if (!req.admin.isActive || req.admin.status !== 'active') {
      return next(new ApiError(403, 'Administrator account is not active.'));
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
};
