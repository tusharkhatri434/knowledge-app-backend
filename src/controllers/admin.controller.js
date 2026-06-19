const asyncHandler = require('../utils/asyncHandler');
const { ok, raw } = require('../utils/ApiResponse');
const adminService = require('../services/admin.service');

exports.getPendingProfiles = asyncHandler(async (req, res) => {
  const result = await adminService.getPendingProfiles(req.query);
  raw(res, result);
});

exports.approveProfile = asyncHandler(async (req, res) => {
  await adminService.approveProfile(req.params.advocateId);
  ok(res);
});

exports.rejectProfile = asyncHandler(async (req, res) => {
  await adminService.rejectProfile(req.params.advocateId, req.body.reason);
  ok(res);
});

exports.revokeProfile = asyncHandler(async (req, res) => {
  await adminService.revokeProfile(req.params.advocateId);
  ok(res);
});

exports.listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  raw(res, result);
});

exports.deactivateUser = asyncHandler(async (req, res) => {
  await adminService.setUserActive(req.params.userId, false);
  ok(res);
});

exports.reactivateUser = asyncHandler(async (req, res) => {
  await adminService.setUserActive(req.params.userId, true);
  ok(res);
});

exports.getStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getStats();
  raw(res, stats);
});
