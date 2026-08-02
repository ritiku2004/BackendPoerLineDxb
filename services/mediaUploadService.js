/**
 * Media Upload Service.
 *
 * Handles file uploads to media.powerlinedxb.com.
 * Uploaded files are sent to the external media server and the returned
 * URL is stored in JSON data files.
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const AppError = require('../utils/AppError');

// Media server configuration
const MEDIA_SERVER_URL = 'https://media.powerlinedxb.com';
const UPLOAD_ENDPOINT = `${MEDIA_SERVER_URL}/upload`;

/**
 * Upload a file to media.powerlinedxb.com.
 * @param {Object} file - Multer file object
 * @returns {Promise<string>} The URL of the uploaded file on the media server
 */
const uploadToMediaServer = async (file) => {
  try {
    // Create form data for the upload
    const formData = new FormData();
    formData.append('file', fs.createReadStream(file.path), {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    // Send file to media server
    const response = await axios.post(UPLOAD_ENDPOINT, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: 30000, // 30 second timeout
    });

    // Clean up the temporary local file after successful upload
    cleanupTempFile(file.path);

    // Return the media URL from the server response
    // Adjust the response parsing based on your media server's response format
    if (response.data && response.data.url) {
      return response.data.url;
    }

    // If the server returns the URL in a different format, handle it here
    if (response.data && response.data.data && response.data.data.url) {
      return response.data.data.url;
    }

    // Fallback: construct URL from filename
    const fileName = response.data?.filename || response.data?.data?.filename || file.originalname;
    return `${MEDIA_SERVER_URL}/uploads/${fileName}`;
  } catch (error) {
    console.error('Media upload error:', error.message);

    // Clean up temp file even on failure
    cleanupTempFile(file.path);

    // If the media server is unreachable, fall back to local storage
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      console.warn('Media server unreachable. Using local fallback.');
      return await uploadLocally(file);
    }

    throw new AppError('Failed to upload file to media server', 500);
  }
};

/**
 * Fallback: Save file locally and return a local URL.
 * Used when the media server is unreachable.
 * @param {Object} file - Multer file object
 * @returns {Promise<string>} Local file URL
 */
const uploadLocally = async (file) => {
  // File is already saved by Multer in the uploads directory
  // Return a relative URL that the backend serves as static files
  const fileName = path.basename(file.path);
  return `/uploads/${fileName}`;
};

/**
 * Clean up temporary upload file.
 * @param {string} filePath - Path to the temporary file
 */
const cleanupTempFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.warn(`Failed to clean up temp file: ${filePath}`);
  }
};

module.exports = {
  uploadToMediaServer,
};
