// Main JavaScript for Food Waste Management System

// Load dashboard statistics
async function loadDashboardStats() {
  try {
    // Only load stats if user is logged in and is admin
    if (isLoggedIn() && localStorage.getItem('userRole') === 'admin') {
      const response = await makeApiCall(`${API_URL}/admin/dashboard/stats`);
      
      if (document.getElementById('impactDonations')) {
        document.getElementById('impactDonations').textContent = response.totalDonations || 0;
      }
      if (document.getElementById('impactRequests')) {
        document.getElementById('impactRequests').textContent = response.completedTransactions || 0;
      }
      if (document.getElementById('impactFood')) {
        document.getElementById('impactFood').textContent = response.totalQuantityDistributed || 0;
      }
      if (document.getElementById('impactUsers')) {
        document.getElementById('impactUsers').textContent = response.totalUsers || 0;
      }
    }
  } catch (error) {
    console.log('Stats not available (user not logged in or not admin)');
  }
}

// Load available donations
async function loadAvailableDonations() {
  try {
    const response = await makeApiCall(`${API_URL}/donations/available`);
    displayDonations(response, 'availableDonationsContainer');
  } catch (error) {
    console.error('Error loading donations:', error);
  }
}

// Display donations in UI
function displayDonations(donations, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (donations.length === 0) {
    container.innerHTML = '<p class="text-center text-muted">No donations available at the moment.</p>';
    return;
  }

  container.innerHTML = donations.map(donation => `
    <div class="col-md-6 col-lg-4">
      <div class="donation-card">
        <div class="donation-card-header">
          <div>
            <h5 class="mb-0">${donation.foodType}</h5>
            <small>${donation.quantity} ${donation.unit}</small>
          </div>
          <span class="donation-status status-${donation.status}">${donation.status}</span>
        </div>
        <div class="donation-card-body">
          <p><strong>Description:</strong> ${donation.description}</p>
          <p><strong>Pickup Location:</strong> ${donation.pickupLocation}</p>
          <p><strong>Expiry Time:</strong> ${new Date(donation.expiryTime).toLocaleString()}</p>
          <p><strong>Donor:</strong> ${donation.donor?.name || 'Anonymous'}</p>
          <p><strong>Phone:</strong> ${donation.donor?.phone || 'N/A'}</p>
          ${donation.specialInstructions ? `<p><strong>Special Instructions:</strong> ${donation.specialInstructions}</p>` : ''}
          <button class="btn btn-primary btn-sm" onclick="viewDonationDetails('${donation._id}')">View Details</button>
          ${isLoggedIn() && localStorage.getItem('userRole') === 'receiver' ? 
            `<button class="btn btn-success btn-sm ms-2" onclick="requestFood('${donation._id}')">Request This Food</button>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// View donation details
async function viewDonationDetails(donationId) {
  try {
    const donation = await makeApiCall(`${API_URL}/donations/${donationId}`);
    
    const modalContent = `
      <h5>${donation.foodType}</h5>
      <p><strong>Description:</strong> ${donation.description}</p>
      <p><strong>Quantity:</strong> ${donation.quantity} ${donation.unit}</p>
      <p><strong>Preparation Time:</strong> ${new Date(donation.preparationTime).toLocaleString()}</p>
      <p><strong>Expiry Time:</strong> ${new Date(donation.expiryTime).toLocaleString()}</p>
      <p><strong>Pickup Location:</strong> ${donation.pickupLocation}</p>
      <p><strong>Donor:</strong> ${donation.donor.name}</p>
      <p><strong>Phone:</strong> ${donation.donor.phone}</p>
      <p><strong>Organization:</strong> ${donation.donor.organization || 'N/A'}</p>
      <p><strong>Status:</strong> <span class="donation-status status-${donation.status}">${donation.status}</span></p>
      ${donation.specialInstructions ? `<p><strong>Special Instructions:</strong> ${donation.specialInstructions}</p>` : ''}
    `;

    showModal('Donation Details', modalContent);
  } catch (error) {
    showAlert(error.message, 'danger');
  }
}

// Request food
async function requestFood(donationId) {
  if (!isLoggedIn()) {
    showAlert('Please login to request food', 'warning');
    window.location.href = '/pages/auth.html';
    return;
  }

  const message = prompt('Add a message for the donor (optional):');
  
  try {
    const response = await makeApiCall(
      `${API_URL}/requests/create`,
      'POST',
      {
        donationId: donationId,
        requestMessage: message || ''
      }
    );

    showAlert('Request submitted successfully! Please wait for donor approval.', 'success');
    loadAvailableDonations();
  } catch (error) {
    showAlert(error.message, 'danger');
  }
}

// Show modal
function showModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal fade';
  modal.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">${title}</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
  modal.addEventListener('hidden.bs.modal', () => modal.remove());
}

// Search donations by location
async function searchDonationsByLocation(latitude, longitude, radius = 10) {
  try {
    const response = await makeApiCall(
      `${API_URL}/donations/search?latitude=${latitude}&longitude=${longitude}&radius=${radius}`
    );
    return response;
  } catch (error) {
    console.error('Error searching donations:', error);
    return [];
  }
}

// Get user's current location
function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        error => reject(error)
      );
    } else {
      reject(new Error('Geolocation is not supported by this browser.'));
    }
  });
}

// Format date
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Validate email
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Validate phone number
function validatePhone(phone) {
  const re = /^[\d\s\+\-\(\)]{10,}$/;
  return re.test(phone);
}

// Initialize tooltips and popovers
document.addEventListener('DOMContentLoaded', function() {
  loadDashboardStats();
  
  // Initialize Bootstrap tooltips
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });
});

// Export functions for use in other files
window.viewDonationDetails = viewDonationDetails;
window.requestFood = requestFood;
window.getCurrentLocation = getCurrentLocation;
window.searchDonationsByLocation = searchDonationsByLocation;
window.formatDate = formatDate;
window.validateEmail = validateEmail;
window.validatePhone = validatePhone;
window.showAlert = showAlert;
