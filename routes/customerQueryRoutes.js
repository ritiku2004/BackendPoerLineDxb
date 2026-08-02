/**
 * Customer Query Routes.
 * Defines customer query API endpoints.
 * Read-only module except for delete.
 */

const express = require('express');
const router = express.Router();
const customerQueryController = require('../controllers/customerQueryController');

// GET /api/customer-queries — List all queries
router.get('/', customerQueryController.getAll);

// GET /api/customer-queries/:id — Get query by ID
router.get('/:id', customerQueryController.getById);

// DELETE /api/customer-queries/:id — Delete a query
router.delete('/:id', customerQueryController.remove);

// POST /api/customer-queries — Submit contact form query
router.post('/', customerQueryController.create);

module.exports = router;
