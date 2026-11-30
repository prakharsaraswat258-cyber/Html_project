// Login and register pages.

// someone already logged in does not need these pages
if (getCurrentUser() != null) {
  location.href = 'index.html';
}

// keep ?next= on the link between the login and register pages
if (new URLSearchParams(location.search).get('next') != null) {
  let switchLink = document.getElementById('switch-link');
  switchLink.href = switchLink.getAttribute('href') + '?next=' + encodeURIComponent(getNextPage());
}

function showFormError(text) {
  document.getElementById('form-msg').innerHTML = errorBox(text);
}

function findUserByEmail(email) {
  let users = getData('vr_users');
  for (let i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() == email) {
      return users[i];
    }
  }
  return null;
}

// a simple email check: it needs an "@", a "." after the "@", and no spaces
function isValidEmail(email) {
  let at = email.indexOf('@');
  let dot = email.lastIndexOf('.');
  if (email.includes(' ')) {
    return false;
  }
  if (at < 1) {
    return false; // no "@", or nothing before it
  }
  if (dot < at + 2 || dot == email.length - 1) {
    return false; // no "." after the "@", or nothing after the "."
  }
  return true;
}

function login(event) {
  event.preventDefault();
  let email = document.getElementById('email').value.trim().toLowerCase();
  let password = document.getElementById('password').value;

  let user = findUserByEmail(email);
  if (user == null || user.password != password) {
    showFormError('Wrong email or password.');
    return;
  }
  saveData('vr_session', user.id);
  location.href = getNextPage();
}

function register(event) {
  event.preventDefault();
  let name = document.getElementById('name').value.trim();
  let email = document.getElementById('email').value.trim().toLowerCase();
  let password = document.getElementById('password').value;
  let confirmPassword = document.getElementById('confirm').value;

  if (name == '') {
    showFormError('Please enter your name.');
    return;
  }
  if (!isValidEmail(email)) {
    showFormError('Please enter a valid email.');
    return;
  }
  if (findUserByEmail(email) != null) {
    showFormError('This email is already registered.');
    return;
  }
  if (password.length < 6) {
    showFormError('Password must be at least 6 characters.');
    return;
  }
  if (password != confirmPassword) {
    showFormError('Passwords do not match.');
    return;
  }

  let user = { id: 'u' + Date.now(), name: name, email: email, password: password, role: 'user' };
  let users = getData('vr_users');
  users.push(user);
  saveData('vr_users', users);
  saveData('vr_session', user.id);
  location.href = getNextPage();
}
