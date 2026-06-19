/**
 * Case service — CRUD plus the case sub-resources (hearings, collaborators,
 * notes, documents). Owns the authorization rules and fires notifications on
 * the events clients care about (hearing scheduled, client/collaborator linked).
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

const idOf = (doc) => doc._id || doc.id;

/** Throw unless the caller may view this case (owner, collaborator, or its client). */
function assertViewAccess(caseData, user) {
  const isAdvocate = user.role === 'Advocate' &&
    (caseData.advocateId === user.profileId || (caseData.collaboratorIds || []).includes(user.profileId));
  const isClient = user.role === 'Client' && caseData.clientId === user.profileId;
  if (!isAdvocate && !isClient) throw ApiError.forbidden('Access denied');
}

function assertOwner(caseData, user, message = 'Access denied') {
  if (caseData.advocateId !== user.profileId) throw ApiError.forbidden(message);
}

async function getOwnedCaseOr404(caseId) {
  const c = await repo.case.findById(caseId);
  if (!c) throw ApiError.notFound('Case not found');
  return c;
}

exports.create = async (user, body) => {
  const advocateId = user.profileId;
  if (!advocateId) throw ApiError.badRequest('Advocate profile not found. Complete registration first.');

  const {
    client_name, client_phone, fir_number, st_number, section_and_act, victim_name,
    advocate_case_id, opponent_party, court_name, case_description, status,
    plaintiff, defendants, policeStation, acts, cnrNumber, stNumber,
  } = body;

  const data = {
    stNumber: stNumber || st_number || '',
    cnrNumber: cnrNumber || fir_number || '',
    court: court_name || '',
    policeStation: policeStation || '',
    acts: acts || (section_and_act ? [section_and_act] : []),
    plaintiff: plaintiff || client_name || victim_name || '',
    defendants: Array.isArray(defendants) ? defendants : (opponent_party ? [opponent_party] : []),
    hearingDate: '',
    smsNumber: client_phone || '',
    clientId: null,
    advocateId,
    status: status || 'Active',
    collaboratorIds: [],
    notes: [],
    documents: [],
    description: case_description || '',
    advocateCaseId: advocate_case_id || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false,
  };

  if (client_phone) {
    const existingClient = await repo.client.findByMobile(client_phone);
    if (existingClient) data.clientId = idOf(existingClient);
  }

  return repo.case.create(data);
};

exports.list = async (advocateId, { status, search, page = 1, limit = 20 }) => {
  let results = await repo.case.find({ advocateId });

  if (status) results = results.filter(c => (c.status || '').toLowerCase() === status.toLowerCase());
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(c =>
      (c.stNumber || '').toLowerCase().includes(q) ||
      (c.cnrNumber || '').toLowerCase().includes(q) ||
      (c.plaintiff || '').toLowerCase().includes(q) ||
      (c.court || '').toLowerCase().includes(q)
    );
  }

  const total = results.length;
  const p = Number(page);
  const l = Number(limit);
  return { cases: results.slice((p - 1) * l, p * l), total, page: p, pages: Math.ceil(total / l) };
};

exports.getById = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertViewAccess(c, user);
  return { ...c, id: idOf(c) };
};

exports.update = async (user, caseId, body) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user, 'Only the case owner can update it');

  const allowed = ['stNumber', 'cnrNumber', 'court', 'policeStation', 'acts', 'plaintiff', 'defendants', 'hearingDate', 'smsNumber', 'status', 'description', 'advocateCaseId'];
  const updates = {};
  for (const key of allowed) if (body[key] !== undefined) updates[key] = body[key];
  if (body.court_name) updates.court = body.court_name;
  if (body.case_description) updates.description = body.case_description;

  return repo.case.update(idOf(c), updates);
};

exports.remove = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user, 'Only the case owner can delete it');
  await repo.case.softDelete(idOf(c));
};

