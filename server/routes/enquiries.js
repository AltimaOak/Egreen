const express = require('express');
const { z } = require('zod');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { enquiryLimiter } = require('../middleware/rateLimiter');
const { create, listMine } = require('../controllers/enquiryController');

const router = express.Router();

const createEnquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(254),
  phone: z.string().trim().max(30).optional().nullable(),
  companyName: z.string().trim().max(150).optional().nullable(),
  productId: z.number().int().positive().optional().nullable(),
  message: z.string().trim().min(1, 'Message is required').max(2000),
  website: z.string().optional(),
}).strict();


router.post('/', enquiryLimiter, validate(createEnquirySchema), create);
router.get('/mine', protect, listMine);

module.exports = router;
