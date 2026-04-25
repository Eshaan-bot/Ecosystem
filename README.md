# Food Waste Management System

A comprehensive web-based platform designed to connect food donors (restaurants, households, event organizers) with food receivers (NGOs, shelters, and needy individuals) to reduce food wastage and enable efficient redistribution of surplus food.

## Project Overview

The Food Waste Management System includes:
- **Frontend**: HTML, CSS, JavaScript with Bootstrap for responsive design
- **Backend**: Node.js with Express.js for API endpoints
- **Database**: MongoDB for storing user profiles, donations, requests, and feedback

## System Features

### 1. User Registration and Authentication
- Separate registration for Donors, Receivers, and Admin
- Secure login with encrypted passwords
- Role-based access control (RBAC)
- JWT token-based authentication

### 2. Food Donation Module
- Donors can upload surplus food details:
  - Food type and description
  - Quantity and preparation time
  - Expiry time and pickup location
- Automatic donation ID generation
- Real-time timestamp recording
- Status tracking (Available, Claimed, Collected, Completed)

### 3. Food Request and Claim Module
- Receivers browse available food listings
- Submit donation requests with messages
- Real-time status updates
- Request approval/rejection workflow

### 4. Location and Notification Module
- GPS-based location tracking
- Search donations by location and radius
- Automated notifications for nearby NGOs
- Email/SMS notifications (can be integrated)

### 5. Administrative Dashboard
- Monitor all donations and requests
- User verification and management
- Generate analytical reports
- Track food waste reduction metrics

## Project Structure

```
Ecosystem/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── FoodDonation.js
│   │   ├── DonationRequest.js
│   │   └── Feedback.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── donationController.js
│   │   ├── requestController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── requestRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   └── main.js
│   ├── pages/
│   │   ├── auth.html
│   │   ├── browse-donations.html
│   │   ├── dashboard.html
│   │   └── dashboard.js
│   └── assets/
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager
- Modern web browser

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file with the following variables:**
   ```
   MONGODB_URI=mongodb://localhost:27017/food-waste-management
   PORT=5000
   JWT_SECRET=your-secret-key-here
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   ```bash
   mongod
   ```

5. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

The backend API will run at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Update API endpoint in js/auth.js:**
   ```javascript
   const API_URL = 'http://localhost:5000/api';
   ```

3. **Serve the frontend using a local server:**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Or using Node.js
   npx http-server
   ```

4. **Access the application:**
   Open your browser and navigate to `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Donations
- `POST /api/donations/create` - Create new donation
- `GET /api/donations/available` - Get all available donations
- `GET /api/donations/:id` - Get donation details
- `PUT /api/donations/:id/status` - Update donation status
- `DELETE /api/donations/:id` - Delete donation
- `GET /api/donations/search` - Search donations by location

### Requests
- `POST /api/requests/create` - Create donation request
- `GET /api/requests/:id` - Get request details
- `GET /api/requests/donor/requests` - Get requests for donor
- `GET /api/requests/receiver/requests` - Get receiver's requests
- `PUT /api/requests/:id/approve` - Approve request
- `PUT /api/requests/:id/reject` - Reject request
- `PUT /api/requests/:id/collected` - Mark as collected
- `PUT /api/requests/:id/completed` - Mark as completed

### Admin
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/donations` - Get all donations
- `GET /api/admin/requests` - Get all requests
- `PUT /api/admin/users/:userId/verify` - Verify user
- `GET /api/admin/reports/analytics` - Get analytics report

## User Roles

### 1. Donor
- Register as individual or organization
- Post available food donations
- Receive requests from NGOs
- Approve/Reject requests
- Track donation status
- View donor dashboard

### 2. Receiver (NGO/Shelter)
- Register organization details
- Browse available donations
- Submit donation requests
- Track request status
- Mark as collected/completed
- View receiver dashboard

### 3. Admin
- Verify users
- Monitor all donations and requests
- Manage user accounts
- Generate analytics reports
- Track food waste reduction metrics

## Database Schema

### User
```javascript
{
  name, email, password (hashed), phone, role, 
  organization, location, latitude, longitude,
  profileImage, isVerified, createdAt, updatedAt
}
```

### FoodDonation
```javascript
{
  donationId, donor, foodType, description, quantity, unit,
  preparationTime, expiryTime, pickupLocation, 
  latitude, longitude, status, imageUrl, 
  specialInstructions, createdAt, updatedAt
}
```

### DonationRequest
```javascript
{
  requestId, donation, receiver, donor, status,
  requestMessage, approvalTime, collectionTime, 
  completionTime, rejectionReason, createdAt, updatedAt
}
```

### Feedback
```javascript
{
  donation, request, giver, receiver, rating, 
  comment, createdAt
}
```

## Security Features

- **Password Encryption**: bcryptjs for secure password hashing
- **JWT Authentication**: Token-based authentication for API endpoints
- **Role-Based Access Control**: Different permissions for each user role
- **Input Validation**: Server-side validation of all inputs
- **CORS Protection**: Cross-Origin Resource Sharing configured
- **Database Security**: MongoDB connection string and credentials in .env
- **Activity Logging**: Track all transactions for transparency

## Expected Outcomes

The implementation of this platform aims to:
- Reduce food wastage at source
- Enable efficient redistribution of surplus food
- Improve transparency in donation processes
- Provide statistical insights for policy-making
- Encourage community participation in sustainable waste management
- Create a sustainable food ecosystem

## Technology Stack

**Frontend:**
- HTML5
- CSS3
- JavaScript (ES6+)
- Bootstrap 5
- Font Awesome Icons

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose ORM
- bcryptjs (Password hashing)
- jsonwebtoken (JWT)
- cors (Cross-Origin Resource Sharing)
- dotenv (Environment variables)

## Future Enhancements

1. Real-time notifications using Socket.io
2. Email/SMS integration for notifications
3. Payment integration for donations
4. Mobile app for iOS and Android
5. Advanced analytics and dashboards
6. AI-based food matching recommendations
7. Carbon footprint calculation
8. Integration with food delivery services
9. Blockchain for transparency
10. Multi-language support

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or check your connection string
- Verify MONGODB_URI in .env file

### CORS Error
- Check that API_URL in frontend matches your backend URL
- Ensure CORS is enabled in Express middleware

### Authentication Errors
- Clear localStorage and login again
- Check JWT_SECRET is set correctly in .env
- Verify token expiration time

### Port Already in Use
- Change PORT in .env file
- Or kill the process using the port

## License

This project is open source and available for educational and non-commercial purposes.

## Support

For issues, questions, or feature requests, please contact:
- Email: info@foodwaste.com
- Phone: +1 (555) 123-4567

## Contributing

We welcome contributions! Please feel free to:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## Deployment

### Heroku Deployment (Backend)

1. Install Heroku CLI
2. Create Heroku app: `heroku create your-app-name`
3. Set environment variables: `heroku config:set MONGODB_URI=your-mongo-url`
4. Deploy: `git push heroku main`

### Netlify Deployment (Frontend)

1. Push frontend folder to GitHub
2. Connect to Netlify
3. Build command: (leave blank for static files)
4. Publish directory: `frontend`

### AWS/Azure Deployment

Refer to cloud provider documentation for Node.js and static site deployment.

---

**Last Updated:** 2024
**Version:** 1.0.0
