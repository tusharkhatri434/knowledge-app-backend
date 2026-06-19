/**
 * Express application factory. Builds the app (middleware + routes) without
 * binding a port, so it can be imported directly in tests with supertest.
 * Server bootstrap (HTTP server, Socket.IO, cron) lives in index.js.
 */
const express = require('express');
const cors = require('cors');

const env = require('./config/env');
const requestLogger = require('./middlewares/requestLogger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');

const app = express();

app.use(cors({ origin: env.cors.origin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API
app.use('/v1', apiRoutes);

// Fallbacks
app.use(notFound);
app.use(errorHandler);

module.exports = app;
