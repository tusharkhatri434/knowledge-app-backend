const asyncHandler = require('../utils/asyncHandler');
const { ok, raw } = require('../utils/ApiResponse');
const authService = require('../services/auth.service');

exports.sendOtp = asyncHandler(async (req, res) => {
  const result = authService.sendOtp(req.body.phone);
  ok(res, result);
});

exports.verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyOtp(req.body.transaction_id, req.body.otp, req.body.phone);
  ok(res, result);
});

exports.selectRole = asyncHandler(async (req, res) => {
  const result = await authService.selectRole(req.user.mobile, req.body.role);
  ok(res, result);
});

exports.refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refresh_token);
  raw(res, result);
});

exports.logout = asyncHandler(async (req, res) => {
  authService.logout(req.body.refresh_token);
  ok(res);
});
