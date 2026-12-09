const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/requireAdmin');
const validate = require('../middleware/validateMiddleware');
const {
  listOrders,
  updateOrderStatus,
  listUsers,
} = require('../controllers/adminController');
const {
  listAdmin,
  getAdminById,
} = require('../controllers/productController');

const router = express.Router();

// Every admin route requires an authenticated admin.
router.use(protect, requireAdmin);

// Admin routes must never be cached
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const orderStatusSchema = z.object({
  status: z.string().min(1, 'Status is required'),
});

const orderIdSchema = z.object({ id: z.coerce.number().int().positive() });
const productIdSchema = z.object({ id: z.coerce.number().int().positive() });

router.get('/products', listAdmin);
router.get('/products/:id', validate.validateParams(productIdSchema), getAdminById);
router.get('/orders', listOrders);
router.patch('/orders/:id/status', validate.validateParams(orderIdSchema), validate(orderStatusSchema), updateOrderStatus);
router.get('/users', listUsers);

module.exports = router;

