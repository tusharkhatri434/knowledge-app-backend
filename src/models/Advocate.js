const mongoose = require('mongoose');

const AdvocateSchema = new mongoose.Schema({
  _id: { type: String },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  photo: { type: String, default: '' },
  email: { type: String, default: '' },
  registrationNumber: { type: String, default: '' },
  copNumber: { type: String, default: '' },
  barAssociation: { type: String, default: '' },
  court: { type: String, default: '' },
  practiceAreas: [{ type: String }],
  location: { type: String, default: '' },
  state: { type: String, default: '' },
  district: { type: String, default: '' },
  rating: { type: Number, default: 5.0 },
  experience: { type: Number, default: 1 },
  isApproved: { type: Boolean, default: false },
  rejectionReason: { type: String, default: '' },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
}, { timestamps: true });

AdvocateSchema.index({ mobile: 1 }, { unique: true });
AdvocateSchema.index({ state: 1, district: 1, location: 1 });
AdvocateSchema.index({ practiceAreas: 1 });
AdvocateSchema.index({ isApproved: 1 });

module.exports = mongoose.model('Advocate', AdvocateSchema);
