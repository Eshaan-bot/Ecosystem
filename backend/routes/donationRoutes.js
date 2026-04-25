const express = require('express');
const router = express.Router();
const donationController = require('../controllers/donationController');
const auth = require('../middleware/auth');

// Get all available donations
router.get('/available', donationController.getAvailableDonations);

// Search donations by location
router.get('/search', donationController.searchDonationsByLocation);

// Get donation by ID
router.get('/:id', donationController.getDonationById);

// Protected routes (require authentication)
router.post('/create', auth, donationController.createDonation);
router.get('/donor/my-donations', auth, donationController.getDonorDonations);
router.put('/:id/status', auth, donationController.updateDonationStatus);
router.delete('/:id', auth, donationController.deleteDonation);

module.exports = router;
