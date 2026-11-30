// The navbar for every page, plus small helpers used by many pages.

// make text safe before putting it into innerHTML
function esc(text) {
  text = String(text);
  text = text.replaceAll('&', '&amp;');
  text = text.replaceAll('<', '&lt;');
  text = text.replaceAll('>', '&gt;');
  text = text.replaceAll('"', '&quot;');
  return text;
}

// photo box for a vehicle: a drawing of its type (images/car.svg etc.).
// If the vehicle has a real photo, the photo covers the drawing.
// If the photo file is missing, the photo is hidden and the drawing shows.
function photoHtml(vehicle) {
  let type = vehicle.type.toLowerCase();
  let html = '<div class="photo is-' + type + '">';
  html += '<img class="art" src="images/' + type + '.svg" alt="">';
  if (vehicle.image) {
    html += '<img class="real-photo" src="' + esc(vehicle.image) + '" alt="' + esc(vehicle.name) + '" onerror="this.style.display=\'none\'">';
  }
  html += '</div>';
  return html;
}

// simple message boxes (green = ok, red = error)
function okBox(text) {
  return '<div class="msg msg-ok">' + esc(text) + '</div>';
}

function errorBox(text) {
  return '<div class="msg msg-bad">' + esc(text) + '</div>';
}

// draw the navbar. Called again when the notification count changes.
function showNavbar() {
  let user = getCurrentUser();

  // name of this page, e.g. "vehicles.html"
  // (some hosts drop ".html" from the address, so add it back)
  let page = location.pathname.split('/').pop();
  if (page == '') {
    page = 'index.html';
  }
  if (!page.includes('.')) {
    page = page + '.html';
  }

  let html = '<nav class="navbar"><div class="inner">';
  html += '<a class="logo" href="index.html"><span class="wheel"></span> Vehicle Rental</a>';
  html += '<div class="nav-links">';

  if (user != null && user.role != 'admin') {
    let firstName = user.name.split(' ')[0];
    html += '<span class="hi">Hi, ' + esc(firstName) + '</span>';
  }

  html += navLink('index.html', 'Home', page);
  html += navLink('vehicles.html', 'Vehicles', page);

  if (user == null) {
    html += navLink('login.html', 'Login', page);
    html += navLink('register.html', 'Register', page);
  } else {
    if (user.role == 'admin') {
      html += navLink('admin.html', 'Admin', page);
    } else {
      html += navLink('my-bookings.html', 'My Bookings', page);
    }
    let unread = countUnread(user.id);
    if (unread > 0) {
      html += navLink('notifications.html', 'Notifications (' + unread + ')', page);
    } else {
      html += navLink('notifications.html', 'Notifications', page);
    }
    html += '<a href="#" onclick="logout(); return false;">Logout</a>';
  }

  html += '</div></div></nav>';
  document.getElementById('site-header').innerHTML = html;
}

// one navbar link; the link of the page we are on gets class "current"
function navLink(href, text, page) {
  if (href == page) {
    return '<a href="' + href + '" class="current">' + text + '</a>';
  }
  return '<a href="' + href + '">' + text + '</a>';
}

showNavbar();
