const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  _id: { type: String },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, default: '' },
  photo: { type: String, default: '' },
  legalInterest: { type: String, default: '' },
  emergencyContact: { type: String, default: '' },
  state: { type: String, default: '' },
  district: { type: String, default: '' },
}, { timestamps: true });

ClientSchema.index({ mobile: 1 }, { unique: true });

module.exports = mongoose.model('Client', ClientSchema);
