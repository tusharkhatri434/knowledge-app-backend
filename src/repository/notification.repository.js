/**
 * Notification repository — in-app notifications per recipient.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Notification } = require('../models');
const mem = require('../db');

exports.create = async (data) => {
  const id = newId('notif');
  const now = new Date().toISOString();
  const payload = { timestamp: now, createdAt: now, isRead: false, ...data };
  if (isMongoConnected()) {
    const doc = await Notification.create({ _id: id, ...payload });
    return doc.toObject();
  }
  const notif = { id, ...payload };
  mem.notifications.push(notif);
  return notif;
};

exports.findForRecipient = async (recipientId) => {
  if (isMongoConnected()) {
    return Notification.find({ recipientId }).sort({ createdAt: -1 }).lean();
  }
  return [...mem.notifications]
    .filter(n => n.recipientId === recipientId)
    .sort((a, b) => new Date(b.createdAt || b.timestamp) - new Date(a.createdAt || a.timestamp));
};

exports.getUnreadCount = async (recipientId) => {
  if (isMongoConnected()) return Notification.countDocuments({ recipientId, isRead: false });
  return mem.notifications.filter(n => n.recipientId === recipientId && !n.isRead).length;
};

exports.findById = async (id) => {
  if (isMongoConnected()) return Notification.findOne({ _id: id }).lean();
  return mem.notifications.find(n => n.id === id);
};

exports.markRead = async (id) => {
  if (isMongoConnected()) return Notification.findOneAndUpdate({ _id: id }, { $set: { isRead: true } }, { new: true, lean: true });
  const idx = mem.notifications.findIndex(n => n.id === id);
  if (idx !== -1) mem.notifications[idx].isRead = true;
  return mem.notifications[idx];
};

exports.markAllRead = async (recipientId) => {
  if (isMongoConnected()) return Notification.updateMany({ recipientId }, { $set: { isRead: true } });
  mem.notifications.forEach(n => { if (n.recipientId === recipientId) n.isRead = true; });
};
