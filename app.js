/**
 * Express Application Configuration.
 *
 * Sets up all middleware, route mounting, static file serving,
 * and centralized error handling.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');


// Import routes
const bannerRoutes = require('./routes/bannerRoutes');
const brandRoutes = require('./routes/brandRoutes');
const contactRoutes = require('./routes/contactRoutes');
const authRoutes = require('./routes/authRoutes');
const customerQueryRoutes = require('./routes/customerQueryRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const { errorResponse } = require('./utils/responseHelper');

// Initialize Express app
const app = express();

// ======================
// Security Middleware
// ======================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ======================
// CORS Configuration
// ======================
app.use(cors({
  origin: '*', // Allow all origins in development
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ======================
// Request Logging
// ======================
app.use(morgan('dev'));

// ======================
// Body Parsing
// ======================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ======================
// Static File Serving
// ======================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use('/uploads', express.static(uploadsDir));

// ======================
// API Routes
// ======================
app.use('/api/banners', bannerRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/customer-queries', customerQueryRoutes);
app.use('/api/upload', uploadRoutes);

// ======================
// Health Check
// ======================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'PowerLineDXB API is running',
    timestamp: new Date().toISOString(),
  });
});

// ======================
// 404 Handler
// ======================
app.use('*', (req, res) => {
  errorResponse(res, `Route ${req.originalUrl} not found`, 404);
});

// ======================
// Centralized Error Handler
// ======================
app.use(errorHandler);

module.exports = app;
