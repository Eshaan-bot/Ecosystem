// Dashboard JavaScript functionality

// Check if user is logged in
if (!isLoggedIn()) {
  window.location.href = 'auth.html';
}

const userRole = localStorage.getItem('userRole');

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async function() {
  // Show appropriate menu items based on role
  if (userRole === 'donor') {
    document.getElementById('donorMenu').style.display = 'block';
    document.getElementById('donorMenu2').style.display = 'block';
  } else if (userRole === 'receiver') {
    document.getElementById('receiverMenu').style.display = 'block';
  } else if (userRole === 'admin') {
    document.getElementById('adminMenu').style.display = 'block';
    document.getElementById('adminMenu2').style.display = 'block';
    document.getElementById('adminMenu3').style.display = 'block';
  }

  // Load user profile
  await loadUserProfile();
  
  // Load dashboard stats
  await loadDashboardStats();
});

// Load user profile
async function loadUserProfile() {
  try {
    const user = await makeApiCall(`${API_URL}/auth/profile`);
    
    document.getElementById('profileName').value = user.name;
    document.getElementById('profileEmail').value = user.email;
    document.getElementById('profilePhone').value = user.phone;
    document.getElementById('profileLocation').value = user.location;
    document.getElementById('profileOrganization').value = user.organization || '';
  } catch (error) {
    showAlert('Error loading profile: ' + error.message, 'danger');
  }
}

// Update user profile
async function updateProfile(event) {
  event.preventDefault();
  
  const profileData = {
    name: document.getElementById('profileName').value,
    phone: document.getElementById('profilePhone').value,
    location: document.getElementById('profileLocation').value,
    organization: document.getElementById('profileOrganization').value
  };

  try {
    const response = await makeApiCall(
      `${API_URL}/auth/profile`,
      'PUT',
      profileData
    );
    showAlert('Profile updated successfully!', 'success');
  } catch (error) {
    showAlert('Error updating profile: ' + error.message, 'danger');
  }
}

