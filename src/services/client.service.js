/**
 * Client service — client profile + the client's own case views (enriched with
 * advocate details and the next hearing date).
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

exports.createProfile = async (user, body) => {
  const { name, email, legal_interest, emergency_contact, phone } = body;
  if (!name) throw ApiError.badRequest('name is required');

  const mobile = phone || user.mobile;
  const existing = await repo.client.findByMobile(mobile);

  if (existing) {
    const existingId = existing._id || existing.id;
    const updated = await repo.client.update(existingId, {
      ...(name && { name }),
      ...(email && { email }),
      ...(legal_interest && { legalInterest: legal_interest }),
      ...(emergency_contact && { emergencyContact: emergency_contact }),
    });
    await repo.user.upsert(mobile, { name, profileId: existingId, isRegistered: true, role: 'Client' });
    return updated;
  }

  const newClient = await repo.client.upsertByMobile(mobile, {
    name,
    email: email || '',
    legalInterest: legal_interest || '',
    emergencyContact: emergency_contact || '',
    photo: '',
    createdAt: new Date().toISOString(),
  });

  const newId = newClient._id || newClient.id;
  await repo.user.upsert(mobile, { name, profileId: newId, isRegistered: true, role: 'Client' });
  return newClient;
};

exports.getProfile = async (clientId) => {
  const client = await repo.client.findById(clientId);
  if (!client) throw ApiError.notFound('Client profile not found');
  return client;
};

exports.updateProfile = async (user, body) => {
  const { name, email, legal_interest, emergency_contact } = body;
  const updates = {
    ...(name && { name }),
    ...(email && { email }),
    ...(legal_interest && { legalInterest: legal_interest }),
    ...(emergency_contact && { emergencyContact: emergency_contact }),
  };
  const updated = await repo.client.update(user.profileId, updates);
  if (!updated) throw ApiError.notFound('Client profile not found');
  if (name) await repo.user.upsert(user.mobile, { name });
  return updated;
};

const advocateSummary = (a) => (a ? { name: a.name, phone: a.mobile, photo: a.photo } : null);

exports.getCases = async (clientId) => {
  const cases = await repo.case.find({ clientId });
  return Promise.all(cases.map(async (c) => {
    const advocate = await repo.advocate.findById(c.advocateId);
    const hearings = await repo.hearing.findForCase(c._id || c.id);
    const nextHearing = hearings.sort((a, b) => new Date(a.hearingDate) - new Date(b.hearingDate))[0];
    return {
      ...c,
      next_hearing: nextHearing ? nextHearing.hearingDate : c.hearingDate,
      advocate: advocateSummary(advocate),
    };
  }));
};

exports.getCaseById = async (clientId, caseId) => {
  const c = await repo.case.findById(caseId);
  if (!c) throw ApiError.notFound('Case not found');
  if (c.clientId !== clientId) throw ApiError.forbidden();
  const advocate = await repo.advocate.findById(c.advocateId);
  return { ...c, advocate: advocateSummary(advocate) };
};
