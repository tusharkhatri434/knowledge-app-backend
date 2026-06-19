const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const clientController = require('../controllers/client.controller');

const router = express.Router();
const clientOnly = [verifyToken, requireRole('Client')];

router.post('/profile', clientOnly, clientController.createProfile);
router.get('/profile', clientOnly, clientController.getProfile);
router.put('/profile', clientOnly, clientController.updateProfile);
router.get('/cases', clientOnly, clientController.getCases);
router.get('/cases/:caseId', clientOnly, clientController.getCaseById);

module.exports = router;
