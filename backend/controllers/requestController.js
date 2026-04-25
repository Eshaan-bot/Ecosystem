const DonationRequest = require('../models/DonationRequest');
const FoodDonation = require('../models/FoodDonation');

// Create a donation request
exports.createRequest = async (req, res) => {
  try {
    const { donationId, requestMessage } = req.body;

    // Check if donation exists
    const donation = await FoodDonation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Check if donation is available
    if (donation.status !== 'available') {
      return res.status(400).json({ message: 'Donation is no longer available' });
    }

    // Check if user already requested this donation
    const existingRequest = await DonationRequest.findOne({
      donation: donationId,
      receiver: req.userId,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request for this donation' });
    }

    const donationRequest = new DonationRequest({
      donation: donationId,
      receiver: req.userId,
      donor: donation.donor,
      requestMessage
    });

    await donationRequest.save();
    await donationRequest.populate(['donation', 'receiver', 'donor']);

    res.status(201).json({
      message: 'Donation request created successfully',
      donationRequest
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get requests for a donor
exports.getDonorRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find({ donor: req.userId })
      .populate('donation')
      .populate('receiver', 'name phone organization location')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get requests from a receiver
exports.getReceiverRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find({ receiver: req.userId })
      .populate('donation')
      .populate('donor', 'name phone organization location')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Approve donation request
exports.approveRequest = async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify donor
    if (donationRequest.donor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to approve this request' });
    }

    donationRequest.status = 'approved';
    donationRequest.approvalTime = Date.now();
    await donationRequest.save();

    // Update donation status to claimed
    await FoodDonation.findByIdAndUpdate(donationRequest.donation, { status: 'claimed' });

    res.json({
      message: 'Request approved successfully',
      donationRequest
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reject donation request
exports.rejectRequest = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify donor
    if (donationRequest.donor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to reject this request' });
    }

    donationRequest.status = 'rejected';
    donationRequest.rejectionReason = rejectionReason;
    await donationRequest.save();

    res.json({
      message: 'Request rejected successfully',
      donationRequest
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mark as collected
exports.markAsCollected = async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify receiver or donor
    if (donationRequest.receiver.toString() !== req.userId && donationRequest.donor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    donationRequest.status = 'collected';
    donationRequest.collectionTime = Date.now();
    await donationRequest.save();

    // Update donation status
    await FoodDonation.findByIdAndUpdate(donationRequest.donation, { status: 'collected' });

    res.json({
      message: 'Marked as collected successfully',
      donationRequest
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mark as completed
exports.markAsCompleted = async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify receiver
    if (donationRequest.receiver.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    donationRequest.status = 'completed';
    donationRequest.completionTime = Date.now();
    await donationRequest.save();

    // Update donation status
    await FoodDonation.findByIdAndUpdate(donationRequest.donation, { status: 'completed' });

    res.json({
      message: 'Transaction marked as completed',
      donationRequest
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get request by ID
exports.getRequestById = async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id)
      .populate('donation')
      .populate('receiver', 'name phone organization location email')
      .populate('donor', 'name phone organization location email');

    if (!donationRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(donationRequest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
