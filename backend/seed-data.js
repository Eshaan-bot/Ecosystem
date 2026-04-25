/**
 * Demo Data Generator Script
 * Use this to populate the database with test data
 * Run: node seed-data.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const FoodDonation = require('./models/FoodDonation');
const DonationRequest = require('./models/DonationRequest');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/food-waste-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Demo user data
const demoUsers = [
  {
    name: 'John\'s Restaurant',
    email: 'john@restaurant.com',
    password: 'Test123456',
    phone: '5551234567',
    role: 'donor',
    organization: 'John\'s Italian Restaurant',
    location: 'Downtown, New York',
    latitude: 40.7128,
    longitude: -74.0060,
    isVerified: true
  },
  {
    name: 'Emma\'s Catering',
    email: 'emma@catering.com',
    password: 'Test123456',
    phone: '5559876543',
    role: 'donor',
    organization: 'Emma\'s Event Catering',
    location: 'Midtown, New York',
    latitude: 40.7589,
    longitude: -73.9851,
    isVerified: true
  },
  {
    name: 'Hope Foundation',
    email: 'contact@hopefoundation.com',
    password: 'Test123456',
    phone: '5552345678',
    role: 'receiver',
    organization: 'Hope Foundation - Food Bank',
    location: 'Upper East Side, New York',
    latitude: 40.7614,
    longitude: -73.9776,
    isVerified: true
  },
  {
    name: 'City Shelter',
    email: 'info@cityshelter.com',
    password: 'Test123456',
    phone: '5553456789',
    role: 'receiver',
    organization: 'City Community Shelter',
    location: 'Brooklyn, New York',
    latitude: 40.6501,
    longitude: -73.9496,
    isVerified: true
  },
  {
    name: 'Admin User',
    email: 'admin@foodwaste.com',
    password: 'Admin123456',
    phone: '5554567890',
    role: 'admin',
    organization: 'Food Waste Management',
    location: 'New York',
    latitude: 40.7128,
    longitude: -74.0060,
    isVerified: true
  }
];

// Demo donation data
const demoDonations = [
  {
    foodType: 'cooked_meal',
    description: 'Fresh homemade pasta with meat sauce, freshly prepared today',
    quantity: 15,
    unit: 'portions',
    preparationTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
    expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
    pickupLocation: '42 Main Street, Manhattan, New York 10001',
    latitude: 40.7128,
    longitude: -74.0060,
    status: 'available',
    specialInstructions: 'Keep refrigerated. Best consumed within 2 hours.'
  },
  {
    foodType: 'cooked_meal',
    description: 'Grilled chicken with vegetables, brown rice sides',
    quantity: 12,
    unit: 'portions',
    preparationTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
    expiryTime: new Date(Date.now() + 5 * 60 * 60 * 1000),
    pickupLocation: '750 Lexington Avenue, Manhattan, New York 10021',
    latitude: 40.7614,
    longitude: -73.9776,
    status: 'available',
    specialInstructions: 'Handle with care. Contains garlic and spices.'
  },
  {
    foodType: 'bakery',
    description: 'Fresh baked bread - whole wheat, multigrain, sourdough varieties',
    quantity: 30,
    unit: 'pieces',
    preparationTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
    expiryTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
    pickupLocation: '500 Broadway, Manhattan, New York 10012',
    latitude: 40.7234,
    longitude: -73.9967,
    status: 'available',
    specialInstructions: 'Store in cool, dry place. Not refrigerated.'
  },
  {
    foodType: 'raw_vegetables',
    description: 'Organic vegetables - carrots, broccoli, bell peppers, onions',
    quantity: 25,
    unit: 'kg',
    preparationTime: new Date(Date.now() - 4 * 60 * 60 * 1000),
    expiryTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
    pickupLocation: '114 Fulton Street, Manhattan, New York 10038',
    latitude: 40.7074,
    longitude: -74.0113,
    status: 'available',
    specialInstructions: 'Keep in cool storage. Wash before use.'
  },
  {
    foodType: 'fruits',
    description: 'Fresh apples, oranges, and bananas - mixed assortment',
    quantity: 20,
    unit: 'kg',
    preparationTime: new Date(Date.now()),
    expiryTime: new Date(Date.now() + 72 * 60 * 60 * 1000),
    pickupLocation: '800 Third Avenue, Manhattan, New York 10022',
    latitude: 40.7516,
    longitude: -73.9776,
    status: 'available',
    specialInstructions: 'Some fruits may have minor blemishes. Fully edible.'
  },
  {
    foodType: 'dairy',
    description: 'Assorted dairy products - yogurt, cheese, milk (unopened containers)',
    quantity: 15,
    unit: 'kg',
    preparationTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
    expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    pickupLocation: '500 Park Avenue, Manhattan, New York 10022',
    latitude: 40.7597,
    longitude: -73.9776,
    status: 'available',
    specialInstructions: 'Must be kept refrigerated. Check expiry dates.'
  }
];

// Seed function
async function seedDatabase() {
  try {
    // Clear existing data
    await User.deleteMany({});
    await FoodDonation.deleteMany({});
    await DonationRequest.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = await User.insertMany(demoUsers);
    console.log('✓ Created', createdUsers.length, 'users');

    // Create donations with references to donors
    const donorUsers = createdUsers.filter(u => u.role === 'donor');
    const donationsWithDonors = demoDonations.map((donation, index) => ({
      ...donation,
      donor: donorUsers[index % donorUsers.length]._id
    }));

    const createdDonations = await FoodDonation.insertMany(donationsWithDonors);
    console.log('✓ Created', createdDonations.length, 'donations');

    // Create some demo requests
    const receiverUsers = createdUsers.filter(u => u.role === 'receiver');
    if (receiverUsers.length > 0 && createdDonations.length > 0) {
      const demoRequests = [
        {
          donation: createdDonations[0]._id,
          receiver: receiverUsers[0]._id,
          donor: donorUsers[0]._id,
          status: 'pending',
          requestMessage: 'We need this food for our shelter guests tomorrow morning.'
        },
        {
          donation: createdDonations[1]._id,
          receiver: receiverUsers[1]._id,
          donor: donorUsers[1]._id,
          status: 'approved',
          requestMessage: 'Perfect timing! This will be great for our community program.'
        }
      ];

      const createdRequests = await DonationRequest.insertMany(demoRequests);
      console.log('✓ Created', createdRequests.length, 'donation requests');
    }

    console.log('\n✓ Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('================');
    console.log('\nDonor 1:');
    console.log('  Email: john@restaurant.com');
    console.log('  Password: Test123456');
    console.log('\nDonor 2:');
    console.log('  Email: emma@catering.com');
    console.log('  Password: Test123456');
    console.log('\nReceiver 1:');
    console.log('  Email: contact@hopefoundation.com');
    console.log('  Password: Test123456');
    console.log('\nReceiver 2:');
    console.log('  Email: info@cityshelter.com');
    console.log('  Password: Test123456');
    console.log('\nAdmin:');
    console.log('  Email: admin@foodwaste.com');
    console.log('  Password: Admin123456');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding
seedDatabase();
