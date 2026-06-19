/**
 * Advocate repository — advocate profiles.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Advocate } = require('../models');
const mem = require('../db');

exports.findById = async (id) => {
  if (isMongoConnected()) return Advocate.findOne({ _id: id }).lean();
  return mem.findAdvocate(id);
};

exports.findByMobile = async (mobile) => {
  if (isMongoConnected()) return Advocate.findOne({ mobile }).lean();
  return mem.findAdvocateByMobile(mobile);
};

exports.getAll = async () => {
  if (isMongoConnected()) return Advocate.find().lean();
  return mem.advocates;
};

exports.getPending = async () => {
  if (isMongoConnected()) return Advocate.find({ isApproved: false }).lean();
  return mem.advocates.filter(a => !a.isApproved);
};

exports.create = async (data) => {
  const id = data.id || newId('adv');
  if (isMongoConnected()) {
    const doc = await Advocate.create({ _id: id, ...data });
    return doc.toObject();
  }
  const adv = { id, ...data };
  mem.advocates.push(adv);
  return adv;
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return Advocate.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.advocates.findIndex(a => a.id === id);
  if (idx === -1) return null;
  mem.advocates[idx] = { ...mem.advocates[idx], ...fields, updatedAt: new Date().toISOString() };
  return mem.advocates[idx];
};
