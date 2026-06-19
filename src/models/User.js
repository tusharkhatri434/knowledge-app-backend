const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  _id: { type: String },
  mobile: { type: String, required: true },
  role: { type: String, enum: ['Advocate', 'Client', 'Admin', null], default: null },
  profileId: { type: String, default: null },
  name: { type: String, default: null },
  isRegistered: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

UserSchema.index({ mobile: 1 }, { unique: true });
UserSchema.index({ role: 1 });

module.exports = mongoose.model('User', UserSchema);
