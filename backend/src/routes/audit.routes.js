import { Router } from 'express';
import AuditLog from '../models/AuditLog.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

const router = Router();

router.use(authenticate, requireAdmin);

/**
 * GET /api/v1/audit-logs (Read-only Admin security log endpoint)
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 25 });
    const filter = {};
    if (req.query.action) filter.action = String(req.query.action).trim();
    if (req.query.outcome && ['success', 'denied', 'failure'].includes(req.query.outcome)) {
      filter.outcome = req.query.outcome;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(filter),
    ]);

    return sendResponse(
      res,
      200,
      'Security audit logs fetched successfully',
      logs,
      buildPagination(total, page, limit)
    );
  })
);

export default router;
