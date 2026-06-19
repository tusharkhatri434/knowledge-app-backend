const mongoose = require('mongoose');

const EnquirySchema = new mongoose.Schema({
  _id: { type: String },
  advocateId: { type: String, required: true },
  name: { type: String, default: 'Anonymous' },
  phone: { type: String, default: '' },
  message: { type: String, required: true },
  status: { type: String, enum: ['pending', 'responded', 'dismissed'], default: 'pending' },
}, { timestamps: true });

EnquirySchema.index({ advocateId: 1 });
EnquirySchema.index({ status: 1 });

module.exports = mongoose.model('Enquiry', EnquirySchema);
