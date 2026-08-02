/**
 * Upload Controller.
 * Handles file upload requests.
 * Sends files to media.powerlinedxb.com via mediaUploadService.
 */

const { uploadToMediaServer } = require('../services/mediaUploadService');
const { successResponse } = require('../utils/responseHelper');
const AppError = require('../utils/AppError');

/**
 * POST /api/upload
 * Upload a single file.
 */
const uploadFile = async (req, res, next) => {
  try {
    // Check if a file was provided
    if (!req.file) {
      throw new AppError('No file uploaded. Please select a file.', 400);
    }

    // Upload to media server and get the URL
    const fileUrl = await uploadToMediaServer(req.file);

    return successResponse(res, 'File uploaded successfully', { url: fileUrl }, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile,
};
