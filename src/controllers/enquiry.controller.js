const asyncHandler = require('../utils/asyncHandler');
const { ok, created, raw } = require('../utils/ApiResponse');
const enquiryService = require('../services/enquiry.service');

exports.create = asyncHandler(async (req, res) => {
  const enquiryId = await enquiryService.create(req.body);
  created(res, { enquiry_id: enquiryId });
});

exports.list = asyncHandler(async (req, res) => {
  const result = await enquiryService.list(req.user.profileId, req.query);
  raw(res, result);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  await enquiryService.updateStatus(req.user, req.params.enquiryId, req.body.status);
  ok(res);
});
