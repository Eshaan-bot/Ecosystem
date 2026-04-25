const express = require('express');
const cors = require('cors');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-Memory Database (for testing without MongoDB)
const db = {
  users: [
    {
      _id: '1',
      name: 'John Donor',
      email: 'donor1@example.com',
      password: bcryptjs.hashSync('password123', 10),
      phone: '9876543210',
      role: 'donor',
      organization: '',
      location: 'Downtown',
      latitude: 40.7128,
      longitude: -74.0060,
      isVerified: true,
      createdAt: new Date()
    },
    {
      _id: '2',
      name: 'Jane Receiver',
      email: 'receiver1@example.com',
      password: bcryptjs.hashSync('password123', 10),
      phone: '9876543211',
      role: 'receiver',
      organization: 'Food Bank',
      location: 'Uptown',
      latitude: 40.7580,
      longitude: -73.9855,
      isVerified: true,
      createdAt: new Date()
    },
    {
      _id: '3',
      name: 'Admin User',
      email: 'admin@example.com',
      password: bcryptjs.hashSync('password123', 10),
      phone: '9876543212',
      role: 'admin',
      organization: '',
      location: 'Central',
      latitude: 40.7350,
      longitude: -73.9950,
      isVerified: true,
      createdAt: new Date()
    }
  ],
  donations: [
    {
      _id: '1',
      donationId: 'DONATION-' + Date.now(),
      donor: '1',
      foodType: 'cooked_meal',
      description: 'Fresh cooked rice and curry',
      quantity: 5,
      unit: 'portions',
      preparationTime: new Date(),
      expiryTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
      pickupLocation: 'Downtown Community Center',
      latitude: 40.7128,
      longitude: -74.0060,
      status: 'available',
      specialInstructions: 'Vegetarian meal',
      createdAt: new Date()
    },
    {
      _id: '2',
      donationId: 'DONATION-' + (Date.now() + 1),
      donor: '1',
      foodType: 'fruits',
      description: 'Fresh apples and oranges',
      quantity: 10,
      unit: 'kg',
      preparationTime: new Date(),
      expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      pickupLocation: 'City Park',
      latitude: 40.7829,
      longitude: -73.9654,
      status: 'available',
      specialInstructions: 'Keep refrigerated',
      createdAt: new Date()
    }
  ],
  requests: [],
  feedback: [],
  nextUserId: 4
};

console.log('✅ Using in-memory database (no MongoDB required)');

// Middleware for authentication
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// AUTH ROUTES
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone, role, organization, location } = req.body;
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Email already exists' });
  }
  
  const newUser = {
    _id: String(db.nextUserId++),
    name,
    email,
    password: bcryptjs.hashSync(password, 10),
    phone,
    role,
    organization: organization || '',
    location: location || '',
    latitude: 0,
    longitude: 0,
    isVerified: false,
    createdAt: new Date()
  };
  
  db.users.push(newUser);
  
  const token = jwt.sign(
    { id: newUser._id, role: newUser.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );
  
  res.json({ token, userId: newUser._id, role: newUser.role });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  
  if (!user || !bcryptjs.compareSync(password, user.password)) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );
  
  res.json({ token, userId: user._id, role: user.role });
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

