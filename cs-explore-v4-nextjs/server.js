// server.js

// Load environment variables
require('dotenv').config({ path: './.env' });

const { startServer } = require('next/dist/server/lib/start-server');
const path = require('path');

// Set working directory (important for relative paths)
process.chdir(__dirname);

// Ensure production mode
process.env.NODE_ENV = 'production';

// Server settings
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT, 10) || 8080;

let keepAliveTimeout = parseInt(process.env.KEEP_ALIVE_TIMEOUT, 10);
if (
  Number.isNaN(keepAliveTimeout) ||
  !Number.isFinite(keepAliveTimeout) ||
  keepAliveTimeout < 0
) {
  keepAliveTimeout = undefined;
}

// Start Next.js server (standalone)
startServer({
  dir: __dirname,         // Must point to the root of the standalone bundle
  isDev: false,
  hostname,
  port,
  allowRetry: false,
  keepAliveTimeout,
})
  .then(() => {
    console.log(`✅ Next.js server running at http://${hostname}:${port}`);
  })
  .catch((err) => {
    console.error('❌ Server failed to start:', err);
    process.exit(1);
  });
