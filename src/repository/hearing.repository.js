/**
 * Hearing repository — court hearings linked to cases.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Hearing } = require('../models');
const mem = require('../db');

exports.findById = async (id) => {
  if (isMongoConnected()) return Hearing.findOne({ _id: id }).lean();
  return mem.findHearing(id);
};

exports.findForCase = async (caseId) => {
  if (isMongoConnected()) return Hearing.find({ caseId }).sort({ hearingDate: 1 }).lean();
  return mem.hearings.filter(h => h.caseId === caseId);
};

exports.findForAdvocate = async (advocateId) => {
  if (isMongoConnected()) return Hearing.find({ advocateId }).lean();
  return mem.hearings.filter(h => h.advocateId === advocateId);
};

exports.create = async (data) => {
  const id = newId('hear');
  if (isMongoConnected()) {
    const doc = await Hearing.create({ _id: id, ...data });
    return doc.toObject();
  }
  const hearing = { id, ...data };
  mem.hearings.push(hearing);
  return hearing;
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return Hearing.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.hearings.findIndex(h => h.id === id);
  if (idx === -1) return null;
  mem.hearings[idx] = { ...mem.hearings[idx], ...fields, updatedAt: new Date().toISOString() };
  return mem.hearings[idx];
};

exports.remove = async (id) => {
  if (isMongoConnected()) return Hearing.findOneAndDelete({ _id: id }).lean();
  const idx = mem.hearings.findIndex(h => h.id === id);
  if (idx !== -1) mem.hearings.splice(idx, 1);
};

/** Scheduled hearings within an inclusive ISO date range — used by the reminder job. */
exports.findScheduledInRange = async (startIso, endIso) => {
  if (isMongoConnected()) {
    return Hearing.find({
      status: 'Scheduled',
      hearingDate: { $gte: startIso, $lte: endIso },
    }).lean();
  }
  return mem.hearings.filter(h => h.status === 'Scheduled' && h.hearingDate >= startIso && h.hearingDate <= endIso);
};
