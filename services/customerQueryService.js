/**
 * Customer Query Service.
 * Handles business logic for customer queries (read-only + delete).
 * Queries come from the landing page contact form.
 */

const jsonFileService = require('./jsonFileService');

const FILE_NAME = 'customerQueries.json';

/**
 * Get all customer queries with optional search.
 * @param {Object} query - Query parameters (search)
 * @returns {Promise<Array>} List of customer queries
 */
const getAll = async (query = {}) => {
  let queries = await jsonFileService.readData(FILE_NAME);
  const { search } = query;

  // Search by name, email, subject, or phone
  if (search) {
    const searchLower = search.toLowerCase();
    queries = queries.filter(
      (q) =>
        (q.name && q.name.toLowerCase().includes(searchLower)) ||
        (q.email && q.email.toLowerCase().includes(searchLower)) ||
        (q.subject && q.subject.toLowerCase().includes(searchLower)) ||
        (q.phone && q.phone.toLowerCase().includes(searchLower))
    );
  }

  // Sort by createdAt descending (newest first)
  queries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return queries;
};

/**
 * Get a single customer query by ID.
 * @param {string} id - Query ID
 * @returns {Promise<Object>} Customer query record
 */
const getById = async (id) => {
  return await jsonFileService.findById(FILE_NAME, id);
};

/**
 * Delete a customer query by ID.
 * @param {string} id - Query ID
 * @returns {Promise<Object>} Deleted query
 */
const remove = async (id) => {
  return await jsonFileService.remove(FILE_NAME, id);
};

/**
 * Create a new customer query.
 * @param {Object} queryData - Data of the query (name, email, subject, phone, message)
 * @returns {Promise<Object>} The created query record
 */
const create = async (queryData) => {
  return await jsonFileService.create(FILE_NAME, queryData);
};

module.exports = {
  getAll,
  getById,
  remove,
  create,
};
