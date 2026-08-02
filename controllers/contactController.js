/**
 * Contact Controller.
 * Handles HTTP request/response for contact endpoints.
 * Delegates all business logic to contactService.
 */

const contactService = require('../services/contactService');
const { successResponse } = require('../utils/responseHelper');

/**
 * GET /api/contact
 * Get the contact information.
 */
const get = async (req, res, next) => {
  try {
    const contact = await contactService.get();
    return successResponse(res, 'Contact information fetched successfully', contact);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/contact
 * Update the contact information.
 */
const update = async (req, res, next) => {
  try {
    const contact = await contactService.update(req.body);
    return successResponse(res, 'Contact information updated successfully', contact);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  get,
  update,
};
