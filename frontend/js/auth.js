// auth.js - handles token and user session

function saveAuth(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('role', data.role);
  localStorage.setItem('name', data.name);
  localStorage.setItem('userId', data._id);
}

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  return {
    role: localStorage.getItem('role'),
    name: localStorage.getItem('name'),
    userId: localStorage.getItem('userId'),
  };
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  localStorage.clear();
  window.location.href = '/login.html';
}

// Call this at the top of every protected page
function requireAuth(expectedRole = null) {
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return;
  }
  if (expectedRole) {
    const user = getUser();
    if (user.role !== expectedRole) {
      // Redirect to correct dashboard
      if (user.role === 'student') {
        window.location.href = '/student/dashboard.html';
      } else {
        window.location.href = '/professor/dashboard.html';
      }
    }
  }
}