/**
 * Chat service — conversations and messages between an advocate and a client.
 *
 * A conversation is identified by its sorted participant set (+ optional case).
 * Sending a message persists it, updates the conversation summary/unread counts,
 * and pushes it live over Socket.IO to the conversation room and each
 * participant's profile room.
 */
const repo = require('../repository');
const socket = require('../realtime/socket');
const ApiError = require('../utils/ApiError');

const idOf = (doc) => doc._id || doc.id;

/** Resolve a profileId to a display participant ({ id, role, name }). */
async function resolveParticipant(profileId) {
  const advocate = await repo.advocate.findById(profileId);
  if (advocate) return { id: profileId, role: 'Advocate', name: advocate.name || 'Advocate' };
  const client = await repo.client.findById(profileId);
  if (client) return { id: profileId, role: 'Client', name: client.name || 'Client' };
  return { id: profileId, role: 'Unknown', name: 'Unknown' };
}

function assertMember(conversation, profileId) {
  if (!conversation.participantIds.includes(profileId)) throw ApiError.forbidden('Not a participant in this conversation');
}

/**
 * Start (or fetch) a conversation. Provide either a caseId (participants are
 * derived from the case's advocate + client) or an explicit participantId.
 */
exports.startConversation = async (user, { caseId, participantId }) => {
  const me = user.profileId;
  if (!me) throw ApiError.badRequest('Complete your profile before starting a chat');

  let otherId = participantId;
  let resolvedCaseId = caseId || null;

  if (caseId) {
    const c = await repo.case.findById(caseId);
    if (!c) throw ApiError.notFound('Case not found');
    const members = [c.advocateId, c.clientId].filter(Boolean);
    if (!members.includes(me)) throw ApiError.forbidden('You are not part of this case');
    otherId = members.find(id => id !== me);
    if (!otherId) throw ApiError.badRequest('This case has no counterpart to chat with yet');
  }

  if (!otherId) throw ApiError.badRequest('caseId or participantId is required');
  if (otherId === me) throw ApiError.badRequest('Cannot start a conversation with yourself');

  const participantIds = [me, otherId];
  const existing = await repo.chat.findConversationByParticipants(participantIds, resolvedCaseId);
  if (existing) return existing;

  const participants = await Promise.all(participantIds.map(resolveParticipant));
  return repo.chat.createConversation({ caseId: resolvedCaseId, participantIds, participants });
};

exports.listConversations = (user) => repo.chat.findConversationsForParticipant(user.profileId);

exports.getMessages = async (user, conversationId, opts) => {
  const conversation = await repo.chat.findConversationById(conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  assertMember(conversation, user.profileId);
  return repo.chat.findMessages(conversationId, opts);
};

exports.sendMessage = async (user, { conversationId, text, attachments }) => {
  if (!conversationId) throw ApiError.badRequest('conversationId is required');
  if (!text && !(attachments && attachments.length)) throw ApiError.badRequest('Message text or attachment is required');

  const conversation = await repo.chat.findConversationById(conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  assertMember(conversation, user.profileId);

  const sender = conversation.participants.find(p => p.id === user.profileId) || await resolveParticipant(user.profileId);
  const message = await repo.chat.createMessage({
    conversationId,
    senderId: user.profileId,
    senderRole: sender.role,
    senderName: sender.name,
    text: text || '',
    attachments: attachments || [],
  });

  const updatedConversation = await repo.chat.applyNewMessage(conversationId, message);

  // Live delivery: conversation room (open chat) + each participant's profile room (badges).
  socket.emitToConversation(conversationId, 'chat:message', message);
  conversation.participantIds
    .filter(pid => pid !== user.profileId)
    .forEach(pid => socket.emitToProfile(pid, 'chat:message', { ...message, conversation: updatedConversation }));

  return message;
};

exports.markRead = async (user, conversationId) => {
  const conversation = await repo.chat.findConversationById(conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  assertMember(conversation, user.profileId);
  await repo.chat.markMessagesRead(conversationId, user.profileId);
  await repo.chat.resetUnread(conversationId, user.profileId);
};
