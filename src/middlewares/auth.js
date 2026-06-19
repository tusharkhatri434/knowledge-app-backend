const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repository/user.repository');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const JWT_SECRET = env.jwt.secret;

/**
 * Verifies the Bearer access token and attaches the resolved user to req.user.
 * Falls back to the token payload if the user record can't be loaded.
 */
const verifyToken = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Access token is missing');
  }
  const token = header.slice(7);
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  const user = await userRepository.findById(payload.sub);
  req.user = user
    ? { id: user._id || user.id, mobile: user.mobile, role: user.role, profileId: user.profileId, name: user.name }
    : { id: payload.sub, mobile: payload.mobile, role: payload.role, profileId: payload.profileId };
  req.tokenPayload = payload;
  next();
});

/** Restricts a route to one or more roles. Use after verifyToken. */
function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`This endpoint requires role: ${roles.join(' or ')}`));
    }
    next();
  };
}

module.exports = { verifyToken, requireRole, JWT_SECRET };
