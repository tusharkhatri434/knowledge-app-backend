const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  id: String,
  caseId: String,
  authorId: String,
  authorName: String,
  note: String,
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const DocumentSchema = new mongoose.Schema({
  id: String,
  caseId: String,
  template: String,
  file_url: String,
  generatedAt: { type: Date, default: Date.now },
}, { _id: false });

const CaseSchema = new mongoose.Schema({
  _id: { type: String },
  stNumber: { type: String, default: '' },
  cnrNumber: { type: String, default: '' },
  court: { type: String, default: '' },
  policeStation: { type: String, default: '' },
  acts: [{ type: String }],
  plaintiff: { type: String, default: '' },
  defendants: [{ type: String }],
  hearingDate: { type: String, default: '' },
  smsNumber: { type: String, default: '' },
  clientId: { type: String, default: null },
  advocateId: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Closed'], default: 'Active' },
  collaboratorIds: [{ type: String }],
  notes: [NoteSchema],
  documents: [DocumentSchema],
  description: { type: String, default: '' },
  advocateCaseId: { type: String, default: '' },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

CaseSchema.index({ advocateId: 1 });
CaseSchema.index({ clientId: 1 });
CaseSchema.index({ collaboratorIds: 1 });
CaseSchema.index({ status: 1 });
CaseSchema.index({ stNumber: 1 });
CaseSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Case', CaseSchema);
