/**
 * Auth service — OTP login, role selection, token refresh.
 *
 * STAGE / TEST MODE: there is no SMS provider wired up yet, so OTP delivery is
 * bypassed. `sendOtp` issues a `transaction_id` (UUID) and "sends" the static
 * MOCK_OTP. The client echoes that `transaction_id` back on `verifyOtp` along
 * with the OTP (always 111111). On success the backend returns an access token
 * (AC) + refresh token (RT). Swap MOCK_OTP for a real SMS gateway later without
 * changing this contract.
 */
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const repo = require('../repository');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// transaction_id → { phone, otp, expiresAt }
const OTP_STORE = new Map();
const MOCK_OTP = '111111';
const OTP_TTL_MS = 5 * 60_000; // 5 minutes

const signAccess = (user) =>
  jwt.sign(
    { sub: user._id || user.id, mobile: user.mobile, role: user.role, profileId: user.profileId },
    env.jwt.secret,
    { expiresIn: env.jwt.accessTtl }
  );

const signRefresh = (userId) =>
  jwt.sign({ sub: userId, type: 'refresh' }, env.jwt.secret, { expiresIn: env.jwt.refreshTtl });

exports.sendOtp = (phone) => {
  if (!phone) throw ApiError.badRequest('phone is required');
  const transaction_id = uuidv4();
  OTP_STORE.set(transaction_id, { phone, otp: MOCK_OTP, expiresAt: Date.now() + OTP_TTL_MS });
  // Stage testing: no SMS sent — log the OTP so it can be used during dev.
  logger.info(`[OTP] (stage bypass) phone=${phone} otp=${MOCK_OTP} txn=${transaction_id}`);
  return { message: 'OTP sent successfully', transaction_id, expires_in: OTP_TTL_MS / 1000 };
};

exports.verifyOtp = async (transaction_id, otp, phone) => {
  if (!transaction_id || !otp) throw ApiError.badRequest('transaction_id and otp are required');

  const entry = OTP_STORE.get(transaction_id);
  if (!entry) throw ApiError.badRequest('Invalid or expired transaction. Request a new OTP.');
  if (Date.now() > entry.expiresAt) {
    OTP_STORE.delete(transaction_id);
    throw ApiError.badRequest('OTP expired. Request a new one.');
  }
  if (otp !== MOCK_OTP) throw ApiError.badRequest('Incorrect OTP. Enter 111111.');

  // The phone bound to the transaction is the source of truth; the client may
  // also resend it but we trust what we stored at send-otp time.
  phone = entry.phone || phone;
  OTP_STORE.delete(transaction_id); // single-use

  let user = await repo.user.findByMobile(phone);
  const isNewUser = !user;
  if (!user) {
    user = await repo.user.upsert(phone, { role: null, profileId: null, name: null, isRegistered: false });
  }

  const userId = user._id || user.id;
  const access_token = signAccess(user);
  const refresh_token = signRefresh(userId);
  repo.refreshTokens.add(refresh_token);

  return {
    is_new_user: isNewUser,
    access_token,
    refresh_token,
    user: {
      _id: userId,
      phone,
      role: user.role,
      name: user.name,
      profileId: user.profileId,
      isRegistered: user.isRegistered,
      created_at: new Date().toISOString(),
    },
  };
};

exports.selectRole = async (mobile, role) => {
  if (!['Advocate', 'Client'].includes(role)) {
    throw ApiError.badRequest('role must be Advocate or Client');
  }
  const user = await repo.user.upsert(mobile, { role });
  return { role: user.role };
};

exports.refresh = async (refresh_token) => {
  if (!refresh_token) throw ApiError.badRequest('refresh_token is required');
  let payload;
  try {
    payload = jwt.verify(refresh_token, env.jwt.secret);
    if (payload.type !== 'refresh') throw new Error('Not a refresh token');
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }
  const user = await repo.user.findById(payload.sub);
  if (!user) throw ApiError.unauthorized('Invalid refresh token');
  return { access_token: signAccess(user) };
};

exports.logout = (refresh_token) => {
  if (refresh_token) repo.refreshTokens.delete(refresh_token);
  return { success: true };
};
