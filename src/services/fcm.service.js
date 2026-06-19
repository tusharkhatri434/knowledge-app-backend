/**
 * FCM service — register/unregister a device push token for the current user.
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

exports.registerToken = async (userId, token, platform) => {
  if (!token) throw ApiError.badRequest('token is required');
  await repo.fcmToken.upsert(userId, token, platform);
};

exports.removeToken = async (token) => {
  if (token) await repo.fcmToken.remove(token);
};
