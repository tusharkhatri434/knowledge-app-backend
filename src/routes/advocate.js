const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const advocateController = require('../controllers/advocate.controller');

const router = express.Router();
const advocateOnly = [verifyToken, requireRole('Advocate')];

router.get('/profile', advocateOnly, advocateController.getProfile);
router.post('/profile', advocateOnly, advocateController.createProfile);
router.put('/profile', advocateOnly, advocateController.updateProfile);
router.post('/profile/photo', advocateOnly, advocateController.uploadPhoto);

module.exports = router;
