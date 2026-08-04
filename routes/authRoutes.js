/**
 * Authentication Routes.
 * Defines login and profile endpoints.
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules for login
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Validation rules for password change
const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

// POST /api/auth/login — Public login endpoint
router.post('/login', loginValidation, validate, authController.login);

// GET /api/auth/me — Protected user session check
router.get('/me', protect, authController.getMe);

// POST /api/auth/change-password — Protected password change
router.post('/change-password', protect, changePasswordValidation, validate, authController.changePassword);

module.exports = router;

