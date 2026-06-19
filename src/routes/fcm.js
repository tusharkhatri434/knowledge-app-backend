const express = require('express');
const { verifyToken } = require('../middlewares/auth');
const fcmController = require('../controllers/fcm.controller');

const router = express.Router();

router.post('/token', verifyToken, fcmController.registerToken);
router.delete('/token', verifyToken, fcmController.removeToken);

module.exports = router;
