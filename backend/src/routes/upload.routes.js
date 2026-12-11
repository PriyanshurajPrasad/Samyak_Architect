import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getMediaAssets,
  updateMediaMetadata,
  uploadImage,
  uploadVideo,
  uploadMultipleImages,
  deleteUploadedMedia,
} from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import {
  uploadSingleImage,
  uploadSingleVideo,
  uploadMultipleImages as uploadMultipleImagesMiddleware,
} from '../middleware/upload.middleware.js';
import validate from '../middleware/validate.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', getMediaAssets);
router.patch(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid media asset ID'),
    body('fileName').optional().isString().trim().isLength({ max: 200 }),
    body('altText').optional().isString().trim().isLength({ max: 300 }),
  ],
  validate,
  updateMediaMetadata
);
router.post('/image', uploadSingleImage, uploadImage);
router.post('/video', uploadSingleVideo, uploadVideo);
router.post('/multiple-images', uploadMultipleImagesMiddleware, uploadMultipleImages);
router.delete('/:publicId(*)', deleteUploadedMedia);

export default router;
