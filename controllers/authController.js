/**
 * Authentication Controller.
 * Handles login and profile retrieval endpoints.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../services/userService');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const AppError = require('../utils/AppError');
const { successResponse } = require('../utils/responseHelper');

/**
 * POST /api/auth/login
 * Authenticates credentials and returns a JWT token.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check input presence
    if (!email || !password) {
      return next(new AppError('Please provide an email and password', 400));
    }

    // Lookup user
    const user = await userService.findByEmail(email);
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    // Verify password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return next(new AppError('Invalid email or password', 401));
    }

    // Generate JWT token (expires in 24 hours)
    const token = jwt.sign({ id: user.id }, JWT_SECRET, {
      expiresIn: '24h',
    });

    // Strip sensitive fields
    const userProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return successResponse(res, 'Logged in successfully', {
      user: userProfile,
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Retrieves current logged-in user info (via JWT verification).
 */
const getMe = async (req, res, next) => {
  try {
    // req.user was attached by protect middleware
    return successResponse(res, 'User profile fetched successfully', {
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
};
