/**
 * Repository layer barrel — the only data-access surface the service layer
 * should import. Each repository hides the Mongo/in-memory dual-mode detail.
 */
const mem = require('../db');

module.exports = {
  user: require('./user.repository'),
  advocate: require('./advocate.repository'),
  client: require('./client.repository'),
  case: require('./case.repository'),
  hearing: require('./hearing.repository'),
  notification: require('./notification.repository'),
  enquiry: require('./enquiry.repository'),
  fcmToken: require('./fcmToken.repository'),
  chat: require('./chat.repository'),
  stats: require('./stats.repository'),

  // Shared in-memory refresh-token store (volatile by design; use Redis in prod).
  refreshTokens: mem.refreshTokens,
  newId: mem.newId,
};
