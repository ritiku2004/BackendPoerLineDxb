/**
 * User Service.
 * Handles database/file operations for User records.
 * Automatically provisions a default admin user if no users exist.
 */

const bcrypt = require('bcryptjs');
const jsonFileService = require('./jsonFileService');

const FILE_NAME = 'users.json';
const DEFAULT_ADMIN = {
  email: 'admin@powerlinedxb.com',
  name: 'Admin',
  password: 'AdminPassword2026!',
  role: 'admin',
};

/**
 * Initialize users.json with a default admin user if empty.
 */
const initializeDefaultUser = async () => {
  try {
    const users = await jsonFileService.readData(FILE_NAME);
    if (!users || users.length === 0) {
      console.log('Initializing database: No users found. Creating default admin account...');
      const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 10);
      const defaultUser = {
        id: 'admin-default-uuid-2026',
        name: DEFAULT_ADMIN.name,
        email: DEFAULT_ADMIN.email,
        password: hashedPassword,
        role: DEFAULT_ADMIN.role,
        createdAt: new Date().toISOString(),
      };
      await jsonFileService.writeData(FILE_NAME, [defaultUser]);
      console.log(`Default admin user created. Email: ${DEFAULT_ADMIN.email}`);
    }
  } catch (error) {
    console.error('Failed to initialize default admin user:', error.message);
  }
};

/**
 * Find user by email.
 * @param {string} email
 * @returns {Promise<Object|null>} User record or null
 */
const findByEmail = async (email) => {
  const users = await jsonFileService.readData(FILE_NAME);
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
};

/**
 * Find user by ID.
 * @param {string} id
 * @returns {Promise<Object|null>} User record or null
 */
const findById = async (id) => {
  const users = await jsonFileService.readData(FILE_NAME);
  return users.find((user) => user.id === id) || null;
};

/**
 * Update user record.
 * @param {string} id
 * @param {Object} updateData
 * @returns {Promise<Object>} Updated user record
 */
const update = async (id, updateData) => {
  return jsonFileService.update(FILE_NAME, id, updateData);
};

module.exports = {
  initializeDefaultUser,
  findByEmail,
  findById,
  update,
};

