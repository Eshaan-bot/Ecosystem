// API Configuration
const API_URL = 'http://localhost:5000/api';

// Auth functions
function setAuthToken(token) {
  localStorage.setItem('authToken', token);
  updateNavBar();
}

function getAuthToken() {
  return localStorage.getItem('authToken');
}

function isLoggedIn() {
  return getAuthToken() !== null;
}

function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userId');
  updateNavBar();
  window.location.href = '/index.html';
}

function updateNavBar() {
  const authLink = document.getElementById('authLink');
  const dashboardLink = document.getElementById('dashboardLink');
  const logoutBtn = document.getElementById('logoutBtn');

  if (isLoggedIn()) {
    if (authLink) authLink.style.display = 'none';
    if (dashboardLink) dashboardLink.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'block';
  } else {
    if (authLink) authLink.style.display = 'block';
    if (dashboardLink) dashboardLink.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'none';
  }
}

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json'
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

async function makeApiCall(url, method = 'GET', data = null) {
  const options = {
    method,
    headers: getHeaders()
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);

    if (response.status === 401) {
      logout();
      throw new Error('Unauthorized. Please login again.');
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'An error occurred');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// Registration
async function registerUser(formData) {
  try {
    const response = await makeApiCall(
      `${API_URL}/auth/register`,
      'POST',
      formData
    );

    if (response.token) {
      setAuthToken(response.token);
      localStorage.setItem('userRole', response.role);
      localStorage.setItem('userId', response.userId);
      showAlert('Registration successful!', 'success');
      setTimeout(() => {
        window.location.href = '/pages/dashboard.html';
      }, 1000);
    }
  } catch (error) {
    showAlert(error.message, 'danger');
  }
}

// Login
async function loginUser(email, password) {
  try {
    const response = await makeApiCall(
      `${API_URL}/auth/login`,
      'POST',
      { email, password }
    );

    if (response.token) {
      setAuthToken(response.token);
      localStorage.setItem('userRole', response.role);
      localStorage.setItem('userId', response.userId);
      showAlert('Login successful!', 'success');
      setTimeout(() => {
        window.location.href = '/pages/dashboard.html';
      }, 1000);
    }
  } catch (error) {
    showAlert(error.message, 'danger');
  }
}

// Handle login form submission
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  if (!email || !password) {
    showAlert('Please enter both email and password', 'warning');
    return;
  }
  
  loginUser(email, password);
}

// Handle register form submission
function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const phone = document.getElementById('registerPhone').value;
  const role = document.getElementById('registerRole').value;
  const location = document.getElementById('registerLocation').value;
  const organization = document.getElementById('registerOrganization').value;
  
  if (!name || !email || !password || !phone || !role || !location) {
    showAlert('Please fill in all required fields', 'warning');
    return;
  }
  
  const formData = {
    name,
    email,
    password,
    phone,
    role,
    location,
    organization: role === 'receiver' ? organization : ''
  };
  
  registerUser(formData);
}

// Utility function to show alerts
function showAlert(message, type = 'info') {
  const alertDiv = document.getElementById('alertContainer');
  if (!alertDiv) {
    const container = document.querySelector('.container') || document.body;
    const div = document.createElement('div');
    div.id = 'alertContainer';
    container.insertBefore(div, container.firstChild);
  }

  const alert = document.createElement('div');
  alert.className = `alert alert-${type} alert-dismissible fade show`;
  alert.role = 'alert';
  alert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  document.getElementById('alertContainer').appendChild(alert);

  setTimeout(() => {
    alert.remove();
  }, 5000);
}

// Update navbar on page load
document.addEventListener('DOMContentLoaded', function() {
  updateNavBar();
  
  // Handle role selection to show/hide organization field
  const roleSelect = document.getElementById('registerRole');
  if (roleSelect) {
    roleSelect.addEventListener('change', function() {
      const orgField = document.getElementById('organizationField');
      if (this.value === 'receiver') {
        orgField.style.display = 'block';
        document.getElementById('registerOrganization').required = true;
      } else {
        orgField.style.display = 'none';
        document.getElementById('registerOrganization').required = false;
      }
    });
  }
});
