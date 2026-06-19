/**
 * Admin service — advocate approval workflow, user management, dashboard stats.
 * Approval/rejection notify the advocate.
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

exports.getPendingProfiles = async ({ page = 1, limit = 20 }) => {
  const pending = await repo.advocate.getPending();
  const total = pending.length;
  const p = Number(page);
  const l = Number(limit);
  return { profiles: pending.slice((p - 1) * l, p * l), total };
};

exports.approveProfile = async (advocateId) => {
  const updated = await repo.advocate.update(advocateId, { isApproved: true, approvedAt: new Date().toISOString() });
  if (!updated) throw ApiError.notFound('Advocate not found');
  await notificationService.notifyProfileApproved(advocateId);
};

exports.rejectProfile = async (advocateId, reason) => {
  const updated = await repo.advocate.update(advocateId, {
    isApproved: false,
    rejectionReason: reason || '',
    rejectedAt: new Date().toISOString(),
  });
  if (!updated) throw ApiError.notFound('Advocate not found');
  await notificationService.notifyProfileRejected(advocateId, reason);
};

exports.revokeProfile = async (advocateId) => {
  const updated = await repo.advocate.update(advocateId, { isApproved: false });
  if (!updated) throw ApiError.notFound('Advocate not found');
};

exports.listUsers = async ({ role, search, page = 1, limit = 20 }) => {
  let users = await repo.user.getAll();
  if (role) users = users.filter(u => u.role && u.role.toLowerCase() === role.toLowerCase());
  if (search) {
    const q = search.toLowerCase();
    users = users.filter(u => (u.name && u.name.toLowerCase().includes(q)) || (u.mobile && u.mobile.includes(q)));
  }
  const total = users.length;
  const p = Number(page);
  const l = Number(limit);
  return { users: users.slice((p - 1) * l, p * l), total };
};

exports.setUserActive = async (userId, isActive) => {
  const updated = await repo.user.update(userId, { isActive });
  if (!updated) throw ApiError.notFound('User not found');
};

exports.getStats = () => repo.stats.getDashboardStats();
