/**
 * Customer Query Controller.
 * Handles HTTP request/response for customer query endpoints.
 * Read-only module except for delete.
 */

const customerQueryService = require('../services/customerQueryService');
const { successResponse } = require('../utils/responseHelper');

/**
 * GET /api/customer-queries
 * List all customer queries with optional search.
 */
const getAll = async (req, res, next) => {
  try {
    const queries = await customerQueryService.getAll(req.query);
    return successResponse(res, 'Customer queries fetched successfully', queries);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/customer-queries/:id
 * Get a single customer query by ID.
 */
const getById = async (req, res, next) => {
  try {
    const query = await customerQueryService.getById(req.params.id);
    return successResponse(res, 'Customer query fetched successfully', query);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/customer-queries/:id
 * Delete a customer query.
 */
const remove = async (req, res, next) => {
  try {
    const query = await customerQueryService.remove(req.params.id);
    return successResponse(res, 'Customer query deleted successfully', query);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/customer-queries
 * Create/submit a new customer query.
 */
const create = async (req, res, next) => {
  try {
    const query = await customerQueryService.create(req.body);
    return successResponse(res, 'Customer query submitted successfully', query, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  remove,
  create,
};
