const ERROR_CODES = require('../utils/errorCodes');

/** Terminal 404 handler for unmatched routes. */
function notFound(_req, res) {
  res.status(404).json({
    success: false,
    error: { code: ERROR_CODES.NOT_FOUND, message: 'Endpoint not found' },
  });
}

module.exports = notFound;
