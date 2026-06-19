const mongoose = require('mongoose');

const FcmTokenSchema = new mongoose.Schema({
  _id: { type: String },
  userId: { type: String, required: true },
  token: { type: String, required: true },
  platform: { type: String, enum: ['android', 'ios', 'unknown'], default: 'unknown' },
}, { timestamps: true });

FcmTokenSchema.index({ userId: 1 });
FcmTokenSchema.index({ token: 1 }, { unique: true });

module.exports = mongoose.model('FcmToken', FcmTokenSchema);
