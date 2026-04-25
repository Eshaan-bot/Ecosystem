const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
  donationId: {
    type: String,
    unique: true,
    default: () => 'DONATION-' + Date.now()
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  foodType: {
    type: String,
    required: true,
    enum: ['cooked_meal', 'raw_vegetables', 'fruits', 'dairy', 'bakery', 'other']
  },
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    enum: ['kg', 'pieces', 'liters', 'portions'],
    default: 'kg'
  },
  preparationTime: {
    type: Date,
    required: true
  },
  expiryTime: {
    type: Date,
    required: true
  },
  pickupLocation: {
    type: String,
    required: true
  },
  latitude: {
    type: Number,
    default: null
  },
  longitude: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    enum: ['available', 'claimed', 'collected', 'completed', 'expired'],
    default: 'available'
  },
  imageUrl: {
    type: String,
    default: null
  },
  specialInstructions: {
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

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
