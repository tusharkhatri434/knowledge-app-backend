const express = require('express');
const { verifyToken } = require('../middlewares/auth');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.post('/send-otp', authController.sendOtp);
router.post('/verify-otp', authController.verifyOtp);
router.post('/select-role', verifyToken, authController.selectRole);
router.post('/refresh', authController.refresh);
router.post('/logout', verifyToken, authController.logout);

module.exports = router;
