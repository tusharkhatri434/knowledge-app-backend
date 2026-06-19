const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/ApiResponse');
const fcmService = require('../services/fcm.service');

exports.registerToken = asyncHandler(async (req, res) => {
  const userId = req.user.id || req.user._id || req.tokenPayload?.sub;
  await fcmService.registerToken(userId, req.body.token, req.body.platform);
  ok(res);
});

exports.removeToken = asyncHandler(async (req, res) => {
  await fcmService.removeToken(req.body.token);
  ok(res);
});
