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

// Validation rules for creating/updating a banner
const bannerValidation = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title must be less than 200 characters'),
  body('subtitle')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Subtitle must be less than 500 characters'),
  body('buttonText')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Button text must be less than 100 characters'),
  body('buttonLink')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Button link must be less than 500 characters'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Display order must be a non-negative integer'),
];

// GET /api/banners — List all banners
router.get('/', bannerController.getAll);

// GET /api/banners/:id — Get banner by ID
router.get('/:id', bannerController.getById);

// POST /api/banners — Create a new banner
router.post('/', bannerValidation, validate, bannerController.create);

// PUT /api/banners/:id — Update a banner
router.put('/:id', bannerValidation, validate, bannerController.update);

// DELETE /api/banners/:id — Delete a banner
router.delete('/:id', bannerController.remove);

module.exports = router;
