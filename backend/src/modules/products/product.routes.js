import { Router } from 'express';
import { requireAdmin } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/http.js';
import {
  getAllProducts,
  getAllProductsAdmin,
  getProductById,
  createProduct,
  updateProduct,
  archiveProduct,
  restoreProduct,
} from './product.controller.js';
import { createReview } from '../reviews/review.controller.js';
import { requireCustomer } from '../../middlewares/auth.js';

const router = Router();

router.get('/', asyncHandler(getAllProducts));
router.get('/admin/all', requireAdmin, asyncHandler(getAllProductsAdmin));
router.get('/:id', asyncHandler(getProductById));
router.post('/', requireAdmin, asyncHandler(createProduct));
router.put('/:id', requireAdmin, asyncHandler(updateProduct));
router.delete('/:id', requireAdmin, asyncHandler(archiveProduct));
router.post('/:id/restore', requireAdmin, asyncHandler(restoreProduct));
router.post('/:id/reviews', requireCustomer, asyncHandler(createReview));

export default router;
