/**
 * Enquiry repository — public enquiries directed at advocates.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Enquiry } = require('../models');
const mem = require('../db');

exports.find = async (filter = {}) => {
  if (isMongoConnected()) return Enquiry.find(filter).lean();
  let enqs = mem.enquiries;
  if (filter.advocateId) enqs = enqs.filter(e => e.advocateId === filter.advocateId);
  if (filter.status) enqs = enqs.filter(e => e.status === filter.status);
  return enqs;
};

exports.create = async (data) => {
  const id = newId('enq');
  if (isMongoConnected()) {
    const doc = await Enquiry.create({ _id: id, ...data });
    return doc.toObject();
  }
  const enq = { id, ...data, createdAt: new Date().toISOString() };
  mem.enquiries.push(enq);
  return enq;
};

exports.findById = async (id) => {
  if (isMongoConnected()) return Enquiry.findOne({ _id: id }).lean();
  return mem.enquiries.find(e => e.id === id);
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return Enquiry.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.enquiries.findIndex(e => e.id === id);
  if (idx === -1) return null;
  mem.enquiries[idx] = { ...mem.enquiries[idx], ...fields, updatedAt: new Date().toISOString() };
  return mem.enquiries[idx];
};
