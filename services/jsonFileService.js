/**
 * JSON File Service — Base service layer for all JSON data operations.
 *
 * Provides reusable CRUD methods for reading and writing to local JSON files.
 * All domain services (banner, brand, etc.) use this as their data layer.
 */

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const AppError = require('../utils/AppError');

// Base path to the data directory
const DATA_DIR = path.join(__dirname, '..', 'data');

/**
 * Read and parse a JSON file.
 * @param {string} fileName - Name of the JSON file (e.g., 'banners.json')
 * @returns {Promise<Array|Object>} Parsed JSON data
 */
const readData = async (fileName) => {
  try {
    const filePath = path.join(DATA_DIR, fileName);
    const rawData = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(rawData);
  } catch (error) {
    // If the file doesn't exist, return empty array/object
    if (error.code === 'ENOENT') {
      console.warn(`Data file ${fileName} not found. Returning empty data.`);
      return [];
    }
    throw new AppError(`Failed to read data from ${fileName}`, 500);
  }
};

/**
 * Write data to a JSON file.
 * @param {string} fileName - Name of the JSON file
 * @param {Array|Object} data - Data to write
 */
const writeData = async (fileName, data) => {
  try {
    const filePath = path.join(DATA_DIR, fileName);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    throw new AppError(`Failed to write data to ${fileName}`, 500);
  }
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
