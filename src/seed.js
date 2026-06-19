/**
 * Re-seed script — wipes the core collections and repopulates them from the
 * canonical seed set in db.js. Run with `npm run seed`.
 *
 * Uses the native driver (id → _id, ISO strings → Date) so seeded _ids, dates
 * and message ordering are preserved exactly, independent of schema timestamps.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const db = require('./db');
const env = require('./config/env');

const toDate = (v) => (v ? new Date(v) : v);

// Map { id, ... } seed docs to Mongo { _id, ... } docs, converting date fields.
function prep(docs, dateFields = ['createdAt', 'updatedAt', 'lastMessageAt']) {
  return docs.map((d) => {
    const { id, ...rest } = d;
    const out = { _id: id, ...rest };
    dateFields.forEach((f) => { if (out[f] != null) out[f] = toDate(out[f]); });
    if (out.lastMessage && out.lastMessage.createdAt) {
      out.lastMessage = { ...out.lastMessage, createdAt: toDate(out.lastMessage.createdAt) };
    }
    return out;
  });
}

async function run() {
  if (!env.mongoUri) {
    console.error('[seed] MONGODB_URI not set — nothing to seed.');
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 15000 });
  const conn = mongoose.connection;
  console.log(`[seed] connected to "${conn.name}"`);

  const s = db.seeds;
  const plan = [
    ['users', prep(s.users)],
    ['advocates', prep(s.advocates)],
    ['clients', prep(s.clients)],
    ['cases', prep(s.cases)],
    ['hearings', prep(s.hearings)],
    ['notifications', prep(s.notifications)],
    ['conversations', prep(s.conversations)],
    ['messages', prep(s.messages)],
  ];

  for (const [name, docs] of plan) {
    const col = conn.db.collection(name);
    await col.deleteMany({});
    if (docs.length) await col.insertMany(docs, { ordered: true });
    console.log(`[seed] ${name}: wiped + inserted ${docs.length}`);
  }

  console.log('[seed] ✅ done');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
