const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const hearingController = require('../controllers/hearing.controller');

const router = express.Router();
const advocateOnly = [verifyToken, requireRole('Advocate')];

router.put('/:hearingId', advocateOnly, hearingController.update);
router.delete('/:hearingId', advocateOnly, hearingController.remove);
router.get('/advocate/:advocateId', verifyToken, hearingController.listForAdvocate);

module.exports = router;
