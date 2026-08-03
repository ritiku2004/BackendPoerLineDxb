/**
 * JSON File Service — Base service layer for all JSON data operations.
 *
 * Provides reusable CRUD methods for reading and writing to local JSON files.
 * All domain services (banner, brand, etc.) use this as their data layer.
 */

const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const AppError = require('../utils/AppError');

// Base path to the data directory
const DATA_DIR = path.join(__dirname, '..', 'data');

// Remote media server database config
const MEDIA_SERVER_URL = 'https://media.powerlinedxb.com';
const UPLOAD_TOKEN = 'PowerLineSecretToken2026';

/**
 * Read and parse a JSON file.
 * @param {string} fileName - Name of the JSON file (e.g., 'banners.json')
 * @returns {Promise<Array|Object>} Parsed JSON data
 */
const readData = async (fileName) => {
  const filePath = path.join(DATA_DIR, fileName);

  // First, try reading from the local filesystem (fast & real-time)
  try {
    const rawData = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(rawData);
  } catch (localError) {
    // If local file does not exist, fetch it from remote media server
    if (localError.code === 'ENOENT') {
      try {
        console.warn(`Local file ${fileName} not found. Fetching from media server...`);
        const url = `${MEDIA_SERVER_URL}/data/${fileName}?t=${Date.now()}`;
        const response = await axios.get(url, { timeout: 8000 });
        
        // Cache the fetched data locally for future requests
        try {
          await fs.writeFile(filePath, JSON.stringify(response.data, null, 2), 'utf-8');
        } catch (saveError) {
          console.warn(`Could not cache remote file ${fileName} locally:`, saveError.message);
        }
        
        return response.data;
      } catch (remoteError) {
        // If file doesn't exist on remote server (404) or server is unreachable, return a default empty template
        if (remoteError.response && remoteError.response.status === 404) {
          console.warn(`File ${fileName} not found on media server. Returning empty template.`);
          return fileName === 'contact.json' ? {} : [];
        }
        console.error(`Failed to read data from media server for ${fileName}:`, remoteError.message);
        return fileName === 'contact.json' ? {} : [];
      }
    }
    
    // For other errors (e.g. JSON syntax error / corruption), throw an operational error
    throw new AppError(`Failed to read local data for ${fileName}: ${localError.message}`, 500);
  }
};

/**
 * Write data to a JSON file.
 * @param {string} fileName - Name of the JSON file
 * @param {Array|Object} data - Data to write
 */
const writeData = async (fileName, data) => {
  // First write locally for backup
  try {
    const filePath = path.join(DATA_DIR, fileName);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (localError) {
    console.error(`Failed to save local backup for ${fileName}:`, localError.message);
  }

  // Then upload to media server using save-json.php asynchronously (non-blocking)
  const url = `${MEDIA_SERVER_URL}/save-json.php`;
  axios.post(url, {
    filename: fileName,
    content: JSON.stringify(data, null, 2)
  }, {
    headers: {
      'X-Upload-Token': UPLOAD_TOKEN,
      'Content-Type': 'application/json'
    },
    timeout: 10000
  }).catch((error) => {
    console.error(`Failed to save ${fileName} to media server:`, error.response?.data || error.message);
    console.warn(`WARNING: Remote database sync failed for ${fileName}. Changes have been saved locally.`);
  });
};

/**
 * Find a record by ID in an array-based JSON file.
 * @param {string} fileName - Name of the JSON file
 * @param {string} id - Record ID to find
 * @returns {Promise<Object>} Found record
 * @throws {AppError} 404 if record not found
 */
const findById = async (fileName, id) => {
  const data = await readData(fileName);
  const record = data.find((item) => item.id === id);

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return record;
};

/**
 * Create a new record in an array-based JSON file.
 * Automatically generates a UUID and createdAt timestamp.
 * @param {string} fileName - Name of the JSON file
 * @param {Object} recordData - Data for the new record
 * @returns {Promise<Object>} The created record
 */
const create = async (fileName, recordData) => {
  const data = await readData(fileName);

  const newRecord = {
    id: uuidv4(),
    ...recordData,
    createdAt: new Date().toISOString(),
  };

  data.push(newRecord);
  await writeData(fileName, data);

  return newRecord;
};

/**
 * Update an existing record by ID.
 * @param {string} fileName - Name of the JSON file
 * @param {string} id - Record ID to update
 * @param {Object} updateData - Fields to update
 * @returns {Promise<Object>} The updated record
 * @throws {AppError} 404 if record not found
 */
const update = async (fileName, id, updateData) => {
  const data = await readData(fileName);
  const index = data.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new AppError('Record not found', 404);
  }

  // Merge existing data with updates (preserving id and createdAt)
  data[index] = {
    ...data[index],
    ...updateData,
    id: data[index].id, // Never overwrite the ID
    createdAt: data[index].createdAt, // Never overwrite createdAt
    updatedAt: new Date().toISOString(),
  };

  await writeData(fileName, data);

  return data[index];
};

/**
 * Delete a record by ID.
 * @param {string} fileName - Name of the JSON file
 * @param {string} id - Record ID to delete
 * @returns {Promise<Object>} The deleted record
 * @throws {AppError} 404 if record not found
 */
const remove = async (fileName, id) => {
  const data = await readData(fileName);
  const index = data.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new AppError('Record not found', 404);
  }

  const deletedRecord = data.splice(index, 1)[0];
  await writeData(fileName, data);

  return deletedRecord;
};

module.exports = {
  readData,
  writeData,
  findById,
  create,
  update,
  remove,
};
