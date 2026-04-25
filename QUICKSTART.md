# Quick Start Guide - Food Waste Management System

## Getting Started in 5 Minutes

### Prerequisites
- Node.js installed (https://nodejs.org/)
- MongoDB installed locally (https://www.mongodb.com/try/download/community)
- A code editor (VS Code recommended)

## Step 1: Start MongoDB

**Windows:**
```bash
mongod
```

**Mac/Linux:**
```bash
brew services start mongodb-community
```

## Step 2: Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Start the server
npm start
```

Expected output:
```
Server is running on port 5000
MongoDB connected
```

## Step 3: Setup Frontend

Open a new terminal window:

```bash
# Navigate to frontend folder
cd frontend

# Start a local server (choose one)

# Option 1: Using Python 3
python -m http.server 8000

# Option 2: Using Node.js
npx http-server
```

## Step 4: Access the Application

Open your browser and go to: **http://localhost:8000**

## Step 5: Test the System

### Create Test Accounts

#### Donor Account
1. Go to Login/Register page
2. Click "Register" tab
3. Fill in details:
   - Name: Test Donor
   - Email: donor@test.com
   - Password: Test123!
   - Phone: 1234567890
   - Role: Donor
   - Location: Your City

#### Receiver Account
1. Open a new browser tab/window
2. Go to Login/Register page
3. Fill in details:
   - Name: Test NGO
   - Email: receiver@test.com
   - Password: Test123!
   - Phone: 9876543210
   - Role: Receiver
   - Organization: Test NGO
   - Location: Your City

### Test Donation Flow

**As Donor:**
1. Login with donor account
2. Go to Dashboard
3. Click "My Donations"
4. Click "Add New Donation"
5. Fill donation details and submit

**As Receiver:**
1. Login with receiver account in another browser/tab
2. Go to "Browse Donations"
3. Find the donation posted by donor
4. Click "Request This Food"
5. Go back to Donor account
6. Check "Donation Requests"
7. Approve the request

## Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB is running: `mongod`
- Check MONGODB_URI in backend/.env

### "Port 5000 already in use"
- Change PORT in backend/.env to 5001 or higher
- Or kill the process using port 5000

### CORS Errors
- Clear browser cache
- Restart the backend server
- Make sure API_URL matches your backend URL

### Frontend not loading
- Check that you're accessing http://localhost:8000
- Clear browser cache
- Make sure local server is running

## Project Structure Overview

```
Ecosystem/
├── backend/
│   ├── models/         # Database models
│   ├── controllers/    # Business logic
│   ├── routes/         # API endpoints
│   ├── server.js       # Main server file
│   └── package.json
├── frontend/
│   ├── pages/         # HTML pages
│   ├── css/           # Stylesheets
│   ├── js/            # JavaScript files
│   └── index.html     # Home page
└── README.md
```

## Key Features to Try

1. **Browse Donations** - View all available food donations
2. **Post Donation** - Add a new food donation (as Donor)
3. **Request Food** - Submit a request for food (as Receiver)
4. **Approve Requests** - Review and approve requests (as Donor)
5. **Track Status** - Monitor donation and request status
6. **Dashboard** - View your activity and statistics

## API Testing

You can test API endpoints using Postman or similar tools:

```bash
# Example: Register User
POST http://localhost:5000/api/auth/register
{
  "name": "Test User",
  "email": "test@test.com",
  "password": "Test123!",
  "phone": "1234567890",
  "role": "donor",
  "location": "Test City"
}

# Example: Login
POST http://localhost:5000/api/auth/login
{
  "email": "test@test.com",
  "password": "Test123!"
}

# Example: Get Available Donations
GET http://localhost:5000/api/donations/available

# Example: Create Donation (requires auth token)
POST http://localhost:5000/api/donations/create
Headers: Authorization: Bearer {token}
{
  "foodType": "cooked_meal",
  "description": "Fresh home cooked meal",
  "quantity": 5,
  "unit": "kg",
  "preparationTime": "2024-04-21T10:00:00",
  "expiryTime": "2024-04-21T14:00:00",
  "pickupLocation": "123 Main Street"
}
```

## Next Steps

1. **Customize**: Update colors, fonts, and branding
2. **Add Features**: Implement email notifications, image uploads, etc.
3. **Deploy**: Deploy to Heroku, AWS, or Azure
4. **Scale**: Add more features like real-time notifications, mobile app
5. **Monitor**: Set up logging and monitoring for production

## Support

If you encounter any issues:
1. Check the README.md for detailed documentation
2. Review error logs in terminal
3. Clear browser cache and localStorage
4. Restart both frontend and backend servers

## Production Checklist

Before deploying to production:
- [ ] Change JWT_SECRET in .env
- [ ] Set NODE_ENV=production
- [ ] Configure MongoDB cloud database
- [ ] Enable HTTPS
- [ ] Set up email/SMS notifications
- [ ] Configure backup strategy
- [ ] Set up monitoring and logging
- [ ] Test all user flows
- [ ] Security audit

---

**Happy Coding!** 🚀

For more information, see [README.md](README.md)
