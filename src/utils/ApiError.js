const ERROR_CODES = require('./errorCodes');

/**
 * Application-level error carrying an HTTP status and a stable error code.
 * Services throw these; the central error handler turns them into responses.
 */
class ApiError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, code = ERROR_CODES.VALIDATION_ERROR, details) {
    return new ApiError(400, code, message, details);
  }

  static unauthorized(message = 'Not authenticated') {
    return new ApiError(401, ERROR_CODES.UNAUTHORIZED, message);
  }

  static forbidden(message = 'Access denied') {
    return new ApiError(403, ERROR_CODES.FORBIDDEN, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, ERROR_CODES.NOT_FOUND, message);
  }

  static conflict(message = 'Resource already exists') {
    return new ApiError(409, ERROR_CODES.CONFLICT, message);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, ERROR_CODES.SERVER_ERROR, message);
  }
}

module.exports = ApiError;
