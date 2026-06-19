/**
 * Case repository — cases plus their embedded notes/documents/collaborators.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Case } = require('../models');
const mem = require('../db');

exports.findById = async (id) => {
  if (isMongoConnected()) return Case.findOne({ _id: id, isDeleted: { $ne: true } }).lean();
  return mem.findCase(id);
};

exports.find = async (filter = {}) => {
  if (isMongoConnected()) return Case.find({ ...filter, isDeleted: { $ne: true } }).lean();
  let cases = mem.cases.filter(c => !c.isDeleted);
  if (filter.advocateId) cases = cases.filter(c => c.advocateId === filter.advocateId);
  if (filter.clientId) cases = cases.filter(c => c.clientId === filter.clientId);
  return cases;
};

exports.create = async (data) => {
  const id = newId('case');
  if (isMongoConnected()) {
    const doc = await Case.create({ _id: id, ...data });
    return doc.toObject();
  }
  const newCase = { id, ...data };
  mem.cases.push(newCase);
  return newCase;
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { ...fields, updatedAt: new Date() } },
      { new: true, lean: true }
    );
  }
  const idx = mem.cases.findIndex(c => c.id === id && !c.isDeleted);
  if (idx === -1) return null;
  mem.cases[idx] = { ...mem.cases[idx], ...fields, updatedAt: new Date().toISOString() };
  return mem.cases[idx];
};

exports.softDelete = async (id) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate({ _id: id }, { $set: { isDeleted: true } }, { new: true, lean: true });
  }
  const idx = mem.cases.findIndex(c => c.id === id);
  if (idx !== -1) mem.cases[idx].isDeleted = true;
};

exports.pushNote = async (caseId, note) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate({ _id: caseId }, { $push: { notes: note } }, { new: true, lean: true });
  }
  const idx = mem.cases.findIndex(c => c.id === caseId);
  if (idx !== -1) mem.cases[idx].notes = [...(mem.cases[idx].notes || []), note];
  return mem.cases[idx];
};

exports.pushDocument = async (caseId, doc) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate({ _id: caseId }, { $push: { documents: doc } }, { new: true, lean: true });
  }
  const idx = mem.cases.findIndex(c => c.id === caseId);
  if (idx !== -1) mem.cases[idx].documents = [...(mem.cases[idx].documents || []), doc];
  return mem.cases[idx];
};

exports.addCollaborator = async (caseId, collaboratorId) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate(
      { _id: caseId },
      { $addToSet: { collaboratorIds: collaboratorId } },
      { new: true, lean: true }
    );
  }
  const idx = mem.cases.findIndex(c => c.id === caseId);
  if (idx !== -1 && !mem.cases[idx].collaboratorIds.includes(collaboratorId)) {
    mem.cases[idx].collaboratorIds.push(collaboratorId);
  }
  return mem.cases[idx];
};

exports.removeCollaborator = async (caseId, collaboratorId) => {
  if (isMongoConnected()) {
    return Case.findOneAndUpdate(
      { _id: caseId },
      { $pull: { collaboratorIds: collaboratorId } },
      { new: true, lean: true }
    );
  }
  const idx = mem.cases.findIndex(c => c.id === caseId);
  if (idx !== -1) {
    mem.cases[idx].collaboratorIds = mem.cases[idx].collaboratorIds.filter(id => id !== collaboratorId);
  }
};

exports.findDocument = async (documentId) => {
  if (isMongoConnected()) {
    const caseDoc = await Case.findOne({ 'documents.id': documentId }).lean();
    if (!caseDoc) return null;
    const doc = caseDoc.documents.find(d => d.id === documentId);
    return { doc, caseData: caseDoc };
  }
  for (const c of mem.cases) {
    const doc = (c.documents || []).find(d => d.id === documentId);
    if (doc) return { doc, caseData: c };
  }
  return null;
};

/** Cases whose stored hearingDate falls within an inclusive ISO date range. */
exports.findByHearingDateRange = async (startIso, endIso) => {
  if (isMongoConnected()) {
    return Case.find({
      isDeleted: { $ne: true },
      hearingDate: { $gte: startIso, $lte: endIso },
    }).lean();
  }
  return mem.cases.filter(c => !c.isDeleted && c.hearingDate >= startIso && c.hearingDate <= endIso);
};
