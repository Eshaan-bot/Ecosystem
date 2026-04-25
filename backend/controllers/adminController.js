const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');
const DonationRequest = require('../models/DonationRequest');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // Verify admin role
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const totalDonations = await FoodDonation.countDocuments();
    const totalRequests = await DonationRequest.countDocuments();
    const totalUsers = await User.countDocuments();
    const donors = await User.countDocuments({ role: 'donor' });
    const receivers = await User.countDocuments({ role: 'receiver' });
    
    const completedTransactions = await DonationRequest.countDocuments({ status: 'completed' });
    const pendingRequests = await DonationRequest.countDocuments({ status: 'pending' });
    
    // Calculate total food quantity distributed
    const completedDonations = await FoodDonation.find({ status: 'completed' });
    const totalQuantity = completedDonations.reduce((sum, donation) => sum + donation.quantity, 0);

    res.json({
      totalDonations,
      totalRequests,
      totalUsers,
      donors,
      receivers,
      completedTransactions,
      pendingRequests,
      totalQuantityDistributed: totalQuantity
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all users (admin)
exports.getAllUsers = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all donations (admin)
exports.getAllDonations = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const donations = await FoodDonation.find()
      .populate('donor', 'name email phone organization')
      .sort({ createdAt: -1 });
    
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all requests (admin)
exports.getAllRequests = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const requests = await DonationRequest.find()
      .populate('donation')
      .populate('donor', 'name email organization')
      .populate('receiver', 'name email organization')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Verify user
exports.verifyUser = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { isVerified: true },
      { new: true }
    ).select('-password');

    res.json({
      message: 'User verified successfully',
      user
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Generate analytics report
exports.getAnalyticsReport = async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const donationsByType = await FoodDonation.aggregate([
      {
        $group: {
          _id: '$foodType',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    const donationsByStatus = await FoodDonation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const requestsByStatus = await DonationRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      donationsByType,
      donationsByStatus,
      requestsByStatus,
      usersByRole
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
