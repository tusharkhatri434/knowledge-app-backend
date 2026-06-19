const ApiError = require('../utils/ApiError');
const ERROR_CODES = require('../utils/errorCodes');
const logger = require('../utils/logger');

/**
 * Central error handler. Turns thrown ApiErrors (and anything else) into the
 * consistent `{ success: false, error: { code, message } }` envelope.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
  }

  // Mongoose validation / cast errors → 400
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: { code: ERROR_CODES.VALIDATION_ERROR, message: err.message },
    });
  }

  logger.error(err);
  return res.status(500).json({
    success: false,
    error: { code: ERROR_CODES.SERVER_ERROR, message: err.message || 'Internal server error' },
  });
}

module.exports = errorHandler;
