const asyncHandler = require('../utils/asyncHandler');
const { raw } = require('../utils/ApiResponse');
const lawyerService = require('../services/lawyer.service');

exports.list = asyncHandler(async (req, res) => {
  const result = await lawyerService.list(req.query);
  raw(res, result);
});

exports.getById = asyncHandler(async (req, res) => {
  const lawyer = await lawyerService.getById(req.params.advocateId);
  raw(res, { lawyer });
});
