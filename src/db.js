// In-memory database seeded from mock data.
// This same seed set is pushed to MongoDB by `src/seed.js` (and seedIfEmpty()).
const { v4: uuidv4 } = require('uuid');

const advocatesSeed = [
  {
    id: 'adv-1',
    name: 'Arjun Mehta',
    photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    mobile: '1234599999',
    registrationNumber: 'MAH/1234/2015',
    copNumber: 'COP-98765',
    barAssociation: 'Bombay Bar Association',
    court: 'Bombay High Court',
    practiceAreas: ['Civil', 'Corporate', 'Arbitration'],
    location: 'Mumbai',
    state: 'Maharashtra',
    district: 'Mumbai',
    rating: 4.9,
    experience: 12,
    isApproved: true,
    email: 'arjun.mehta@example.com',
  },
  {
    id: 'adv-2',
    name: 'Priya Sharma',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    mobile: '1234588888',
    registrationNumber: 'D/5678/2018',
    copNumber: 'COP-12345',
    barAssociation: 'Delhi High Court Bar Association',
    court: 'Delhi High Court',
    practiceAreas: ['Criminal', 'Family', 'Procedure'],
    location: 'New Delhi',
    state: 'Delhi',
    district: 'New Delhi',
    rating: 4.8,
    experience: 8,
    isApproved: true,
    email: 'priya.sharma@example.com',
  },
  {
    id: 'adv-3',
    name: 'K. Srinivasan',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    mobile: '1234577777',
    registrationNumber: 'TN/4321/2010',
    copNumber: 'COP-67890',
    barAssociation: 'Madras Bar Association',
    court: 'Madras High Court',
    practiceAreas: ['Property', 'Civil', 'Contract Act'],
    location: 'Chennai',
    state: 'Tamil Nadu',
    district: 'Chennai',
    rating: 4.7,
    experience: 16,
    isApproved: true,
    email: 'srinivasan.k@example.com',
  },
  {
    id: 'adv-4',
    name: 'Amit Banerjee',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    mobile: '1234566666',
    registrationNumber: 'WB/8765/2012',
    copNumber: 'COP-54321',
    barAssociation: 'Calcutta High Court Bar Association',
    court: 'Calcutta High Court',
    practiceAreas: ['Environment', 'Arbitration', 'Specific Relief Act'],
    location: 'Kolkata',
    state: 'West Bengal',
    district: 'Kolkata',
    rating: 4.6,
    experience: 14,
    isApproved: true,
    email: 'amit.banerjee@example.com',
  },
  {
    id: 'adv-5',
    name: 'Neha Verma',
    photo: 'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&q=80&w=200',
    mobile: '1234555555',
    registrationNumber: 'MAH/9012/2016',
    copNumber: 'COP-24680',
    barAssociation: 'Pune Bar Association',
    court: 'District & Sessions Court, Pune',
    practiceAreas: ['Family', 'Criminal', 'Matrimonial'],
    location: 'Pune',
    state: 'Maharashtra',
    district: 'Pune',
    rating: 4.5,
    experience: 9,
    isApproved: true,
    email: 'neha.verma@example.com',
  },
];

