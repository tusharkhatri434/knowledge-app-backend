/**
 * Canonical error codes used across the API.
 * Every error response carries one of these in `error.code` so the
 * mobile client can branch on a stable identifier instead of a message.
 */
module.exports = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  SERVER_ERROR: 'SERVER_ERROR',
};
