/**
 * Validation middleware.
 * Runs express-validator validations and returns errors
 * in a consistent format if validation fails.
 */

const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHelper');

/**
 * Middleware to check validation results.
 * Must be placed after express-validator check/body calls in the route chain.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Extract the first error message for a clean response
    const firstError = errors.array()[0].msg;
    return errorResponse(res, firstError, 400);
  }

  next();
};

module.exports = validate;
