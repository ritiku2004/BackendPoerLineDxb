/**
 * Banner Routes.
 * Defines all banner-related API endpoints.
 * Routes only contain endpoint definitions and validation rules.
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const bannerController = require('../controllers/bannerController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules for creating/updating a banner
const bannerValidation = [
  body('image')
    .notEmpty()
    .withMessage('Image is required'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Display order must be a non-negative integer'),
];

// GET /api/banners — List all banners (Public)
router.get('/', bannerController.getAll);

// GET /api/banners/:id — Get banner by ID (Public)
router.get('/:id', bannerController.getById);

// POST /api/banners — Create a new banner (Protected)
router.post('/', protect, bannerValidation, validate, bannerController.create);

// PUT /api/banners/:id — Update a banner (Protected)
router.put('/:id', protect, bannerValidation, validate, bannerController.update);

// DELETE /api/banners/:id — Delete a banner (Protected)
router.delete('/:id', protect, bannerController.remove);

module.exports = router;
