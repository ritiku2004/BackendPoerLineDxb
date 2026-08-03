/**
 * Contact Routes.
 * Defines contact information API endpoints.
 * Only GET and PUT — single record management.
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const contactController = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules for updating contact info
const contactValidation = [
  body('companyName')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Company name must be less than 200 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('phone')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Phone number must be less than 50 characters'),
  body('whatsapp')
    .optional()
    .isLength({ max: 50 })
    .withMessage('WhatsApp number must be less than 50 characters'),
];

// GET /api/contact — Get contact info (Public)
router.get('/', contactController.get);

// PUT /api/contact — Update contact info (Protected)
router.put('/', protect, contactValidation, validate, contactController.update);

module.exports = router;
