/**
 * Banner Controller.
 * Handles HTTP request/response for banner endpoints.
 * Delegates all business logic to bannerService.
 */

const bannerService = require('../services/bannerService');
const { successResponse } = require('../utils/responseHelper');

/**
 * GET /api/banners
 * List all banners with optional search and sort.
 */
const getAll = async (req, res, next) => {
  try {
    const banners = await bannerService.getAll(req.query);
    return successResponse(res, 'Banners fetched successfully', banners);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/banners/:id
 * Get a single banner by ID.
 */
const getById = async (req, res, next) => {
  try {
    const banner = await bannerService.getById(req.params.id);
    return successResponse(res, 'Banner fetched successfully', banner);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/banners
 * Create a new banner.
 */
const create = async (req, res, next) => {
  try {
    const banner = await bannerService.create(req.body);
    return successResponse(res, 'Banner created successfully', banner, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/banners/:id
 * Update an existing banner.
 */
const update = async (req, res, next) => {
  try {
    const banner = await bannerService.update(req.params.id, req.body);
    return successResponse(res, 'Banner updated successfully', banner);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/banners/:id
 * Delete a banner.
 */
const remove = async (req, res, next) => {
  try {
    const banner = await bannerService.remove(req.params.id);
    return successResponse(res, 'Banner deleted successfully', banner);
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
