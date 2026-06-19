const express = require('express');
const lawyerController = require('../controllers/lawyer.controller');

const router = express.Router();

// Public directory
router.get('/', lawyerController.list);
router.get('/:advocateId', lawyerController.getById);

module.exports = router;
