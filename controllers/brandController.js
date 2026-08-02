/**
 * Brand Controller.
 * Handles HTTP request/response for brand endpoints.
 * Delegates all business logic to brandService.
 */

const brandService = require('../services/brandService');
const { successResponse } = require('../utils/responseHelper');

/**
 * GET /api/brands
 * List all brands with optional search and sort.
 */
const getAll = async (req, res, next) => {
  try {
    const brands = await brandService.getAll(req.query);
    return successResponse(res, 'Brands fetched successfully', brands);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/brands/:id
 * Get a single brand by ID.
 */
const getById = async (req, res, next) => {
  try {
    const brand = await brandService.getById(req.params.id);
    return successResponse(res, 'Brand fetched successfully', brand);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/brands
 * Create a new brand.
 */
const create = async (req, res, next) => {
  try {
    const brand = await brandService.create(req.body);
    return successResponse(res, 'Brand created successfully', brand, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/brands/:id
 * Update an existing brand.
 */
const update = async (req, res, next) => {
  try {
    const brand = await brandService.update(req.params.id, req.body);
    return successResponse(res, 'Brand updated successfully', brand);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/brands/:id
 * Delete a brand.
 */
const remove = async (req, res, next) => {
  try {
    const brand = await brandService.remove(req.params.id);
    return successResponse(res, 'Brand deleted successfully', brand);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
