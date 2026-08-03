/**
 * Brand Service.
 * Handles all business logic for brand logo management.
 * Uses jsonFileService for data operations.
 */

const jsonFileService = require('./jsonFileService');

const FILE_NAME = 'brands.json';

/**
 * Get all brands with optional search and sorting.
 * @param {Object} query - Query parameters (search, sortBy, sortOrder)
 * @returns {Promise<Array>} List of brands
 */
const getAll = async (query = {}) => {
  let brands = await jsonFileService.readData(FILE_NAME);
  const { search, sortBy = 'displayOrder', sortOrder = 'asc', active } = query;

  // Filter by active status if specified
  if (active !== undefined) {
    const isActive = active === 'true';
    brands = brands.filter((brand) => brand.active === isActive);
  }

  // Search by name
  if (search) {
    const searchLower = search.toLowerCase();
    brands = brands.filter((brand) =>
      brand.name.toLowerCase().includes(searchLower)
    );
  }

  // Sort brands
  brands.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];

    if (sortBy === 'displayOrder') {
      valA = Number(valA) || 0;
      valB = Number(valB) || 0;
    }

    if (sortOrder === 'desc') {
      return valA > valB ? -1 : valA < valB ? 1 : 0;
    }
    return valA > valB ? 1 : valA < valB ? -1 : 0;
  });

  return brands;
};

/**
 * Get a single brand by ID.
 * @param {string} id - Brand ID
 * @returns {Promise<Object>} Brand record
 */
const getById = async (id) => {
  return await jsonFileService.findById(FILE_NAME, id);
};

/**
 * Create a new brand.
 * @param {Object} brandData - Brand data
 * @returns {Promise<Object>} Created brand
 */
const create = async (brandData) => {
  const newBrand = {
    name: brandData.name,
    logo: brandData.logo || '',
    website: brandData.website || '',
    displayOrder: Number(brandData.displayOrder) || 0,
    active: brandData.active !== undefined ? brandData.active : true,
  };

  return await jsonFileService.create(FILE_NAME, newBrand);
};

/**
 * Update an existing brand.
 * @param {string} id - Brand ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise<Object>} Updated brand
 */
const update = async (id, updateData) => {
  const allowedFields = ['name', 'logo', 'website', 'displayOrder', 'active'];

  const filteredData = {};
  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      filteredData[field] = field === 'displayOrder'
        ? Number(updateData[field])
        : updateData[field];
    }
  });

  return await jsonFileService.update(FILE_NAME, id, filteredData);
};

/**
 * Delete a brand by ID.
 * @param {string} id - Brand ID
 * @returns {Promise<Object>} Deleted brand
 */
const remove = async (id) => {
  return await jsonFileService.remove(FILE_NAME, id);
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
