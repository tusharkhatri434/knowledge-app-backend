const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('../utils/ApiResponse');
const advocateService = require('../services/advocate.service');

exports.getProfile = asyncHandler(async (req, res) => {
  const profile = await advocateService.getProfile(req.user.profileId);
  ok(res, { profile });
});

exports.createProfile = asyncHandler(async (req, res) => {
  const profile = await advocateService.createProfile(req.user, req.body);
  created(res, { profile });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const profile = await advocateService.updateProfile(req.user, req.body);
  ok(res, { profile });
});

exports.uploadPhoto = asyncHandler(async (_req, res) => {
  ok(res, { photo_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200' });
});
