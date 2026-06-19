const express = require('express');
const { verifyToken } = require('../middlewares/auth');
const chatController = require('../controllers/chat.controller');

const router = express.Router();

// Advocate or Client — both participate in chats.
router.post('/conversations', verifyToken, chatController.startConversation);
router.get('/conversations', verifyToken, chatController.listConversations);
router.get('/conversations/:conversationId/messages', verifyToken, chatController.getMessages);
router.post('/conversations/:conversationId/messages', verifyToken, chatController.sendMessage);
router.put('/conversations/:conversationId/read', verifyToken, chatController.markRead);

module.exports = router;
