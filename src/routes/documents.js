const express = require('express');
const { verifyToken } = require('../middlewares/auth');
const documentController = require('../controllers/document.controller');

const router = express.Router();

router.get('/:documentId/download', verifyToken, documentController.download);

module.exports = router;
