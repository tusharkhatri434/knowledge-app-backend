const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const adminController = require('../controllers/admin.controller');

const router = express.Router();
const adminOnly = [verifyToken, requireRole('Admin')];

router.get('/profiles/pending', adminOnly, adminController.getPendingProfiles);
router.post('/profiles/:advocateId/approve', adminOnly, adminController.approveProfile);
router.post('/profiles/:advocateId/reject', adminOnly, adminController.rejectProfile);
router.delete('/profiles/:advocateId/revoke', adminOnly, adminController.revokeProfile);

router.get('/users', adminOnly, adminController.listUsers);
router.put('/users/:userId/deactivate', adminOnly, adminController.deactivateUser);
router.put('/users/:userId/reactivate', adminOnly, adminController.reactivateUser);

router.get('/stats', adminOnly, adminController.getStats);

module.exports = router;
