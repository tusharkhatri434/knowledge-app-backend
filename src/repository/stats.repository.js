/**
 * Stats repository — admin dashboard aggregates.
 * Dual-mode: Mongoose aggregation when connected, in-memory reduce otherwise.
 */
const { isMongoConnected } = require('../config/database');
const { User, Case, Hearing, Enquiry, Advocate } = require('../models');
const mem = require('../db');

exports.getDashboardStats = async () => {
  if (isMongoConnected()) {
    const [totalUsers, advocates, clients, activeCases, closedCases, hearingsCount, docsCount, enquiryTotal, pendingEnquiries, pendingApprovals, approvedAdvocates] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Advocate' }),
      User.countDocuments({ role: 'Client' }),
      Case.countDocuments({ status: 'Active', isDeleted: { $ne: true } }),
      Case.countDocuments({ status: 'Closed', isDeleted: { $ne: true } }),
      Hearing.countDocuments(),
      Case.aggregate([{ $project: { count: { $size: { $ifNull: ['$documents', []] } } } }, { $group: { _id: null, total: { $sum: '$count' } } }]),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'pending' }),
      Advocate.countDocuments({ isApproved: false }),
      Advocate.countDocuments({ isApproved: true }),
    ]);
    return {
      users: { total: totalUsers, advocates, clients, new_this_month: 0 },
      cases: { total: activeCases + closedCases, active: activeCases, closed: closedCases },
      hearings: { scheduled_this_month: hearingsCount },
      documents: { generated_total: docsCount[0]?.total || 0 },
      enquiries: { total: enquiryTotal, pending: pendingEnquiries },
      approvals: { pending: pendingApprovals, approved_total: approvedAdvocates, rejected_total: 0 },
    };
  }

  const adv = mem.users.filter(u => u.role === 'Advocate').length;
  const cli = mem.users.filter(u => u.role === 'Client').length;
  return {
    users: { total: mem.users.length, advocates: adv, clients: cli, new_this_month: 0 },
    cases: {
      total: mem.cases.filter(c => !c.isDeleted).length,
      active: mem.cases.filter(c => !c.isDeleted && c.status === 'Active').length,
      closed: mem.cases.filter(c => !c.isDeleted && c.status === 'Closed').length,
    },
    hearings: { scheduled_this_month: mem.hearings.length },
    documents: { generated_total: mem.cases.reduce((acc, c) => acc + (c.documents || []).length, 0) },
    enquiries: { total: mem.enquiries.length, pending: mem.enquiries.filter(e => e.status === 'pending').length },
    approvals: { pending: mem.advocates.filter(a => !a.isApproved).length, approved_total: mem.advocates.filter(a => a.isApproved).length, rejected_total: 0 },
  };
};
