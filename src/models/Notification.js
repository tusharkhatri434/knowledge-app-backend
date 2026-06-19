const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  _id: { type: String },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  body: { type: String, default: '' },
  timestamp: { type: String, default: () => new Date().toISOString() },
  isRead: { type: Boolean, default: false },
  recipientId: { type: String, required: true },
  recipientRole: { type: String, default: '' },
  type: {
    type: String,
    enum: ['hearing_reminder', 'case_assigned', 'hearing_updated', 'enquiry', 'profile_approved', 'profile_rejected', 'collaborator_added', 'system'],
    default: 'system',
  },
  caseId: { type: String, default: null },
}, { timestamps: true });

NotificationSchema.index({ recipientId: 1, isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
