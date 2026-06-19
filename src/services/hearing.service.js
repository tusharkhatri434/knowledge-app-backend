/**
 * Hearing service — update/delete an existing hearing and list by advocate.
 * Creation lives in the case service (hearings are created under a case).
 */
const repo = require('../repository');
const ApiError = require('../utils/ApiError');

const idOf = (doc) => doc._id || doc.id;

exports.update = async (hearingId, body) => {
  const hearing = await repo.hearing.findById(hearingId);
  if (!hearing) throw ApiError.notFound('Hearing not found');

  const { date, hearing_date, hearing_time, status, notes, purpose, court } = body;
  const updates = {
    ...(date && { hearingDate: date }),
    ...(hearing_date && { hearingDate: hearing_date }),
    ...(hearing_time && { hearingTime: hearing_time }),
    ...(status && { status }),
    ...(notes !== undefined && { notes }),
    ...(purpose && { purpose }),
    ...(court && { court }),
  };
  return repo.hearing.update(idOf(hearing), updates);
};

exports.remove = async (hearingId) => {
  const hearing = await repo.hearing.findById(hearingId);
  if (!hearing) throw ApiError.notFound('Hearing not found');
  await repo.hearing.remove(idOf(hearing));
};

exports.listForAdvocate = (advocateId) => repo.hearing.findForAdvocate(advocateId);
