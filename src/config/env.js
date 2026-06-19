require('dotenv').config();

/**
 * Single source of truth for environment configuration.
 * Read once here so the rest of the app never touches process.env directly.
 */
module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || '',
  jwt: {
    secret: process.env.JWT_SECRET || 'legal-case-app-secret-key-2024',
    accessTtl: process.env.JWT_ACCESS_TTL || '7d',
    refreshTtl: process.env.JWT_REFRESH_TTL || '30d',
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },
  // Cron toggle so jobs can be disabled in tests / one-off scripts.
  cronEnabled: process.env.CRON_ENABLED !== 'false',
};
