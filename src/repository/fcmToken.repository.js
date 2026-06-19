/**
 * FCM token repository — one push token per user (for notifications).
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected } = require('../config/database');
const { FcmToken } = require('../models');
const mem = require('../db');

exports.upsert = async (userId, token, platform) => {
  if (isMongoConnected()) {
    return FcmToken.findOneAndUpdate(
      { userId },
      { $set: { token, platform } },
      { upsert: true, new: true, lean: true, setDefaultsOnInsert: true }
    );
  }
  const idx = mem.fcmTokens.findIndex(t => t.userId === userId);
  const entry = { userId, token, platform: platform || 'unknown', updatedAt: new Date().toISOString() };
  if (idx !== -1) mem.fcmTokens[idx] = entry;
  else mem.fcmTokens.push(entry);
  return entry;
};

exports.remove = async (token) => {
  if (isMongoConnected()) return FcmToken.deleteOne({ token });
  const idx = mem.fcmTokens.findIndex(t => t.token === token);
  if (idx !== -1) mem.fcmTokens.splice(idx, 1);
};

exports.findByUserId = async (userId) => {
  if (isMongoConnected()) return FcmToken.findOne({ userId }).lean();
  return mem.fcmTokens.find(t => t.userId === userId);
};
