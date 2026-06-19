const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const env = require('./env');

let _connected = false;

async function connectDB() {
  const uri = env.mongoUri;
  if (!uri) {
    console.log('[DB] MONGODB_URI not set — running with in-memory store');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    _connected = true;
    console.log('[DB] Connected to MongoDB');
    await seedIfEmpty();
    return true;
  } catch (err) {
    console.error('[DB] MongoDB connection failed:', err.message);
    console.log('[DB] Falling back to in-memory store');
    return false;
  }
}

async function seedIfEmpty() {
  const { User, Advocate, Client, Case, Hearing, Notification } = require('../models');
  const memdb = require('../db');

  const count = await User.countDocuments();
  if (count > 0) return;

  console.log('[DB] Seeding MongoDB with initial data...');
  await User.insertMany(memdb.users.map(u => ({ _id: u.id, ...u })));
  await Advocate.insertMany(memdb.advocates.map(a => ({ _id: a.id, ...a })));
  await Client.insertMany(memdb.clients.map(c => ({ _id: c.id, ...c })));
  await Case.insertMany(memdb.cases.map(c => ({ _id: c.id, ...c })));
  await Hearing.insertMany(memdb.hearings.map(h => ({ _id: h.id, ...h })));
  await Notification.insertMany(memdb.notifications.map(n => ({ _id: n.id, ...n })));
  console.log('[DB] Seeded MongoDB successfully');
}

const newId = (prefix) => `${prefix}-${uuidv4().replace(/-/g, '').slice(0, 8)}`;

const isMongoConnected = () => _connected && mongoose.connection.readyState === 1;

module.exports = { connectDB, isMongoConnected, newId };
