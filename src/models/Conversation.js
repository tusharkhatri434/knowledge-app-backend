const mongoose = require('mongoose');

const ParticipantSchema = new mongoose.Schema({
  id: String,        // profileId (advocateId / clientId)
  role: String,      // 'Advocate' | 'Client'
  name: String,
}, { _id: false });

const ConversationSchema = new mongoose.Schema({
  _id: { type: String },
  caseId: { type: String, default: null },
  participantIds: [{ type: String }],
  participants: [ParticipantSchema],
  lastMessage: {
    text: { type: String, default: '' },
    senderId: { type: String, default: '' },
    createdAt: { type: Date, default: null },
  },
  lastMessageAt: { type: Date, default: null },
  // unread counts keyed by participant profileId
  unread: { type: Map, of: Number, default: {} },
}, { timestamps: true });

ConversationSchema.index({ participantIds: 1 });
ConversationSchema.index({ caseId: 1 });
ConversationSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('Conversation', ConversationSchema);
