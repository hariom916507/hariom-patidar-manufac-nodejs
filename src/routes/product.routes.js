import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';

const router = Router();

// Create
router.post('/', productController.createProduct);

// List
router.get('/', productController.listProducts);

// Read
router.get('/:id', productController.getProduct);

// Update
router.patch('/:id', productController.updateProduct);

// Delete
router.delete('/:id', productController.deleteProduct);

export default router;
