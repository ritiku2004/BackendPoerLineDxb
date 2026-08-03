/**
 * Banner Service.
 * Handles all business logic for banner management.
 * Uses jsonFileService for data operations.
 */

const jsonFileService = require('./jsonFileService');

const FILE_NAME = 'banners.json';

/**
 * Get all banners with optional search and sorting.
 * @param {Object} query - Query parameters (search, sortBy, sortOrder)
 * @returns {Promise<Array>} List of banners
 */
const getAll = async (query = {}) => {
  let banners = await jsonFileService.readData(FILE_NAME);
  const { search, sortBy = 'displayOrder', sortOrder = 'asc', active } = query;

  // Filter by active status if specified
  if (active !== undefined) {
    const isActive = active === 'true';
    banners = banners.filter((banner) => banner.active === isActive);
  }

  // Search by title or subtitle (safe guards for undefined values)
  if (search) {
    const searchLower = search.toLowerCase();
    banners = banners.filter(
      (banner) =>
        (banner.title && banner.title.toLowerCase().includes(searchLower)) ||
        (banner.subtitle && banner.subtitle.toLowerCase().includes(searchLower))
    );
  }

  // Sort banners
  banners.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];

    // Handle numeric sorting for displayOrder
    if (sortBy === 'displayOrder') {
      valA = Number(valA) || 0;
      valB = Number(valB) || 0;
    }

    if (sortOrder === 'desc') {
      return valA > valB ? -1 : valA < valB ? 1 : 0;
    }
    return valA > valB ? 1 : valA < valB ? -1 : 0;
  });

  return banners;
};

/**
 * Get a single banner by ID.
 * @param {string} id - Banner ID
 * @returns {Promise<Object>} Banner record
 */
const getById = async (id) => {
  return await jsonFileService.findById(FILE_NAME, id);
};

/**
 * Create a new banner.
 * @param {Object} bannerData - Banner data
 * @returns {Promise<Object>} Created banner
 */
const create = async (bannerData) => {
  const newBanner = {
    title: bannerData.title || '',
    subtitle: bannerData.subtitle || '',
    buttonText: bannerData.buttonText || '',
    buttonLink: bannerData.buttonLink || '',
    image: bannerData.image || '',
    displayOrder: Number(bannerData.displayOrder) || 0,
    active: bannerData.active !== undefined ? bannerData.active : true,
  };

  return await jsonFileService.create(FILE_NAME, newBanner);
};

/**
 * Update an existing banner.
 * @param {string} id - Banner ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise<Object>} Updated banner
 */
const update = async (id, updateData) => {
  const allowedFields = [
    'title', 'subtitle', 'buttonText', 'buttonLink',
    'image', 'displayOrder', 'active',
  ];

  // Filter to only allowed fields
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
 * Delete a banner by ID.
 * @param {string} id - Banner ID
 * @returns {Promise<Object>} Deleted banner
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
