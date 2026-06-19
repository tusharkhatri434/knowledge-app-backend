/**
 * Socket.IO real-time layer.
 *
 * Rooms:
 *   user:<userId>      — the auth user (token sub)
 *   profile:<profileId>— the advocate/client profile; app events target this
 *
 * Services emit through `emitToProfile` / `emitToUser`; both no-op safely if
 * the server hasn't been initialised (e.g. in unit tests).
 */
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const env = require('../config/env');
const logger = require('../utils/logger');

let io = null;

function init(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: env.cors.origin },
  });

  // Authenticate the handshake with the same JWT used for REST.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication token missing'));
    try {
      const payload = jwt.verify(token, env.jwt.secret);
      socket.user = { id: payload.sub, role: payload.role, profileId: payload.profileId, mobile: payload.mobile };
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, profileId } = socket.user;
    socket.join(`user:${id}`);
    if (profileId) socket.join(`profile:${profileId}`);
    logger.info(`[socket] connected ${socket.id} (user:${id} profile:${profileId || '-'})`);

    // Send a chat message over the socket. Delegates to the chat service so the
    // exact same path (persist → emit) is used as the REST endpoint.
    socket.on('chat:send', async (data, ack) => {
      try {
        const chatService = require('../services/chat.service');
        const message = await chatService.sendMessage(socket.user, {
          conversationId: data.conversationId,
          text: data.text,
          attachments: data.attachments,
        });
        if (typeof ack === 'function') ack({ success: true, message });
      } catch (err) {
        if (typeof ack === 'function') ack({ success: false, error: err.message });
      }
    });

    // Typing indicator relayed to the other participants of a conversation.
    socket.on('chat:typing', (data) => {
      if (!data?.conversationId) return;
      socket.to(`conversation:${data.conversationId}`).emit('chat:typing', {
        conversationId: data.conversationId,
        userId: socket.user.profileId,
      });
    });

    // Join a conversation room to receive typing/live updates for it.
    socket.on('chat:join', (conversationId) => {
      if (conversationId) socket.join(`conversation:${conversationId}`);
    });
    socket.on('chat:leave', (conversationId) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`[socket] disconnected ${socket.id}`);
    });
  });

  logger.info('[socket] Socket.IO initialised');
  return io;
}

function emitToProfile(profileId, event, payload) {
  if (io && profileId) io.to(`profile:${profileId}`).emit(event, payload);
}

function emitToUser(userId, event, payload) {
  if (io && userId) io.to(`user:${userId}`).emit(event, payload);
}

function emitToConversation(conversationId, event, payload) {
  if (io && conversationId) io.to(`conversation:${conversationId}`).emit(event, payload);
}

module.exports = { init, emitToProfile, emitToUser, emitToConversation, getIO: () => io };
