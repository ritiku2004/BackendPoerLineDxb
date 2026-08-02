/**
 * Contact Service.
 * Handles business logic for contact information management.
 * Only one contact record exists — no array, just a single object.
 */

const jsonFileService = require('./jsonFileService');

const FILE_NAME = 'contact.json';

/**
 * Get the contact information.
 * @returns {Promise<Object>} Contact data
 */
const get = async () => {
  return await jsonFileService.readData(FILE_NAME);
};

/**
 * Update the contact information.
 * Replaces all fields with the provided data.
 * @param {Object} contactData - Updated contact fields
 * @returns {Promise<Object>} Updated contact data
 */
const update = async (contactData) => {
  const allowedFields = [
    'companyName', 'address', 'phone', 'email', 'whatsapp',
    'mapLink', 'facebook', 'instagram', 'linkedin', 'twitter', 'youtube',
  ];

  // Get existing data
  const existing = await jsonFileService.readData(FILE_NAME);

  // Merge updates into existing data (only allowed fields)
  const updated = { ...existing };
  allowedFields.forEach((field) => {
    if (contactData[field] !== undefined) {
      updated[field] = contactData[field];
    }
  });

  updated.updatedAt = new Date().toISOString();

  await jsonFileService.writeData(FILE_NAME, updated);

  return updated;
};

module.exports = {
  get,
  update,
};