app.put('/api/auth/profile', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  
  Object.assign(user, {
    name: req.body.name || user.name,
    phone: req.body.phone || user.phone,
    location: req.body.location || user.location,
    organization: req.body.organization || user.organization
  });
  
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// DONATION ROUTES
app.get('/api/donations/available', (req, res) => {
  const donations = db.donations
    .filter(d => d.status === 'available')
    .map(d => ({
      ...d,
      donor: db.users.find(u => u._id === d.donor)
    }));
  res.json(donations);
});

app.post('/api/donations/create', authMiddleware, (req, res) => {
  const { foodType, quantity, unit, description, pickupLocation, expiryTime } = req.body;
  
  const newDonation = {
    _id: String(db.donations.length + 1),
    donationId: 'DONATION-' + Date.now(),
    donor: req.userId,
    foodType,
    quantity,
    unit,
    description,
    pickupLocation,
    latitude: 0,
    longitude: 0,
    status: 'available',
    preparationTime: new Date(),
    expiryTime: new Date(expiryTime),
    specialInstructions: req.body.specialInstructions || '',
    createdAt: new Date()
  };
  
  db.donations.push(newDonation);
  res.json(newDonation);
});

app.get('/api/donations/donor/my-donations', authMiddleware, (req, res) => {
  const donations = db.donations.filter(d => d.donor === req.userId);
  res.json(donations);
});

app.get('/api/donations/:id', (req, res) => {
  const donation = db.donations.find(d => d._id === req.params.id);
  if (!donation) return res.status(404).json({ message: 'Donation not found' });
  
  const donor = db.users.find(u => u._id === donation.donor);
  res.json({ ...donation, donor });
});

app.put('/api/donations/:id/status', authMiddleware, (req, res) => {
  const donation = db.donations.find(d => d._id === req.params.id);
  if (!donation) return res.status(404).json({ message: 'Donation not found' });
  if (donation.donor !== req.userId) return res.status(403).json({ message: 'Unauthorized' });
  
  donation.status = req.body.status;
  res.json(donation);
});

app.delete('/api/donations/:id', authMiddleware, (req, res) => {
  const idx = db.donations.findIndex(d => d._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Donation not found' });
  
  const donation = db.donations[idx];
  if (donation.donor !== req.userId) return res.status(403).json({ message: 'Unauthorized' });
  
  db.donations.splice(idx, 1);
  res.json({ message: 'Deleted' });
});

// REQUEST ROUTES
app.post('/api/requests/create', authMiddleware, (req, res) => {
  const { donationId, message } = req.body;
  const donation = db.donations.find(d => d._id === donationId);
  
  if (!donation) return res.status(404).json({ message: 'Donation not found' });
  if (donation.status !== 'available') return res.status(400).json({ message: 'Donation not available' });
  
  const newRequest = {
    _id: String(db.requests.length + 1),
    requestId: 'REQUEST-' + Date.now(),
    donation: donationId,
    receiver: req.userId,
    donor: donation.donor,
    status: 'pending',
    requestMessage: message || '',
    createdAt: new Date()
  };
  
  db.requests.push(newRequest);
  res.json(newRequest);
});

app.get('/api/requests/donor/requests', authMiddleware, (req, res) => {
  const requests = db.requests
    .filter(r => r.donor === req.userId)
    .map(r => ({
      ...r,
      donation: db.donations.find(d => d._id === r.donation),
      receiver: db.users.find(u => u._id === r.receiver)
    }));
  res.json(requests);
});

app.get('/api/requests/receiver/requests', authMiddleware, (req, res) => {
  const requests = db.requests
    .filter(r => r.receiver === req.userId)
    .map(r => ({
      ...r,
      donation: db.donations.find(d => d._id === r.donation),
      donor: db.users.find(u => u._id === r.donor)
    }));
  res.json(requests);
});

app.get('/api/requests/:id', authMiddleware, (req, res) => {
  const request = db.requests.find(r => r._id === req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  
  res.json({
    ...request,
    donation: db.donations.find(d => d._id === request.donation),
    donor: db.users.find(u => u._id === request.donor),
    receiver: db.users.find(u => u._id === request.receiver)
  });
});

app.put('/api/requests/:id/approve', authMiddleware, (req, res) => {
  const request = db.requests.find(r => r._id === req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.donor !== req.userId) return res.status(403).json({ message: 'Unauthorized' });
  
  request.status = 'approved';
  request.approvalTime = new Date();
  
  const donation = db.donations.find(d => d._id === request.donation);
  if (donation) donation.status = 'claimed';
  
  res.json(request);
});

app.put('/api/requests/:id/reject', authMiddleware, (req, res) => {
  const request = db.requests.find(r => r._id === req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.donor !== req.userId) return res.status(403).json({ message: 'Unauthorized' });
  
  request.status = 'rejected';
  request.rejectionReason = req.body.reason || '';
  
  res.json(request);
});

app.put('/api/requests/:id/collected', authMiddleware, (req, res) => {
  const request = db.requests.find(r => r._id === req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  
  request.status = 'collected';
  request.collectionTime = new Date();
  
  const donation = db.donations.find(d => d._id === request.donation);
  if (donation) donation.status = 'collected';
  
  res.json(request);
});

app.put('/api/requests/:id/completed', authMiddleware, (req, res) => {
  const request = db.requests.find(r => r._id === req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.receiver !== req.userId) return res.status(403).json({ message: 'Unauthorized' });
  
  request.status = 'completed';
  request.completionTime = new Date();
  
  const donation = db.donations.find(d => d._id === request.donation);
  if (donation) donation.status = 'completed';
  
  res.json(request);
});

// ADMIN ROUTES
app.get('/api/admin/dashboard/stats', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  
  res.json({
    totalDonations: db.donations.length,
    totalRequests: db.requests.length,
    totalUsers: db.users.length,
    donors: db.users.filter(u => u.role === 'donor').length,
    receivers: db.users.filter(u => u.role === 'receiver').length,
    completedTransactions: db.requests.filter(r => r.status === 'completed').length,
    pendingRequests: db.requests.filter(r => r.status === 'pending').length,
    totalQuantityDistributed: db.donations
      .filter(d => d.status === 'completed')
      .reduce((sum, d) => sum + (d.quantity || 0), 0)
  });
});

app.get('/api/admin/users', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  
  res.json(db.users.map(u => {
    const { password, ...userWithoutPassword } = u;
    return userWithoutPassword;
  }));
});

app.put('/api/admin/users/:userId/verify', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  
  const targetUser = db.users.find(u => u._id === req.params.userId);
  if (!targetUser) return res.status(404).json({ message: 'User not found' });
  
  targetUser.isVerified = true;
  res.json(targetUser);
});

app.get('/api/admin/reports/analytics', authMiddleware, (req, res) => {
  const user = db.users.find(u => u._id === req.userId);
  if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  
  const foodTypes = {};
  db.donations.forEach(d => {
    foodTypes[d.foodType] = (foodTypes[d.foodType] || 0) + d.quantity;
  });
  
  const statuses = {};
  db.donations.forEach(d => {
    statuses[d.status] = (statuses[d.status] || 0) + 1;
  });
  
  res.json({
    donationsByType: Object.entries(foodTypes).map(([type, quantity]) => ({ type, quantity })),
    donationsByStatus: Object.entries(statuses).map(([status, count]) => ({ status, count })),
    requestsByStatus: Object.entries(
      db.requests.reduce((acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([status, count]) => ({ status, count })),
    usersByRole: Object.entries(
      db.users.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
      }, {})
    ).map(([role, count]) => ({ role, count }))
  });
});


// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
