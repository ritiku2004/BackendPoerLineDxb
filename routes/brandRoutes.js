/**
 * Brand Routes.
 * Defines all brand-related API endpoints.
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const brandController = require('../controllers/brandController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules for creating/updating a brand
const brandValidation = [
  body('name')
    .notEmpty()
    .withMessage('Brand name is required')
    .isLength({ max: 200 })
    .withMessage('Brand name must be less than 200 characters'),
  body('website')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Website URL must be less than 500 characters'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Display order must be a non-negative integer'),
];

// GET /api/brands — List all brands (Public)
router.get('/', brandController.getAll);

// GET /api/brands/:id — Get brand by ID (Public)
router.get('/:id', brandController.getById);

// POST /api/brands — Create a new brand (Protected)
router.post('/', protect, brandValidation, validate, brandController.create);

// PUT /api/brands/:id — Update a brand (Protected)
router.put('/:id', protect, brandValidation, validate, brandController.update);

// DELETE /api/brands/:id — Delete a brand (Protected)
router.delete('/:id', protect, brandController.remove);

module.exports = router;
