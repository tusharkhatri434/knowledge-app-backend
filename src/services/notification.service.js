/**
 * Notification service — the single place that creates notifications.
 *
 * Every notification is: persisted → emitted live over Socket.IO to the
 * recipient's profile room → best-effort push to their device. Domain services
 * and cron jobs call the typed helpers (notifyHearing*, notifyCaseAssigned, …)
 * rather than building notification payloads themselves.
 */
const repo = require('../repository');
const socket = require('../realtime/socket');
const pushService = require('./push.service');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Core creator.
 * @param {object} p
 * @param {string} p.recipientId   profileId (advocateId / clientId)
 * @param {string} [p.recipientRole]
 * @param {string} p.title
 * @param {string} p.description
 * @param {string} [p.type]
 * @param {string} [p.caseId]
 */
async function create({ recipientId, recipientRole = '', title, description, type = 'system', caseId = null }) {
  if (!recipientId) return null;

  const notification = await repo.notification.create({
    recipientId,
    recipientRole,
    title,
    description,
    body: description,
    type,
    caseId,
  });

  // Live push to any connected client for this profile.
  socket.emitToProfile(recipientId, 'notification:new', notification);

  // Device push (best-effort) — resolve the auth user behind the profile.
  try {
    const user = await repo.user.findByProfileId(recipientId);
    if (user) {
      await pushService.sendToUser(user._id || user.id, { title, body: description, data: { type, caseId: caseId || '' } });
    }
  } catch (err) {
    logger.warn(`[notification] push failed for ${recipientId}: ${err.message}`);
  }

  return notification;
}

// ─── Typed helpers ───────────────────────────────────────────────────────────

const caseLabel = (c) => `${c.plaintiff || 'Case'} vs ${(c.defendants || []).join(', ') || '—'}`;

exports.create = create;

exports.notifyHearingScheduled = (caseData, hearing) =>
  create({
    recipientId: caseData.advocateId,
    recipientRole: 'Advocate',
    title: 'Hearing Scheduled',
    description: `Next hearing for ${caseLabel(caseData)} is set for ${hearing.hearingDate}${hearing.hearingTime ? ` at ${hearing.hearingTime}` : ''}.`,
    type: 'hearing_reminder',
    caseId: caseData._id || caseData.id,
  });

exports.notifyClientHearingScheduled = (caseData, hearing, advocateName) =>
  caseData.clientId
    ? create({
        recipientId: caseData.clientId,
        recipientRole: 'Client',
        title: 'Case Update',
        description: `${advocateName || 'Your advocate'} added a next hearing date: ${hearing.hearingDate}.`,
        type: 'hearing_reminder',
        caseId: caseData._id || caseData.id,
      })
    : Promise.resolve(null);

exports.notifyHearingReminder = (recipientId, recipientRole, caseData, hearing) =>
  create({
    recipientId,
    recipientRole,
    title: 'Upcoming Hearing Reminder',
    description: `Reminder: hearing for ${caseLabel(caseData)} on ${hearing.hearingDate}${hearing.hearingTime ? ` at ${hearing.hearingTime}` : ''} (${hearing.court || caseData.court || ''}).`,
    type: 'hearing_reminder',
    caseId: caseData._id || caseData.id,
  });

exports.notifyCaseAssigned = (caseData, clientId, advocateName) =>
  create({
    recipientId: clientId,
    recipientRole: 'Client',
    title: 'Counsel Assigned',
    description: `Advocate ${advocateName || ''} linked your profile to case ${caseData.stNumber || ''}.`.trim(),
    type: 'case_assigned',
    caseId: caseData._id || caseData.id,
  });

exports.notifyCollaboratorAdded = (caseData, collaboratorId) =>
  create({
    recipientId: collaboratorId,
    recipientRole: 'Advocate',
    title: 'Added as Collaborator',
    description: `You were added as a collaborator on case ${caseData.stNumber || caseLabel(caseData)}.`,
    type: 'collaborator_added',
    caseId: caseData._id || caseData.id,
  });

exports.notifyEnquiry = (advocateId, enquiry) =>
  create({
    recipientId: advocateId,
    recipientRole: 'Advocate',
    title: 'New Enquiry',
    description: `${enquiry.name || 'Someone'} sent you an enquiry: ${(enquiry.message || '').slice(0, 120)}`,
    type: 'enquiry',
  });

exports.notifyProfileApproved = (advocateId) =>
  create({
    recipientId: advocateId,
    recipientRole: 'Advocate',
    title: 'Profile Approved',
    description: 'Your advocate profile has been approved. You can now receive clients.',
    type: 'profile_approved',
  });

exports.notifyProfileRejected = (advocateId, reason) =>
  create({
    recipientId: advocateId,
    recipientRole: 'Advocate',
    title: 'Profile Rejected',
    description: `Your advocate profile was rejected.${reason ? ` Reason: ${reason}` : ''}`,
    type: 'profile_rejected',
  });

// ─── Read-side (list / mark read) ────────────────────────────────────────────

exports.list = async (recipientId, { unread, page = 1, limit = 30 }) => {
  let results = await repo.notification.findForRecipient(recipientId);
  if (unread === 'true' || unread === true) results = results.filter(n => !n.isRead);

  const total = results.length;
  const unreadCount = await repo.notification.getUnreadCount(recipientId);
  const p = Number(page);
  const l = Number(limit);
  return { notifications: results.slice((p - 1) * l, p * l), unread_count: unreadCount, total };
};

exports.markRead = async (recipientId, notificationId) => {
  const notification = await repo.notification.findById(notificationId);
  if (!notification) throw ApiError.notFound('Notification not found');
  if (notification.recipientId !== recipientId) throw ApiError.forbidden();
  await repo.notification.markRead(notification._id || notification.id);
};

exports.markAllRead = (recipientId) => repo.notification.markAllRead(recipientId);
