/**
 * Authentication Middleware.
 * Protects administrative routes by verifying incoming JWT tokens.
 */

const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const userService = require('../services/userService');

const JWT_SECRET = process.env.JWT_SECRET || 'PowerLineAdminSecretJWTToken2026';

/**
 * Express middleware to protect routes.
 * Checks for authentication token in headers and attaches user to the request.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Authentication failed. No token provided.', 401));
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Fetch user details
    const user = await userService.findById(decoded.id);
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    // Attach user payload to request
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token. Access denied.', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    next(error);
  }
};

module.exports = {
  protect,
  JWT_SECRET,
};
