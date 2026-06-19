const asyncHandler = require('../utils/asyncHandler');
const { ok, created, raw } = require('../utils/ApiResponse');
const chatService = require('../services/chat.service');

exports.startConversation = asyncHandler(async (req, res) => {
  const conversation = await chatService.startConversation(req.user, {
    caseId: req.body.caseId || req.body.case_id,
    participantId: req.body.participantId || req.body.participant_id,
  });
  created(res, { conversation });
});

exports.listConversations = asyncHandler(async (req, res) => {
  const conversations = await chatService.listConversations(req.user);
  raw(res, { conversations });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const messages = await chatService.getMessages(req.user, req.params.conversationId, {
    before: req.query.before,
    limit: req.query.limit,
  });
  raw(res, { messages });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const message = await chatService.sendMessage(req.user, {
    conversationId: req.params.conversationId,
    text: req.body.text,
    attachments: req.body.attachments,
  });
  created(res, { message });
});

exports.markRead = asyncHandler(async (req, res) => {
  await chatService.markRead(req.user, req.params.conversationId);
  ok(res);
});
