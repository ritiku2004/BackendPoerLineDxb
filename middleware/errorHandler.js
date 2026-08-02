/**
 * Centralized error handling middleware.
 * Catches all errors thrown in routes/controllers/services
 * and returns a consistent error response.
 */

const { errorResponse } = require('../utils/responseHelper');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Log error for debugging
  console.error('Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error('Stack:', err.stack);
  }

  // Determine status code
  const statusCode = err.statusCode || 500;

  // Determine message
  const message = err.isOperational
    ? err.message
    : 'Internal server error. Please try again later.';

  return errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
