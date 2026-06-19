/**
 * API router aggregator. Mounts every feature router under /v1 so index.js
 * only has to wire one router.
 */
const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/advocate', require('./advocate'));
router.use('/cases', require('./cases'));
router.use('/hearings', require('./hearings'));
router.use('/client', require('./client'));
router.use('/lawyers', require('./lawyers'));
router.use('/enquiries', require('./enquiries'));
router.use('/notifications', require('./notifications'));
router.use('/fcm', require('./fcm'));
router.use('/documents', require('./documents'));
router.use('/admin', require('./admin'));
router.use('/chat', require('./chat'));

module.exports = router;
