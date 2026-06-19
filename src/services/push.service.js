/**
 * Push delivery service.
 *
 * Looks up a user's stored FCM token and dispatches a push payload. The actual
 * send is stubbed (logged) so the rest of the system can fire pushes today;
 * swap `dispatch()` for firebase-admin's messaging().send() when credentials
 * are configured — call sites won't change.
 */
const repo = require('../repository');
const logger = require('../utils/logger');

async function dispatch(token, payload) {
  // TODO: integrate firebase-admin. For now, log the intent.
  logger.info(`[push] → ${token.slice(0, 12)}… ${JSON.stringify(payload)}`);
  return { delivered: true, mock: true };
}

/** Send a push to a user (by auth userId) if they have a registered token. */
exports.sendToUser = async (userId, { title, body, data = {} }) => {
  if (!userId) return { delivered: false, reason: 'no-user' };
  const entry = await repo.fcmToken.findByUserId(userId);
  if (!entry || !entry.token) return { delivered: false, reason: 'no-token' };
  return dispatch(entry.token, { notification: { title, body }, data });
};
