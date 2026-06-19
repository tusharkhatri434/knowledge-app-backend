/**
 * Client repository — client profiles.
 * Dual-mode: Mongoose when connected, in-memory store otherwise.
 */
const { isMongoConnected, newId } = require('../config/database');
const { Client } = require('../models');
const mem = require('../db');

exports.findById = async (id) => {
  if (isMongoConnected()) return Client.findOne({ _id: id }).lean();
  return mem.findClient(id);
};

exports.findByMobile = async (mobile) => {
  if (isMongoConnected()) return Client.findOne({ mobile }).lean();
  return mem.findClientByMobile(mobile);
};

exports.create = async (data) => {
  const id = data.id || newId('cli');
  if (isMongoConnected()) {
    const doc = await Client.create({ _id: id, ...data });
    return doc.toObject();
  }
  const client = { id, ...data };
  mem.clients.push(client);
  return client;
};

exports.update = async (id, fields) => {
  if (isMongoConnected()) {
    return Client.findOneAndUpdate({ _id: id }, { $set: fields }, { new: true, lean: true });
  }
  const idx = mem.clients.findIndex(c => c.id === id);
  if (idx === -1) return null;
  mem.clients[idx] = { ...mem.clients[idx], ...fields, updatedAt: new Date().toISOString() };
  return mem.clients[idx];
};

exports.upsertByMobile = async (mobile, fields) => {
  if (isMongoConnected()) {
    return Client.findOneAndUpdate(
      { mobile },
      { $set: fields },
      { upsert: true, new: true, lean: true, setDefaultsOnInsert: true }
    );
  }
  const idx = mem.clients.findIndex(c => c.mobile === mobile);
  if (idx !== -1) {
    mem.clients[idx] = { ...mem.clients[idx], ...fields };
    return mem.clients[idx];
  }
  const client = { id: newId('cli'), mobile, ...fields };
  mem.clients.push(client);
  return client;
};
