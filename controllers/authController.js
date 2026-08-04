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

/**
 * POST /api/auth/change-password
 * Changes the authenticated user's password.
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new AppError('Please provide both current and new passwords', 400));
    }

    // 1. Fetch user by ID to get the stored hashed password
    const user = await userService.findById(req.user.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // 2. Compare current password with database
    const isCorrect = await bcrypt.compare(currentPassword, user.password);
    if (!isCorrect) {
      return next(new AppError('Incorrect current password', 400));
    }

    // 3. Hash the new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 4. Update the user
    await userService.update(user.id, { password: hashedNewPassword });

    return successResponse(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  changePassword,
};

