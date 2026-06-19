/**
 * User repository — auth identities (mobile → role/profile).
 * Dual-mode: uses Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected } = require('../config/database');
const { User } = require('../models');
const mem = require('../db');

exports.findByMobile = async (mobile) => {
  if (isMongoConnected()) return User.findOne({ mobile }).lean();
  return mem.findUser(mobile);
};

exports.findById = async (id) => {
  if (isMongoConnected()) return User.findOne({ _id: id }).lean();
  return mem.findUserById(id);
};

exports.upsert = async (mobile, fields) => {
  if (isMongoConnected()) {
    return User.findOneAndUpdate(
      { mobile },
      { $set: fields },
      { upsert: true, new: true, lean: true, setDefaultsOnInsert: true }
    );
  }
  return mem.upsertUser(mobile, fields);
};

exports.findByProfileId = async (profileId) => {
  if (isMongoConnected()) return User.findOne({ profileId }).lean();
  return mem.users.find(u => u.profileId === profileId);
};

exports.getAll = async () => {
  if (isMongoConnected()) return User.find().lean();
  return mem.users;
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return User.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  mem.users[idx] = { ...mem.users[idx], ...fields };
  return mem.users[idx];
};
