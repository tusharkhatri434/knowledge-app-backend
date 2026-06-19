const asyncHandler = require('../utils/asyncHandler');
const { ok, raw } = require('../utils/ApiResponse');
const hearingService = require('../services/hearing.service');

exports.update = asyncHandler(async (req, res) => {
  const hearing = await hearingService.update(req.params.hearingId, req.body);
  ok(res, { hearing });
});

exports.remove = asyncHandler(async (req, res) => {
  await hearingService.remove(req.params.hearingId);
  ok(res);
});

exports.listForAdvocate = asyncHandler(async (req, res) => {
  const hearings = await hearingService.listForAdvocate(req.params.advocateId);
  raw(res, { hearings });
});
