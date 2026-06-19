const logger = require('../utils/logger');

/** Logs every incoming request line. */
function requestLogger(req, _res, next) {
  logger.info(`${req.method} ${req.path}`);
  next();
}

module.exports = requestLogger;
