const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// All routes require authentication and admin role
router.get('/dashboard/stats', auth, adminController.getDashboardStats);
router.get('/users', auth, adminController.getAllUsers);
router.get('/donations', auth, adminController.getAllDonations);
router.get('/requests', auth, adminController.getAllRequests);
router.put('/users/:userId/verify', auth, adminController.verifyUser);
router.get('/reports/analytics', auth, adminController.getAnalyticsReport);

module.exports = router;
