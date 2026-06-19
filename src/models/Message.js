const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  _id: { type: String },
  conversationId: { type: String, required: true },
  senderId: { type: String, required: true },
  senderRole: { type: String, default: '' },
  senderName: { type: String, default: '' },
  text: { type: String, default: '' },
  attachments: [{ type: String }],
  readBy: [{ type: String }],
}, { timestamps: true });

MessageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', MessageSchema);
