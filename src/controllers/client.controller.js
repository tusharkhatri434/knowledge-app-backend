const asyncHandler = require('../utils/asyncHandler');
const { ok, created, raw } = require('../utils/ApiResponse');
const clientService = require('../services/client.service');

exports.createProfile = asyncHandler(async (req, res) => {
  const profile = await clientService.createProfile(req.user, req.body);
  created(res, { profile });
});

exports.getProfile = asyncHandler(async (req, res) => {
  const profile = await clientService.getProfile(req.user.profileId);
  ok(res, { profile });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const profile = await clientService.updateProfile(req.user, req.body);
  ok(res, { profile });
});

exports.getCases = asyncHandler(async (req, res) => {
  const cases = await clientService.getCases(req.user.profileId);
  raw(res, { cases });
});

exports.getCaseById = asyncHandler(async (req, res) => {
  const caseData = await clientService.getCaseById(req.user.profileId, req.params.caseId);
  raw(res, { case: caseData });
});