const clientsSeed = [
  { id: 'cli-1', name: 'Rohan Deshmukh', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200', email: 'rohan.deshmukh@gmail.com', legalInterest: 'Property Dispute', emergencyContact: '9876543210', mobile: '1234500001', state: 'Maharashtra', district: 'Mumbai' },
  { id: 'cli-2', name: 'Meera Nair', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200', email: 'meera.nair@yahoo.com', legalInterest: 'Contract Arbitration', emergencyContact: '8765432109', mobile: '1234500002', state: 'Maharashtra', district: 'Mumbai' },
  { id: 'cli-3', name: 'Sunil Gupta', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200', email: 'sunil.gupta@outlook.com', legalInterest: 'Bail Application', emergencyContact: '7654321098', mobile: '1234500003', state: 'Delhi', district: 'New Delhi' },
  { id: 'cli-4', name: 'Anjali Rao', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200', email: 'anjali.rao@gmail.com', legalInterest: 'Divorce & Custody', emergencyContact: '7543210987', mobile: '1234500004', state: 'Delhi', district: 'New Delhi' },
  { id: 'cli-5', name: 'Vikram Iyer', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200', email: 'vikram.iyer@gmail.com', legalInterest: 'Land Title Verification', emergencyContact: '7432109876', mobile: '1234500005', state: 'Tamil Nadu', district: 'Chennai' },
  { id: 'cli-6', name: 'Lakshmi Menon', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200', email: 'lakshmi.menon@yahoo.com', legalInterest: 'Tenancy Dispute', emergencyContact: '7321098765', mobile: '1234500006', state: 'Tamil Nadu', district: 'Chennai' },
  { id: 'cli-7', name: 'Debashish Roy', photo: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200', email: 'debashish.roy@gmail.com', legalInterest: 'Environmental Compliance', emergencyContact: '7210987654', mobile: '1234500007', state: 'West Bengal', district: 'Kolkata' },
  { id: 'cli-8', name: 'Sneha Das', photo: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=200', email: 'sneha.das@outlook.com', legalInterest: 'Consumer Complaint', emergencyContact: '7109876543', mobile: '1234500008', state: 'West Bengal', district: 'Kolkata' },
  { id: 'cli-9', name: 'Karan Joshi', photo: 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&q=80&w=200', email: 'karan.joshi@gmail.com', legalInterest: 'Domestic Violence', emergencyContact: '7098765432', mobile: '1234500009', state: 'Maharashtra', district: 'Pune' },
  { id: 'cli-10', name: 'Pooja Kulkarni', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200', email: 'pooja.kulkarni@yahoo.com', legalInterest: 'Maintenance Petition', emergencyContact: '6987654321', mobile: '1234500010', state: 'Maharashtra', district: 'Pune' },
];

// Each case links exactly one advocate + one client so both sides see the matter.
const casesSeed = [
  mkCase('case-1', 'ST/450/2024', 'MHCB010023452024', 'Bombay High Court', 'Marine Drive PS', ['BNS', 'BNSS', 'BSA'], 'State of Maharashtra', ['Rohan Deshmukh', 'Vipin Mehta'], '2026-06-25', 'cli-1', 'adv-1'),
  mkCase('case-2', 'ST/612/2024', 'MHCB010061222024', 'Bombay High Court', 'Colaba PS', ['Contract Act', 'Arbitration Act'], 'Meera Nair', ['Apex Corp India'], '2026-07-02', 'cli-2', 'adv-1'),
  mkCase('case-3', 'ST/890/2023', 'DLHC020087652023', 'Delhi High Court', 'Connaught Place PS', ['BNS', 'BNSS'], 'State (NCT of Delhi)', ['Sunil Gupta'], '2026-06-28', 'cli-3', 'adv-2'),
  mkCase('case-4', 'HMA/221/2025', 'DLHC020002212025', 'Family Court, Saket', 'Saket PS', ['Hindu Marriage Act'], 'Anjali Rao', ['Mohit Rao'], '2026-07-05', 'cli-4', 'adv-2'),
  mkCase('case-5', 'OS/144/2024', 'TNMD030001442024', 'Madras High Court', 'Mylapore PS', ['Transfer of Property Act', 'Specific Relief Act'], 'Vikram Iyer', ['Sundaram Estates'], '2026-06-30', 'cli-5', 'adv-3'),
  mkCase('case-6', 'RCS/77/2025', 'TNMD030000772025', 'District Court, Chennai', 'T. Nagar PS', ['Rent Control Act'], 'Lakshmi Menon', ['R. Subramaniam'], '2026-07-08', 'cli-6', 'adv-3'),
  mkCase('case-7', 'WP/980/2024', 'WBCC040009802024', 'Calcutta High Court', 'Park Street PS', ['Environment Protection Act'], 'Debashish Roy', ['Hooghly Industries Ltd'], '2026-07-01', 'cli-7', 'adv-4'),
  mkCase('case-8', 'CC/310/2025', 'WBCC040003102025', 'District Consumer Forum, Kolkata', 'Salt Lake PS', ['Consumer Protection Act'], 'Sneha Das', ['QuickMart Retail'], '2026-07-10', 'cli-8', 'adv-4'),
  mkCase('case-9', 'CRL/512/2025', 'MHPN050005122025', 'District & Sessions Court, Pune', 'Shivajinagar PS', ['BNS', 'Protection of Women Act'], 'Karan Joshi', ['Anita Joshi'], '2026-06-27', 'cli-9', 'adv-5'),
  mkCase('case-10', 'MNT/118/2025', 'MHPN050001182025', 'Family Court, Pune', 'Kothrud PS', ['BNSS', 'Hindu Adoption & Maintenance Act'], 'Pooja Kulkarni', ['Sameer Kulkarni'], '2026-07-12', 'cli-10', 'adv-5'),
  mkCase('case-11', 'ST/733/2024', 'MHCB010073322024', 'Bombay High Court', 'Bandra PS', ['BNS', 'BSA'], 'State of Maharashtra', ['Sunil Gupta'], '2026-07-15', 'cli-3', 'adv-1'),
];

function mkCase(id, stNumber, cnrNumber, court, policeStation, acts, plaintiff, defendants, hearingDate, clientId, advocateId) {
  return {
    id, stNumber, cnrNumber, court, policeStation, acts, plaintiff, defendants,
    hearingDate, smsNumber: '9876500000', clientId, advocateId,
    status: 'Active', collaboratorIds: [], notes: [], documents: [],
    createdAt: '2025-01-15T10:30:00Z', updatedAt: '2025-01-15T10:30:00Z', isDeleted: false,
  };
}

// One upcoming hearing per case so dashboards and timelines have content.
const hearingsSeed = casesSeed.map((c, i) => ({
  id: `hear-${i + 1}`,
  caseId: c.id,
  caseName: `${c.plaintiff} vs ${c.defendants[0]}`,
  stNumber: c.stNumber,
  court: `${c.court} - Court Room ${5 + i}`,
  hearingDate: c.hearingDate,
  hearingTime: ['10:30 AM', '11:45 AM', '02:15 PM', '12:00 PM'][i % 4],
  purpose: ['Admission & Interim Relief', 'Cross Examination', 'Final Arguments', 'Evidence', 'Framing of Issues'][i % 5],
  advocateId: c.advocateId,
  status: 'Scheduled',
  notes: '',
  createdAt: '2025-01-15T10:30:00Z',
}));

const notificationsSeed = [
  { id: 'notif-1', title: 'Hearing Scheduled', description: 'Next hearing for ST/450/2024 is on 25 Jun 2026 at 10:30 AM.', body: 'Next hearing for ST/450/2024 is on 25 Jun 2026 at 10:30 AM.', timestamp: '2026-06-16T10:00:00Z', createdAt: '2026-06-16T10:00:00Z', isRead: false, recipientId: 'adv-1', recipientRole: 'Advocate', type: 'hearing_reminder', caseId: 'case-1' },
  { id: 'notif-2', title: 'New Client Linked', description: 'Rohan Deshmukh linked to your case ST/450/2024.', body: 'Rohan Deshmukh linked to your case ST/450/2024.', timestamp: '2026-06-15T15:30:00Z', createdAt: '2026-06-15T15:30:00Z', isRead: true, recipientId: 'adv-1', recipientRole: 'Advocate', type: 'case_assigned', caseId: 'case-1' },
  { id: 'notif-3', title: 'Case Update', description: 'Adv. Arjun Mehta added a next hearing date: 25 Jun 2026.', body: 'Adv. Arjun Mehta added a next hearing date: 25 Jun 2026.', timestamp: '2026-06-16T10:05:00Z', createdAt: '2026-06-16T10:05:00Z', isRead: false, recipientId: 'cli-1', recipientRole: 'Client', type: 'hearing_reminder', caseId: 'case-1' },
  { id: 'notif-4', title: 'Counsel Assigned', description: 'Adv. Priya Sharma is representing you in ST/890/2023.', body: 'Adv. Priya Sharma is representing you in ST/890/2023.', timestamp: '2026-06-14T09:00:00Z', createdAt: '2026-06-14T09:00:00Z', isRead: true, recipientId: 'cli-3', recipientRole: 'Client', type: 'case_assigned', caseId: 'case-3' },
];

// Users table — one entry per mobile (auth identity). One per advocate + client.
const usersSeed = [
  ...advocatesSeed.map(a => ({ id: `usr-${a.mobile}`, mobile: a.mobile, role: 'Advocate', profileId: a.id, name: a.name, isRegistered: true })),
  ...clientsSeed.map(c => ({ id: `usr-${c.mobile}`, mobile: c.mobile, role: 'Client', profileId: c.id, name: c.name, isRegistered: true })),
];

// Seed one conversation per case (advocate ↔ client) with a short message history,
// so the chat list is populated and offline/async delivery is demonstrable.
const advById = Object.fromEntries(advocatesSeed.map(a => [a.id, a]));
const cliById = Object.fromEntries(clientsSeed.map(c => [c.id, c]));
const conversationsSeed = [];
const messagesSeed = [];

casesSeed.slice(0, 6).forEach((c, i) => {
  const adv = advById[c.advocateId];
  const cli = cliById[c.clientId];
  if (!adv || !cli) return;
  const convId = `conv-${i + 1}`;
  const baseTime = new Date(`2026-06-1${i}T09:00:00Z`).getTime();
  const thread = [
    { from: cli.id, role: 'Client', name: cli.name, text: `Namaste Adv. ${adv.name.split(' ')[0]}, any update on ${c.stNumber}?` },
    { from: adv.id, role: 'Advocate', name: adv.name, text: `Hello ${cli.name.split(' ')[0]}, the next hearing is on ${c.hearingDate}. Please keep your documents ready.` },
    { from: cli.id, role: 'Client', name: cli.name, text: 'Understood, thank you. I will arrange them.' },
  ];
  thread.forEach((m, k) => {
    messagesSeed.push({
      id: `msg-${convId}-${k + 1}`,
      conversationId: convId,
      senderId: m.from,
      senderRole: m.role,
      senderName: m.name,
      text: m.text,
      attachments: [],
      readBy: [m.from],
      createdAt: new Date(baseTime + k * 60000).toISOString(),
    });
  });
  const last = thread[thread.length - 1];
  const lastAt = new Date(baseTime + (thread.length - 1) * 60000).toISOString();
  conversationsSeed.push({
    id: convId,
    caseId: c.id,
    participantIds: [adv.id, cli.id],
    participants: [
      { id: adv.id, role: 'Advocate', name: adv.name },
      { id: cli.id, role: 'Client', name: cli.name },
    ],
    lastMessage: { text: last.text, senderId: last.from, createdAt: lastAt },
    lastMessageAt: lastAt,
    unread: { [adv.id]: 1, [cli.id]: 0 },
  });
});

// Mutable in-memory store
const db = {
  users: [...usersSeed],
  advocates: [...advocatesSeed],
  clients: [...clientsSeed],
  cases: [...casesSeed],
  hearings: [...hearingsSeed],
  notifications: [...notificationsSeed],
  enquiries: [],
  fcmTokens: [],
  conversations: [...conversationsSeed],
  messages: [...messagesSeed],
  refreshTokens: new Set(),
};

// Expose the raw seeds so a dedicated seed script can push them to MongoDB.
db.seeds = {
  users: usersSeed,
  advocates: advocatesSeed,
  clients: clientsSeed,
  cases: casesSeed,
  hearings: hearingsSeed,
  notifications: notificationsSeed,
  conversations: conversationsSeed,
  messages: messagesSeed,
};

// Helpers
db.findUser = (mobile) => db.users.find(u => u.mobile === mobile);
db.findUserById = (id) => db.users.find(u => u.id === id);
db.upsertUser = (mobile, fields) => {
  const idx = db.users.findIndex(u => u.mobile === mobile);
  if (idx !== -1) {
    db.users[idx] = { ...db.users[idx], ...fields };
    return db.users[idx];
  }
  const user = { id: `usr-${mobile}`, mobile, ...fields };
  db.users.push(user);
  return user;
};

db.findAdvocate = (id) => db.advocates.find(a => a.id === id);
db.findAdvocateByMobile = (mobile) => db.advocates.find(a => a.mobile === mobile);
db.findClient = (id) => db.clients.find(c => c.id === id);
db.findClientByMobile = (mobile) => db.clients.find(c => c.mobile === mobile);

db.findCase = (id) => db.cases.find(c => c.id === id && !c.isDeleted);
db.findHearing = (id) => db.hearings.find(h => h.id === id);

db.newId = (prefix) => `${prefix}-${uuidv4().replace(/-/g, '').slice(0, 8)}`;

module.exports = db;
