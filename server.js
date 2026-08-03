/**
 * Server Entry Point.
 * Starts the Express application and listens on the configured port.
 */

const app = require('./app');
const userService = require('./services/userService');

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`\n🚀 PowerLineDXB API Server`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Port: ${PORT}`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);

  // Initialize database default admin user
  await userService.initializeDefaultUser();
});
