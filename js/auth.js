// Accounts: who is logged in, log out, and the login check for private pages.
// The logged-in user's id is saved in vr_session.
// Passwords are plain text because this is a classroom demo.

function getCurrentUser() {
  let userId = getData('vr_session');
  if (userId == null) {
    return null;
  }
  let users = getData('vr_users');
  for (let i = 0; i < users.length; i++) {
    if (users[i].id == userId) {
      return users[i];
    }
  }
  return null;
}

function logout() {
  localStorage.removeItem('vr_session');
  location.href = 'index.html';
}

// send guests to the login page, and back to this page after login
function requireLogin(thisPage) {
  let user = getCurrentUser();
  if (user == null) {
    location.href = 'login.html?next=' + encodeURIComponent(thisPage);
  }
  return user;
}

// the page to open after login: only our own pages are allowed
function getNextPage() {
  let next = new URLSearchParams(location.search).get('next');
  if (next == null) {
    return 'index.html';
  }
  let ourPages = ['index.html', 'vehicles.html', 'vehicle.html', 'my-bookings.html', 'notifications.html', 'admin.html'];
  let pageName = next.split('?')[0];
  if (ourPages.includes(pageName)) {
    return next;
  }
  return 'index.html';
}
