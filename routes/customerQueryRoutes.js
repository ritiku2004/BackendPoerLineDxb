/**
 * Customer Query Routes.
 * Defines customer query API endpoints.
 * Read-only module except for delete.
 */

const express = require('express');
const router = express.Router();
const customerQueryController = require('../controllers/customerQueryController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/customer-queries — List all queries (Protected)
router.get('/', protect, customerQueryController.getAll);

// GET /api/customer-queries/:id — Get query by ID (Protected)
router.get('/:id', protect, customerQueryController.getById);

// DELETE /api/customer-queries/:id — Delete a query (Protected)
router.delete('/:id', protect, customerQueryController.remove);

// POST /api/customer-queries — Submit contact form query (Public)
router.post('/', customerQueryController.create);

module.exports = router;
