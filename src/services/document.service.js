/**
 * Document service — resolves a generated document across cases and issues a
 * (mock) short-lived signed download URL, enforcing case-level access.
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

exports.getDownloadUrl = async (user, documentId) => {
  const found = await repo.case.findDocument(documentId);
  if (!found) throw ApiError.notFound('Document not found');

  const { doc, caseData } = found;
  const isAdvocate = user.role === 'Advocate' &&
    (caseData.advocateId === user.profileId || (caseData.collaboratorIds || []).includes(user.profileId));
  const isClient = user.role === 'Client' && caseData.clientId === user.profileId;
  if (!isAdvocate && !isClient) throw ApiError.forbidden('Access denied');

  return {
    download_url: `${doc.file_url}?token=mock-signed-token-${Date.now()}`,
    expires_in: 300,
  };
};
