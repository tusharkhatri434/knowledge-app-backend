const asyncHandler = require('../utils/asyncHandler');
const { raw } = require('../utils/ApiResponse');
const documentService = require('../services/document.service');

exports.download = asyncHandler(async (req, res) => {
  const result = await documentService.getDownloadUrl(req.user, req.params.documentId);
  raw(res, result);
});