// Load dashboard stats
async function loadDashboardStats() {
  try {
    if (userRole === 'donor') {
      // Load donor statistics
      const donations = await makeApiCall(`${API_URL}/donations/donor/my-donations`);
      const requests = await makeApiCall(`${API_URL}/requests/donor/requests`);
      
      document.getElementById('statDonations').textContent = donations.length;
      document.getElementById('statRequests').textContent = requests.length;
    } else if (userRole === 'receiver') {
      // Load receiver statistics
      const myRequests = await makeApiCall(`${API_URL}/requests/receiver/requests`);
      
      document.getElementById('statDonations').textContent = '0';
      document.getElementById('statRequests').textContent = myRequests.length;
    } else if (userRole === 'admin') {
      // Load admin statistics
      const stats = await makeApiCall(`${API_URL}/admin/dashboard/stats`);
      
      const statsHtml = `
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-users fa-3x text-primary mb-3"></i>
              <h5>Total Users</h5>
              <p class="display-6">${stats.totalUsers}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-apple-alt fa-3x text-success mb-3"></i>
              <h5>Total Donations</h5>
              <p class="display-6">${stats.totalDonations}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-handshake fa-3x text-warning mb-3"></i>
              <h5>Total Requests</h5>
              <p class="display-6">${stats.totalRequests}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-check-circle fa-3x text-info mb-3"></i>
              <h5>Completed Transactions</h5>
              <p class="display-6">${stats.completedTransactions}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-hourglass-half fa-3x text-warning mb-3"></i>
              <h5>Pending Requests</h5>
              <p class="display-6">${stats.pendingRequests}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card">
            <div class="card-body text-center">
              <i class="fas fa-chart-bar fa-3x text-success mb-3"></i>
              <h5>Food Distributed (kg)</h5>
              <p class="display-6">${stats.totalQuantityDistributed}</p>
            </div>
          </div>
        </div>
      `;
      
      document.getElementById('adminStatsContainer').innerHTML = statsHtml;
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Show section
function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll('.section-content').forEach(el => {
    el.style.display = 'none';
  });

  // Remove active class from menu items
  document.querySelectorAll('.menu-link').forEach(el => {
    el.classList.remove('active');
  });

  // Show selected section
  document.getElementById(sectionId).style.display = 'block';
  
  // Add active class to clicked menu item
  event.target.classList.add('active');

  // Load section-specific data
  if (sectionId === 'donations') {
    loadDonations();
  } else if (sectionId === 'requests') {
    loadDonorRequests();
  } else if (sectionId === 'myrequests') {
    loadReceiverRequests();
  } else if (sectionId === 'admin-dashboard') {
    loadDashboardStats();
  } else if (sectionId === 'admin-users') {
    loadAllUsers();
  } else if (sectionId === 'admin-reports') {
    loadAnalyticsReport();
  }
}

// Show add donation form
function showAddDonationForm() {
  document.getElementById('donations').style.display = 'none';
  document.getElementById('addDonationSection').style.display = 'block';
  
  // Update active menu
  document.querySelectorAll('.menu-link').forEach(el => {
    el.classList.remove('active');
  });
}

// Submit add donation
async function submitAddDonation(event) {
  event.preventDefault();

  const donationData = {
    foodType: document.getElementById('donationFoodType').value,
    description: document.getElementById('donationDescription').value,
    quantity: parseFloat(document.getElementById('donationQuantity').value),
    unit: document.getElementById('donationUnit').value,
    preparationTime: document.getElementById('donationPrepTime').value,
    expiryTime: document.getElementById('donationExpiryTime').value,
    pickupLocation: document.getElementById('donationLocation').value,
    specialInstructions: document.getElementById('donationInstructions').value
  };

  try {
    const response = await makeApiCall(
      `${API_URL}/donations/create`,
      'POST',
      donationData
    );

    showAlert('Donation posted successfully! Nearby NGOs will be notified.', 'success');
    
    // Reset form and go back
    document.getElementById('addDonationForm').reset();
    showSection('donations');
    loadDonations();
  } catch (error) {
    showAlert('Error posting donation: ' + error.message, 'danger');
  }
}

// Load donations (for donors)
async function loadDonations() {
  try {
    const donations = await makeApiCall(`${API_URL}/donations/donor/my-donations`);
    
    const html = donations.length === 0 
      ? '<p class="text-muted">You haven\'t posted any donations yet.</p>'
      : donations.map(donation => `
        <div class="card mb-3">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h5 class="card-title">${donation.foodType}</h5>
                <p class="card-text">${donation.description}</p>
                <p><strong>Quantity:</strong> ${donation.quantity} ${donation.unit}</p>
                <p><strong>Location:</strong> ${donation.pickupLocation}</p>
                <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(donation.status)}">${donation.status}</span></p>
              </div>
              <div>
                <button class="btn btn-sm btn-danger" onclick="deleteDonation('${donation._id}')">Delete</button>
              </div>
            </div>
          </div>
        </div>
      `).join('');

    document.getElementById('donationsList').innerHTML = html;
  } catch (error) {
    showAlert('Error loading donations: ' + error.message, 'danger');
  }
}

// Load donation requests for donor
async function loadDonorRequests() {
  try {
    const requests = await makeApiCall(`${API_URL}/requests/donor/requests`);
    
    const html = requests.length === 0 
      ? '<p class="text-muted">No requests for your donations yet.</p>'
      : requests.map(req => `
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">Request from ${req.receiver.name}</h5>
            <p><strong>Food:</strong> ${req.donation.description}</p>
            <p><strong>Message:</strong> ${req.requestMessage || 'No message'}</p>
            <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(req.status)}">${req.status}</span></p>
            ${req.status === 'pending' ? `
              <button class="btn btn-sm btn-success" onclick="approveRequest('${req._id}')">Approve</button>
              <button class="btn btn-sm btn-danger" onclick="rejectRequest('${req._id}')">Reject</button>
            ` : ''}
            ${req.status === 'approved' ? `
              <button class="btn btn-sm btn-info" onclick="markCollected('${req._id}')">Mark as Collected</button>
            ` : ''}
          </div>
        </div>
      `).join('');

    document.getElementById('requestsList').innerHTML = html;
  } catch (error) {
    showAlert('Error loading requests: ' + error.message, 'danger');
  }
}

// Load receiver requests
async function loadReceiverRequests() {
  try {
    const requests = await makeApiCall(`${API_URL}/requests/receiver/requests`);
    
    const html = requests.length === 0 
      ? '<p class="text-muted">You haven\'t made any requests yet.</p>'
      : requests.map(req => `
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">Food: ${req.donation.description}</h5>
            <p><strong>Donor:</strong> ${req.donor.name} (${req.donor.phone})</p>
            <p><strong>Location:</strong> ${req.donation.pickupLocation}</p>
            <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(req.status)}">${req.status}</span></p>
            ${req.status === 'approved' ? `
              <button class="btn btn-sm btn-info" onclick="markCollected('${req._id}')">Mark as Collected</button>
            ` : ''}
            ${req.status === 'collected' ? `
              <button class="btn btn-sm btn-success" onclick="markCompleted('${req._id}')">Mark as Completed</button>
            ` : ''}
          </div>
        </div>
      `).join('');

    document.getElementById('myRequestsList').innerHTML = html;
  } catch (error) {
    showAlert('Error loading requests: ' + error.message, 'danger');
  }
}

// Delete donation
async function deleteDonation(donationId) {
  if (confirm('Are you sure you want to delete this donation?')) {
    try {
      await makeApiCall(`${API_URL}/donations/${donationId}`, 'DELETE');
      showAlert('Donation deleted successfully', 'success');
      loadDonations();
    } catch (error) {
      showAlert('Error deleting donation: ' + error.message, 'danger');
    }
  }
}

// Approve request
async function approveRequest(requestId) {
  try {
    await makeApiCall(`${API_URL}/requests/${requestId}/approve`, 'PUT', {});
    showAlert('Request approved!', 'success');
    loadDonorRequests();
  } catch (error) {
    showAlert('Error approving request: ' + error.message, 'danger');
  }
}

// Reject request
async function rejectRequest(requestId) {
  const reason = prompt('Enter rejection reason (optional):');
  try {
    await makeApiCall(`${API_URL}/requests/${requestId}/reject`, 'PUT', { rejectionReason: reason || '' });
    showAlert('Request rejected', 'success');
    loadDonorRequests();
  } catch (error) {
    showAlert('Error rejecting request: ' + error.message, 'danger');
  }
}

// Mark as collected
async function markCollected(requestId) {
  try {
    await makeApiCall(`${API_URL}/requests/${requestId}/collected`, 'PUT', {});
    showAlert('Marked as collected!', 'success');
    if (userRole === 'donor') {
      loadDonorRequests();
    } else {
      loadReceiverRequests();
    }
  } catch (error) {
    showAlert('Error updating status: ' + error.message, 'danger');
  }
}

// Mark as completed
async function markCompleted(requestId) {
  try {
    await makeApiCall(`${API_URL}/requests/${requestId}/completed`, 'PUT', {});
    showAlert('Transaction completed!', 'success');
    loadReceiverRequests();
  } catch (error) {
    showAlert('Error completing transaction: ' + error.message, 'danger');
  }
}

// Load all users (admin)
async function loadAllUsers() {
  try {
    const users = await makeApiCall(`${API_URL}/admin/users`);
    
    const html = users.map(user => `
      <div class="card mb-3">
        <div class="card-body">
          <h5 class="card-title">${user.name}</h5>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Phone:</strong> ${user.phone}</p>
          <p><strong>Role:</strong> <span class="badge bg-primary">${user.role}</span></p>
          <p><strong>Organization:</strong> ${user.organization || 'N/A'}</p>
          <p><strong>Status:</strong> ${user.isVerified ? '<span class="badge bg-success">Verified</span>' : '<span class="badge bg-warning">Unverified</span>'}</p>
          ${!user.isVerified ? `
            <button class="btn btn-sm btn-success" onclick="verifyUser('${user._id}')">Verify User</button>
          ` : ''}
        </div>
      </div>
    `).join('');

    document.getElementById('usersListContainer').innerHTML = html;
  } catch (error) {
    showAlert('Error loading users: ' + error.message, 'danger');
  }
}

// Verify user (admin)
async function verifyUser(userId) {
  try {
    await makeApiCall(`${API_URL}/admin/users/${userId}/verify`, 'PUT', {});
    showAlert('User verified successfully', 'success');
    loadAllUsers();
  } catch (error) {
    showAlert('Error verifying user: ' + error.message, 'danger');
  }
}

// Load analytics report (admin)
async function loadAnalyticsReport() {
  try {
    const report = await makeApiCall(`${API_URL}/admin/reports/analytics`);
    
    let html = '<h5>Donations by Type</h5>';
    html += '<table class="table table-striped mb-4">';
    html += '<thead><tr><th>Food Type</th><th>Count</th><th>Total Quantity</th></tr></thead><tbody>';
    report.donationsByType.forEach(item => {
      html += `<tr><td>${item._id || 'Unknown'}</td><td>${item.count}</td><td>${item.totalQuantity}</td></tr>`;
    });
    html += '</tbody></table>';

    html += '<h5>Donations by Status</h5>';
    html += '<table class="table table-striped mb-4">';
    html += '<thead><tr><th>Status</th><th>Count</th></tr></thead><tbody>';
    report.donationsByStatus.forEach(item => {
      html += `<tr><td>${item._id}</td><td>${item.count}</td></tr>`;
    });
    html += '</tbody></table>';

    html += '<h5>Users by Role</h5>';
    html += '<table class="table table-striped">';
    html += '<thead><tr><th>Role</th><th>Count</th></tr></thead><tbody>';
    report.usersByRole.forEach(item => {
      html += `<tr><td>${item._id}</td><td>${item.count}</td></tr>`;
    });
    html += '</tbody></table>';

    document.getElementById('reportsContainer').innerHTML = html;
  } catch (error) {
    showAlert('Error loading report: ' + error.message, 'danger');
  }
}

// Get status color
function getStatusColor(status) {
  const colors = {
    'available': 'success',
    'claimed': 'info',
    'collected': 'warning',
    'completed': 'secondary',
    'pending': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'expired': 'danger'
  };
  return colors[status] || 'secondary';
}

// Expose functions to global scope
window.showSection = showSection;
window.showAddDonationForm = showAddDonationForm;
window.submitAddDonation = submitAddDonation;
window.loadDonations = loadDonations;
window.loadDonorRequests = loadDonorRequests;
window.loadReceiverRequests = loadReceiverRequests;
window.deleteDonation = deleteDonation;
window.approveRequest = approveRequest;
window.rejectRequest = rejectRequest;
window.markCollected = markCollected;
window.markCompleted = markCompleted;
window.loadAllUsers = loadAllUsers;
window.verifyUser = verifyUser;
window.loadAnalyticsReport = loadAnalyticsReport;
window.updateProfile = updateProfile;
