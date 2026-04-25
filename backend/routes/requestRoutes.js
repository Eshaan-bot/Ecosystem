const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const auth = require('../middleware/auth');

// Get request by ID
router.get('/:id', auth, requestController.getRequestById);

// Protected routes (require authentication)
router.post('/create', auth, requestController.createRequest);
router.get('/donor/requests', auth, requestController.getDonorRequests);
router.get('/receiver/requests', auth, requestController.getReceiverRequests);
router.put('/:id/approve', auth, requestController.approveRequest);
router.put('/:id/reject', auth, requestController.rejectRequest);
router.put('/:id/collected', auth, requestController.markAsCollected);
router.put('/:id/completed', auth, requestController.markAsCompleted);

module.exports = router;
