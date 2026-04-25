const FoodDonation = require('../models/FoodDonation');
const User = require('../models/User');

// Create a food donation
exports.createDonation = async (req, res) => {
  try {
    const { foodType, description, quantity, unit, preparationTime, expiryTime, pickupLocation, latitude, longitude, specialInstructions } = req.body;

    const donation = new FoodDonation({
      donor: req.userId,
      foodType,
      description,
      quantity,
      unit,
      preparationTime,
      expiryTime,
      pickupLocation,
      latitude,
      longitude,
      specialInstructions
    });

    await donation.save();

    // Populate donor info
    await donation.populate('donor', 'name phone organization location');

    res.status(201).json({
      message: 'Food donation created successfully',
      donation
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all available donations
exports.getAvailableDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({ status: 'available' })
      .populate('donor', 'name phone organization location')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get donations by a specific donor
exports.getDonorDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({ donor: req.userId })
      .populate('donor', 'name phone organization location')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get donation by ID
exports.getDonationById = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id)
      .populate('donor', 'name phone organization location email');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update donation status
exports.updateDonationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Verify donor or admin
    if (donation.donor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this donation' });
    }

    donation.status = status;
    donation.updatedAt = Date.now();
    await donation.save();

    res.json({
      message: 'Donation status updated successfully',
      donation
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete donation
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Verify donor or admin
    if (donation.donor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this donation' });
    }

    await FoodDonation.findByIdAndDelete(req.params.id);

    res.json({ message: 'Donation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Search donations by location
exports.searchDonationsByLocation = async (req, res) => {
  try {
    const { latitude, longitude, radius = 10 } = req.query;

    // Convert radius to degrees (approx)
    const radiusDegrees = radius / 111;

    const donations = await FoodDonation.find({
      status: 'available',
      latitude: { $gte: latitude - radiusDegrees, $lte: latitude + radiusDegrees },
      longitude: { $gte: longitude - radiusDegrees, $lte: longitude + radiusDegrees }
    })
      .populate('donor', 'name phone organization location')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
