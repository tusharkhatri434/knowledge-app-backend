const express = require('express');
const { verifyToken } = require('../middlewares/auth');
const notificationController = require('../controllers/notification.controller');

const router = express.Router();

router.get('/', verifyToken, notificationController.list);
// read-all must precede /:notificationId/read to avoid param capture
router.put('/read-all', verifyToken, notificationController.markAllRead);
router.put('/:notificationId/read', verifyToken, notificationController.markRead);

module.exports = router;
