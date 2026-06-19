const asyncHandler = require('../utils/asyncHandler');
const { ok, created, raw } = require('../utils/ApiResponse');
const caseService = require('../services/case.service');

exports.create = asyncHandler(async (req, res) => {
  const newCase = await caseService.create(req.user, req.body);
  created(res, { case: newCase });
});

exports.list = asyncHandler(async (req, res) => {
  const result = await caseService.list(req.user.profileId, req.query);
  raw(res, result);
});

exports.getById = asyncHandler(async (req, res) => {
  const caseData = await caseService.getById(req.user, req.params.caseId);
  raw(res, { case: caseData });
});

exports.update = asyncHandler(async (req, res) => {
  const updated = await caseService.update(req.user, req.params.caseId, req.body);
  ok(res, { case: updated });
});

exports.remove = asyncHandler(async (req, res) => {
  await caseService.remove(req.user, req.params.caseId);
  ok(res);
});

exports.assignClient = asyncHandler(async (req, res) => {
  const result = await caseService.assignClient(req.user, req.params.caseId, req.body.phone);
  ok(res, result);
});

exports.unassignClient = asyncHandler(async (req, res) => {
  await caseService.unassignClient(req.user, req.params.caseId);
  ok(res);
});

exports.addHearing = asyncHandler(async (req, res) => {
  const hearing = await caseService.addHearing(req.user, req.params.caseId, req.body);
  created(res, { hearing });
});

exports.listHearings = asyncHandler(async (req, res) => {
  const hearings = await caseService.listHearings(req.user, req.params.caseId);
  raw(res, { hearings });
});

exports.addCollaborator = asyncHandler(async (req, res) => {
  const collaborator = await caseService.addCollaborator(req.user, req.params.caseId, req.body.advocate_phone);
  ok(res, { collaborator });
});

exports.listCollaborators = asyncHandler(async (req, res) => {
  const collaborators = await caseService.listCollaborators(req.params.caseId);
  raw(res, { collaborators });
});

exports.removeCollaborator = asyncHandler(async (req, res) => {
  await caseService.removeCollaborator(req.user, req.params.caseId, req.params.advocateId);
  ok(res);
});

exports.addNote = asyncHandler(async (req, res) => {
  const note = await caseService.addNote(req.user, req.params.caseId, req.body.note);
  created(res, { note });
});

exports.listNotes = asyncHandler(async (req, res) => {
  const notes = await caseService.listNotes(req.user, req.params.caseId);
  raw(res, { notes });
});

exports.generateDocument = asyncHandler(async (req, res) => {
  const document = await caseService.generateDocument(req.params.caseId, req.body.template);
  created(res, { document });
});

exports.listDocuments = asyncHandler(async (req, res) => {
  const documents = await caseService.listDocuments(req.user, req.params.caseId);
  raw(res, { documents });
});
