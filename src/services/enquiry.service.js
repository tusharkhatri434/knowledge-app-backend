/**
 * Enquiry service — public enquiry intake + advocate-side management.
 * Notifies the target advocate when a new enquiry arrives.
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

const idOf = (doc) => doc._id || doc.id;
const VALID_STATUS = ['pending', 'responded', 'dismissed'];

exports.create = async ({ advocate_id, name, phone, message }) => {
  if (!advocate_id || !message) throw ApiError.badRequest('advocate_id and message are required');
  const enquiry = await repo.enquiry.create({
    advocateId: advocate_id,
    name: name || 'Anonymous',
    phone: phone || '',
    message,
    status: 'pending',
  });
  await notificationService.notifyEnquiry(advocate_id, enquiry);
  return idOf(enquiry);
};

exports.list = async (advocateId, { status, page = 1, limit = 20 }) => {
  const results = await repo.enquiry.find({ advocateId, ...(status && { status }) });
  const total = results.length;
  const p = Number(page);
  const l = Number(limit);
  return { enquiries: results.slice((p - 1) * l, p * l), total };
};

exports.updateStatus = async (user, enquiryId, status) => {
  const enquiry = await repo.enquiry.findById(enquiryId);
  if (!enquiry) throw ApiError.notFound('Enquiry not found');
  if (enquiry.advocateId !== user.profileId) throw ApiError.forbidden();
  if (!VALID_STATUS.includes(status)) throw ApiError.badRequest('status must be pending, responded, or dismissed');
  await repo.enquiry.update(idOf(enquiry), { status });
};
