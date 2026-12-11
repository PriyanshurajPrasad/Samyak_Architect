import { Router } from 'express';
import { param } from 'express-validator';
import {
  getClients,
  getClientById,
  updateClient,
  deleteClient,
} from '../controllers/client.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { updateClientValidator } from '../validators/client.validator.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', getClients);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid client ID')], validate, getClientById);
router.patch('/:id', updateClientValidator, validate, updateClient);
router.delete('/:id', [param('id').isMongoId().withMessage('Invalid client ID')], validate, deleteClient);

export default router;
