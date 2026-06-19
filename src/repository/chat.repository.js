/**
 * Chat repository — conversations and messages.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 *
 * `unread` is stored as a Mongoose Map in Mongo and a plain object in memory;
 * helpers below normalize reads to a plain object so callers don't care.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Conversation, Message } = require('../models');
const mem = require('../db');

const unreadToObject = (u) => {
  if (!u) return {};
  if (u instanceof Map) return Object.fromEntries(u);
  return { ...u };
};

// ─── Conversations ─────────────────────────────────────────────────────────

exports.findConversationById = async (id) => {
  if (isMongoConnected()) return Conversation.findOne({ _id: id }).lean();
  return mem.conversations.find(c => c.id === id);
};

/** A conversation between exactly these participants for the given case (or no case). */
exports.findConversationByParticipants = async (participantIds, caseId = null) => {
  const sorted = [...participantIds].sort();
  if (isMongoConnected()) {
    return Conversation.findOne({
      caseId: caseId || null,
      participantIds: { $all: sorted, $size: sorted.length },
    }).lean();
  }
  return mem.conversations.find(c =>
    (c.caseId || null) === (caseId || null) &&
    c.participantIds.length === sorted.length &&
    [...c.participantIds].sort().every((v, i) => v === sorted[i])
  );
};

exports.findConversationsForParticipant = async (participantId) => {
  if (isMongoConnected()) {
    return Conversation.find({ participantIds: participantId }).sort({ lastMessageAt: -1 }).lean();
  }
  return [...mem.conversations]
    .filter(c => c.participantIds.includes(participantId))
    .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0));
};

exports.createConversation = async (data) => {
  const id = newId('conv');
  const base = { caseId: data.caseId || null, unread: {}, lastMessage: { text: '', senderId: '', createdAt: null }, lastMessageAt: null, ...data };
  if (isMongoConnected()) {
    const doc = await Conversation.create({ _id: id, ...base });
    return doc.toObject();
  }
  const conv = { id, ...base };
  mem.conversations.push(conv);
  return conv;
};

exports.updateConversation = async (id, fields) => {
  if (isMongoConnected()) {
    return Conversation.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.conversations.findIndex(c => c.id === id);
  if (idx === -1) return null;
  mem.conversations[idx] = { ...mem.conversations[idx], ...fields };
  return mem.conversations[idx];
};

/** Recompute lastMessage + bump unread for every participant except the sender. */
exports.applyNewMessage = async (conversationId, message) => {
  const last = { text: message.text, senderId: message.senderId, createdAt: message.createdAt || new Date() };
  if (isMongoConnected()) {
    const conv = await Conversation.findOne({ _id: conversationId });
    if (!conv) return null;
    conv.lastMessage = last;
    conv.lastMessageAt = last.createdAt;
    conv.participantIds.forEach((pid) => {
      if (pid !== message.senderId) conv.unread.set(pid, (conv.unread.get(pid) || 0) + 1);
    });
    await conv.save();
    return conv.toObject();
  }
  const idx = mem.conversations.findIndex(c => c.id === conversationId);
  if (idx === -1) return null;
  const conv = mem.conversations[idx];
  conv.lastMessage = last;
  conv.lastMessageAt = last.createdAt;
  conv.unread = unreadToObject(conv.unread);
  conv.participantIds.forEach((pid) => {
    if (pid !== message.senderId) conv.unread[pid] = (conv.unread[pid] || 0) + 1;
  });
  return conv;
};

exports.resetUnread = async (conversationId, participantId) => {
  if (isMongoConnected()) {
    return Conversation.findOneAndUpdate(
      { _id: conversationId },
      { $set: { [`unread.${participantId}`]: 0 } },
      { new: true, lean: true }
    );
  }
  const idx = mem.conversations.findIndex(c => c.id === conversationId);
  if (idx === -1) return null;
  mem.conversations[idx].unread = unreadToObject(mem.conversations[idx].unread);
  mem.conversations[idx].unread[participantId] = 0;
  return mem.conversations[idx];
};

// ─── Messages ──────────────────────────────────────────────────────────────

exports.createMessage = async (data) => {
  const id = newId('msg');
  const payload = { readBy: [data.senderId], attachments: [], createdAt: new Date(), ...data };
  if (isMongoConnected()) {
    const doc = await Message.create({ _id: id, ...payload });
    return doc.toObject();
  }
  const msg = { id, ...payload };
  mem.messages.push(msg);
  return msg;
};

exports.findMessages = async (conversationId, { before, limit = 50 } = {}) => {
  if (isMongoConnected()) {
    const query = { conversationId };
    if (before) query.createdAt = { $lt: new Date(before) };
    const docs = await Message.find(query).sort({ createdAt: -1 }).limit(Number(limit)).lean();
    return docs.reverse();
  }
  let msgs = mem.messages.filter(m => m.conversationId === conversationId);
  if (before) msgs = msgs.filter(m => new Date(m.createdAt) < new Date(before));
  msgs = msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return msgs.slice(-Number(limit));
};

exports.markMessagesRead = async (conversationId, participantId) => {
  if (isMongoConnected()) {
    return Message.updateMany(
      { conversationId, readBy: { $ne: participantId } },
      { $addToSet: { readBy: participantId } }
    );
  }
  mem.messages.forEach(m => {
    if (m.conversationId === conversationId && !m.readBy.includes(participantId)) m.readBy.push(participantId);
  });
};

exports.unreadToObject = unreadToObject;
