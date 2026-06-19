const asyncHandler = require('../utils/asyncHandler');
const { ok, raw } = require('../utils/ApiResponse');
const notificationService = require('../services/notification.service');

exports.list = asyncHandler(async (req, res) => {
  const result = await notificationService.list(req.user.profileId, req.query);
  raw(res, result);
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user.profileId);
  ok(res);
});

exports.markRead = asyncHandler(async (req, res) => {
  await notificationService.markRead(req.user.profileId, req.params.notificationId);
  ok(res);
});
