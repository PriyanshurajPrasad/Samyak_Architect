import createApp from './app.js';
import env, { validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureInitialAdmin } from './services/adminBootstrap.service.js';
import { isCloudinaryConfigured } from './config/cloudinary.js';
import { isEmailConfigured } from './config/email.js';

const startServer = async () => {
  validateEnv();

  await connectDB();
  await ensureInitialAdmin();

  if (!isCloudinaryConfigured()) {
    console.warn('[WARN] Cloudinary credentials are not configured. Media uploads will return 503 until configured.');
  }
  if (!isEmailConfigured()) {
    console.warn('[WARN] SMTP email credentials are not configured. Transactional emails will not be sent.');
  }

  const app = createApp();
  const port = Number.parseInt(process.env.PORT || String(env.port), 10) || 5000;

  const server = app.listen(port, () => {
    console.info(`[SERVER] Architecture Studio API listening on port ${port} (${env.nodeEnv})`);
  });

  const gracefulShutdown = async (signal) => {
    console.info(`[SERVER] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      console.info('[SERVER] HTTP server and MongoDB connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

startServer().catch((err) => {
  console.error('[FATAL] Failed to start server:', err.message);
  process.exit(1);
});
