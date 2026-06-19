const mongoose = require('mongoose');

const HearingSchema = new mongoose.Schema({
  _id: { type: String },
  caseId: { type: String, required: true },
  caseName: { type: String, default: '' },
  stNumber: { type: String, default: '' },
  court: { type: String, default: '' },
  hearingDate: { type: String, default: '' },
  hearingTime: { type: String, default: '' },
  purpose: { type: String, default: '' },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Adjourned'], default: 'Scheduled' },
  notes: { type: String, default: '' },
  advocateId: { type: String, required: true },
}, { timestamps: true });

HearingSchema.index({ caseId: 1 });
HearingSchema.index({ advocateId: 1 });
HearingSchema.index({ hearingDate: 1 });

module.exports = mongoose.model('Hearing', HearingSchema);
