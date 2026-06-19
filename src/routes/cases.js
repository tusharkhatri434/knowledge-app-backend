const express = require('express');
const { verifyToken, requireRole } = require('../middlewares/auth');
const caseController = require('../controllers/case.controller');

const router = express.Router();
const advocateOnly = [verifyToken, requireRole('Advocate')];

// Cases
router.post('/', advocateOnly, caseController.create);
router.get('/', advocateOnly, caseController.list);
router.get('/:caseId', verifyToken, caseController.getById);
router.put('/:caseId', advocateOnly, caseController.update);
router.delete('/:caseId', advocateOnly, caseController.remove);

// Client assignment
router.post('/:caseId/assign', advocateOnly, caseController.assignClient);
router.delete('/:caseId/assign/:clientId', advocateOnly, caseController.unassignClient);

// Hearings
router.post('/:caseId/hearings', advocateOnly, caseController.addHearing);
router.get('/:caseId/hearings', verifyToken, caseController.listHearings);

// Collaborators
router.post('/:caseId/collaborators', advocateOnly, caseController.addCollaborator);
router.get('/:caseId/collaborators', advocateOnly, caseController.listCollaborators);
router.delete('/:caseId/collaborators/:advocateId', advocateOnly, caseController.removeCollaborator);

// Notes
router.post('/:caseId/notes', advocateOnly, caseController.addNote);
router.get('/:caseId/notes', advocateOnly, caseController.listNotes);

// Documents
router.post('/:caseId/documents/generate', advocateOnly, caseController.generateDocument);
router.get('/:caseId/documents', verifyToken, caseController.listDocuments);

module.exports = router;
