# Food Waste Management System - Installation Guide

## Complete Step-by-Step Installation

This guide will walk you through setting up the entire Food Waste Management System from scratch.

## Requirements

- **Node.js** 14.x or higher (https://nodejs.org/)
- **MongoDB** Community Edition (https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)
- **VS Code** or any code editor
- **Postman** or similar tool (optional, for API testing)

## Part 1: MongoDB Setup

### Windows

1. Download MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Run the installer (.msi file)
3. Follow the installation wizard
4. Choose "Install MongoDB as a Windows Service" option
5. Complete the installation
6. Open Command Prompt and run: `mongod`
7. MongoDB will start and listen on port 27017

### Mac

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux (Ubuntu/Debian)

```bash
# Import the MongoDB GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
```

### Verify MongoDB Installation

Open a new terminal and run:
```bash
mongo
# or for newer versions
mongosh
```

You should see a MongoDB shell prompt.

## Part 2: Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd Ecosystem/backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- express (Web framework)
- mongoose (MongoDB ORM)
- bcryptjs (Password encryption)
- jsonwebtoken (Authentication)
- cors (Cross-origin resource sharing)
- dotenv (Environment variables)
- nodemailer (Email service)

### Step 3: Configure Environment Variables

Create/Edit the `.env` file in the backend directory:

```
MONGODB_URI=mongodb://localhost:27017/food-waste-management
PORT=5000
JWT_SECRET=your-very-secure-secret-key-change-this-in-production
NODE_ENV=development
```

### Step 4: Seed Database with Demo Data (Optional)

```bash
node seed-data.js
```

This will create:
- 5 test users (2 donors, 2 receivers, 1 admin)
- 6 sample food donations
- 2 sample donation requests

Test credentials will be displayed in the console.

### Step 5: Start Backend Server

```bash
npm start
```

Expected output:
```
Server is running on port 5000
MongoDB connected
```

**Backend is now ready!** ✓

## Part 3: Frontend Setup

### Step 1: Open New Terminal and Navigate

```bash
cd Ecosystem/frontend
```

### Step 2: Verify API Configuration

Check that `js/auth.js` has the correct API URL:

```javascript
const API_URL = 'http://localhost:5000/api';
```

### Step 3: Start Local Server

**Option 1: Using Python 3**
```bash
python -m http.server 8000
```

**Option 2: Using Node.js**
```bash
npx http-server
```

**Option 3: Using VS Code Live Server**
- Install "Live Server" extension in VS Code
- Right-click on `index.html`
- Select "Open with Live Server"

Server will start on `http://localhost:8000`

**Frontend is now ready!** ✓

## Part 4: Accessing the Application

1. Open your browser
2. Go to `http://localhost:8000`
3. You should see the Food Waste Management System homepage

### First Time Access

**Option 1: Create New Account**
1. Click "Login / Register"
2. Go to "Register" tab
3. Fill in the form
4. Click "Register"
5. You'll be logged in automatically

**Option 2: Use Demo Accounts**

If you ran `seed-data.js`, you can use these credentials:

**Donor:**
- Email: john@restaurant.com
- Password: Test123456

**Receiver:**
- Email: contact@hopefoundation.com
- Password: Test123456

**Admin:**
- Email: admin@foodwaste.com
- Password: Admin123456

## Part 5: Testing the System

### Test Donor Flow

1. Login as donor (john@restaurant.com / Test123456)
2. Click "Dashboard"
3. In sidebar, click "My Donations"
4. Click "Add New Donation"
5. Fill in donation details:
   - Food Type: Cooked Meal
   - Description: Fresh pasta
   - Quantity: 10
   - Unit: portions
   - Preparation Time: Now
   - Expiry Time: +4 hours
   - Pickup Location: Your address
6. Click "Post Donation"

### Test Receiver Flow

1. Login as receiver (contact@hopefoundation.com / Test123456)
2. Click "Browse Donations"
3. You should see donations posted by donors
4. Click "Request This Food" on a donation
5. Go to Dashboard → "My Requests"
6. You'll see your request status

### Test Approval Flow

1. Login as donor
2. Go to Dashboard → "Donation Requests"
3. You should see requests from receivers
4. Click "Approve" to accept
5. Receiver will see status updated to "approved"

## Part 6: API Testing (Optional)

You can test API endpoints using Postman:

1. Install Postman from https://www.postman.com/downloads/
2. Create a new request
3. Test endpoints like:

**Register User:**
```
POST http://localhost:5000/api/auth/register
Headers: Content-Type: application/json

Body:
{
  "name": "Test User",
  "email": "test@test.com",
  "password": "Test123456",
  "phone": "1234567890",
  "role": "donor",
  "location": "Test City"
}
```

**Get Available Donations:**
```
GET http://localhost:5000/api/donations/available
```

See `backend/API_DOCS.html` for complete API documentation.

## Troubleshooting

### MongoDB Connection Error

**Problem:** "Cannot connect to MongoDB"

**Solution:**
1. Make sure MongoDB is running: `mongod`
2. Check MONGODB_URI in `.env` file
3. Verify MongoDB is listening on port 27017

### Port Already in Use

**Problem:** "Port 5000 already in use"

**Solution:**
```bash
# Change PORT in .env to 5001
PORT=5001

# Or kill the process (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or kill the process (Mac/Linux)
lsof -i :5000
kill -9 <PID>
```

### CORS Errors

**Problem:** "Access to XMLHttpRequest blocked by CORS policy"

**Solution:**
1. Make sure backend is running
2. Check API_URL in `frontend/js/auth.js` matches backend URL
3. Clear browser cache: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
4. Restart backend server

### Frontend Not Loading

**Problem:** "Cannot GET /"

**Solution:**
1. Make sure you're accessing `http://localhost:8000`
2. Make sure local server is running
3. Navigate to `http://localhost:8000/index.html`

### Login Issues

**Problem:** "Invalid credentials" even with correct username

**Solution:**
1. Make sure you created the account first
2. Check email is lowercase in database
3. Clear browser localStorage: F12 → Application → Storage → Clear All
4. Try again

## File Structure Verification

Make sure you have these files:

```
Ecosystem/
├── backend/
│   ├── models/
│   │   ├── User.js ✓
│   │   ├── FoodDonation.js ✓
│   │   ├── DonationRequest.js ✓
│   │   └── Feedback.js ✓
│   ├── controllers/
│   │   ├── authController.js ✓
│   │   ├── donationController.js ✓
│   │   ├── requestController.js ✓
│   │   └── adminController.js ✓
│   ├── routes/
│   │   ├── authRoutes.js ✓
│   │   ├── donationRoutes.js ✓
│   │   ├── requestRoutes.js ✓
│   │   └── adminRoutes.js ✓
│   ├── middleware/
│   │   └── auth.js ✓
│   ├── server.js ✓
│   ├── package.json ✓
│   ├── .env ✓
│   ├── seed-data.js ✓
│   └── API_DOCS.html ✓
├── frontend/
│   ├── index.html ✓
│   ├── css/
│   │   └── style.css ✓
│   ├── js/
│   │   ├── auth.js ✓
│   │   └── main.js ✓
│   ├── pages/
│   │   ├── auth.html ✓
│   │   ├── browse-donations.html ✓
│   │   ├── dashboard.html ✓
│   │   └── dashboard.js ✓
│   └── assets/
├── README.md ✓
├── QUICKSTART.md ✓
└── INSTALLATION.md ✓
```

## Next Steps

1. **Customize**: Update colors, logos, and branding
2. **Add Features**: Implement email notifications, image uploads
3. **Test**: Thoroughly test all features
4. **Deploy**: Deploy to cloud platforms (Heroku, AWS, Azure)
5. **Monitor**: Set up logging and monitoring

## Getting Help

- Check README.md for detailed documentation
- Read QUICKSTART.md for common tasks
- Review API_DOCS.html for API reference
- Check terminal logs for error messages
- Verify all prerequisites are installed

## Security Checklist

Before deploying to production:
- [ ] Change JWT_SECRET in .env
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure MongoDB Atlas (cloud) instead of localhost
- [ ] Set up environment variables on hosting platform
- [ ] Enable rate limiting
- [ ] Set up logging and monitoring
- [ ] Perform security audit
- [ ] Test all authentication flows

---

**Installation Complete!** 🎉

You now have a fully functional Food Waste Management System.

For more information, see:
- [README.md](README.md) - Full documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick reference
- [API Documentation](backend/API_DOCS.html) - API endpoints

**Happy coding!** 🚀