exports.assignClient = async (user, caseId, phone) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user);
  const client = await repo.client.findByMobile(phone);
  if (!client) throw ApiError.notFound('No registered client with that phone number');

  const clientId = idOf(client);
  const updated = await repo.case.update(idOf(c), { clientId });
  const advocate = await repo.advocate.findById(c.advocateId);
  await notificationService.notifyCaseAssigned(updated || c, clientId, advocate && advocate.name);
  return { client_registered: true, client_id: clientId };
};

exports.unassignClient = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user);
  await repo.case.update(idOf(c), { clientId: null });
};

exports.addHearing = async (user, caseId, body) => {
  const c = await getOwnedCaseOr404(caseId);
  const { date, hearing_date, hearing_time, status, notes, purpose, court } = body;
  const hearingDate = date || hearing_date || '';

  const hearing = await repo.hearing.create({
    caseId: idOf(c),
    caseName: `${c.plaintiff} vs ${(c.defendants || []).join(', ')}`,
    stNumber: c.stNumber,
    court: court || c.court,
    hearingDate,
    hearingTime: hearing_time || '',
    purpose: purpose || notes || '',
    status: status || 'Scheduled',
    notes: notes || '',
    advocateId: user.profileId,
    createdAt: new Date().toISOString(),
  });

  if (hearingDate) await repo.case.update(idOf(c), { hearingDate });

  const advocate = await repo.advocate.findById(c.advocateId);
  await notificationService.notifyHearingScheduled(c, hearing);
  await notificationService.notifyClientHearingScheduled(c, hearing, advocate && advocate.name);

  return hearing;
};

exports.listHearings = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertViewAccess(c, user);
  return repo.hearing.findForCase(idOf(c));
};

exports.addCollaborator = async (user, caseId, advocatePhone) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user);
  const collaborator = await repo.advocate.findByMobile(advocatePhone);
  if (!collaborator) throw ApiError.notFound('No advocate found with that phone number');

  await repo.case.addCollaborator(idOf(c), idOf(collaborator));
  await notificationService.notifyCollaboratorAdded(c, idOf(collaborator));
  return collaborator;
};

exports.listCollaborators = async (caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  const collaborators = await Promise.all((c.collaboratorIds || []).map(id => repo.advocate.findById(id)));
  return collaborators.filter(Boolean);
};

exports.removeCollaborator = async (user, caseId, advocateId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertOwner(c, user);
  await repo.case.removeCollaborator(idOf(c), advocateId);
};

function assertParticipant(caseData, user) {
  const isParticipant = caseData.advocateId === user.profileId || (caseData.collaboratorIds || []).includes(user.profileId);
  if (!isParticipant) throw ApiError.forbidden('Access denied');
}

exports.addNote = async (user, caseId, noteText) => {
  const c = await getOwnedCaseOr404(caseId);
  assertParticipant(c, user);
  const advocate = await repo.advocate.findById(user.profileId);
  const note = {
    id: repo.newId('note'),
    caseId: idOf(c),
    authorId: user.profileId,
    authorName: advocate ? (advocate.name || 'Advocate') : 'Advocate',
    note: noteText || '',
    createdAt: new Date().toISOString(),
  };
  await repo.case.pushNote(idOf(c), note);
  return note;
};

exports.listNotes = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertParticipant(c, user);
  return c.notes || [];
};

const VALID_TEMPLATES = ['gate_pass', 'exemption', 'summoning', 'vakalatnama', 'bail'];

exports.generateDocument = async (caseId, template) => {
  const c = await getOwnedCaseOr404(caseId);
  if (!VALID_TEMPLATES.includes(template)) throw ApiError.badRequest('Invalid template type');
  const doc = {
    id: repo.newId('doc'),
    caseId: idOf(c),
    template,
    file_url: `https://cdn.example.com/docs/${template}_${Date.now()}.pdf`,
    generatedAt: new Date().toISOString(),
  };
  await repo.case.pushDocument(idOf(c), doc);
  return doc;
};

exports.listDocuments = async (user, caseId) => {
  const c = await getOwnedCaseOr404(caseId);
  assertViewAccess(c, user);
  return c.documents || [];
};
