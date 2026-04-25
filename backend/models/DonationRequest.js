const mongoose = require('mongoose');

const donationRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    unique: true,
    default: () => 'REQUEST-' + Date.now()
  },
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'collected', 'completed'],
    default: 'pending'
  },
  requestMessage: {
    type: String,
    default: ''
  },
  approvalTime: {
    type: Date,
    default: null
  },
  collectionTime: {
    type: Date,
    default: null
  },
  completionTime: {
    type: Date,
    default: null
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DonationRequest', donationRequestSchema);
