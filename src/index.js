require('dotenv').config();
const http = require('http');

const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/database');
const socket = require('./realtime/socket');
const cron = require('./jobs');
const logger = require('./utils/logger');

const server = http.createServer(app);

// Real-time chat / live notifications.
socket.init(server);

async function bootstrap() {
  await connectDB();
  cron.start();

  server.listen(env.port, () => {
    logger.info(`🚀 Legal Case Management API running on http://localhost:${env.port}`);
    logger.info(`📖 Base URL: http://localhost:${env.port}/v1`);
    logger.info('🔌 Socket.IO ready for chat & live notifications');
    logger.info('Mock credentials — OTP is always 111111:');
    logger.info('  Advocate 1234599999 → adv-1 (Arjun Mehta)');
    logger.info('  Client   1234500001 → cli-1 (Rohan Deshmukh)');
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = { app, server };
