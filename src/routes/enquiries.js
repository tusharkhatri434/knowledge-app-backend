const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const enquiryController = require('../controllers/enquiry.controller');

const router = express.Router();
const advocateOnly = [verifyToken, requireRole('Advocate')];

router.post('/', enquiryController.create); // public
router.get('/', advocateOnly, enquiryController.list);
router.put('/:enquiryId', advocateOnly, enquiryController.updateStatus);

module.exports = router;
