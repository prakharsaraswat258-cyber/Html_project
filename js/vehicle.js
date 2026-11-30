// Vehicle page (vehicle.html?id=v1): details, booked dates, and the booking form.

let vehicleId = new URLSearchParams(location.search).get('id');
let vehicle = findVehicle(vehicleId);

function findVehicle(id) {
  let vehicles = getData('vr_vehicles');
  for (let i = 0; i < vehicles.length; i++) {
    if (vehicles[i].id == id) {
      return vehicles[i];
    }
  }
  return null;
}

function showDetails() {
  if (vehicle == null) {
    document.title = 'Vehicle not found - Vehicle Rental';
    document.getElementById('not-found').hidden = false;
    document.getElementById('vehicle-page').hidden = true;
    return;
  }

  document.title = vehicle.name + ' - Vehicle Rental';
  document.getElementById('photo-box').innerHTML = photoHtml(vehicle);
  document.getElementById('v-name').innerHTML = esc(vehicle.name);
  document.getElementById('v-type').innerHTML = esc(vehicle.type);
  document.getElementById('v-price').innerHTML = formatRupees(vehicle.pricePerDay);
  document.getElementById('v-description').innerHTML = esc(vehicle.description);

  if (vehicle.available) {
    document.getElementById('v-available').className = 'tag tag-ok';
    document.getElementById('v-available').innerHTML = 'Available';
    document.getElementById('booking-card').hidden = false;
    document.getElementById('start').min = todayStr();
    document.getElementById('end').min = todayStr();
  } else {
    document.getElementById('v-available').className = 'tag tag-bad';
    document.getElementById('v-available').innerHTML = 'Not available';
    document.getElementById('not-available').hidden = false;
  }

  showBookedDates();
}

// upcoming bookings (Booked or Ongoing) and maintenance for this vehicle, by start date
function showBookedDates() {
  let today = todayStr();
  let bookings = getData('vr_bookings');
  let maintenance = getData('vr_maintenance');

  let booked = [];
  for (let i = 0; i < bookings.length; i++) {
    let b = bookings[i];
    if (b.vehicleId == vehicle.id && (b.status == 'Booked' || b.status == 'Ongoing') && b.end >= today) {
      booked.push(b);
    }
  }
  let service = [];
  for (let i = 0; i < maintenance.length; i++) {
    let m = maintenance[i];
    if (m.vehicleId == vehicle.id && m.end >= today) {
      service.push(m);
    }
  }
  booked.sort(byStartDate);
  service.sort(byStartDate);

  if (booked.length == 0 && service.length == 0) {
    document.getElementById('booked-dates').innerHTML = '<p class="muted">No upcoming bookings or maintenance.</p>';
    return;
  }

  let html = '<ul class="date-list">';
  for (let i = 0; i < booked.length; i++) {
    html += '<li>' + formatDate(booked[i].start) + ' to ' + formatDate(booked[i].end) + '</li>';
  }
  for (let i = 0; i < service.length; i++) {
    html += '<li>Maintenance: ' + formatDate(service[i].start) + ' to ' + formatDate(service[i].end) + '</li>';
  }
  html += '</ul>';
  document.getElementById('booked-dates').innerHTML = html;
}

// used with sort(): earlier start date first
function byStartDate(a, b) {
  if (a.start < b.start) {
    return -1;
  }
  if (a.start > b.start) {
    return 1;
  }
  return 0;
}

function showBookingError(text) {
  document.getElementById('booking-msg').innerHTML = errorBox(text);
}

// a refused booking: show why, and hide the total until the dates change
function refuse(text) {
  showBookingError(text);
  document.getElementById('summary').innerHTML = '';
  document.getElementById('book-btn').disabled = true;
}

// runs every time a date changes: check the dates and show the total
function updateTotal() {
  let start = document.getElementById('start').value;
  let end = document.getElementById('end').value;

  document.getElementById('booking-msg').innerHTML = '';
  document.getElementById('summary').innerHTML = '';
  document.getElementById('book-btn').disabled = true;

  // wait quietly until both dates are picked
  if (start == '' || end == '') {
    return;
  }

  let error = validateDates(start, end, todayStr());
  if (error != '') {
    showBookingError(error);
    return;
  }

  let days = daysBetween(start, end);
  let total = totalPrice(vehicle.pricePerDay, start, end);
  let dayWord = ' days';
  if (days == 1) {
    dayWord = ' day';
  }

  let html = '<div class="summary">';
  html += '<p>' + days + dayWord + ' x ' + formatRupees(vehicle.pricePerDay) + ' = ' + formatRupees(total) + '</p>';
  html += '<p class="total">Total: ' + formatRupees(total) + '</p>';
  html += '<p class="muted">Pay at pickup.</p>';
  html += '</div>';
  document.getElementById('summary').innerHTML = html;
  document.getElementById('book-btn').disabled = false;
}

function bookVehicle() {
  let start = document.getElementById('start').value;
  let end = document.getElementById('end').value;

  // 1. dates
  let error = validateDates(start, end, todayStr());
  if (error != '') {
    refuse(error);
    return;
  }

  // 2. still available? (read again, the admin may have changed it)
  let fresh = findVehicle(vehicleId);
  if (fresh == null || !fresh.available) {
    refuse('This vehicle is not available for new bookings right now.');
    return;
  }

  // 3. logged in?
  let user = getCurrentUser();
  if (user == null) {
    location.href = 'login.html?next=' + encodeURIComponent('vehicle.html?id=' + vehicleId);
    return;
  }

  // 4. clash with another booking (read the saved bookings again)
  let bookings = getData('vr_bookings');
  let clash = findClash(bookings, vehicleId, start, end);
  if (clash != null) {
    refuse('These dates are already booked for this vehicle (' + formatDate(clash.start) +
      ' to ' + formatDate(clash.end) + '). Please pick other dates.');
    return;
  }

  // 5. maintenance
  let service = findMaintenanceClash(getData('vr_maintenance'), vehicleId, start, end);
  if (service != null) {
    refuse('This vehicle is under maintenance from ' + formatDate(service.start) +
      ' to ' + formatDate(service.end) + '.');
    return;
  }

  // 6. save
  let booking = {
    id: newId('BK-'),
    vehicleId: vehicleId,
    userId: user.id,
    start: start,
    end: end,
    days: daysBetween(start, end),
    total: totalPrice(fresh.pricePerDay, start, end),
    status: 'Booked',
    paymentStatus: 'Unpaid',
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  saveData('vr_bookings', bookings);

  addNotification(user.id, 'Booking ' + booking.id + ' confirmed for ' + fresh.name + ', ' +
    formatDate(start) + ' to ' + formatDate(end) + '.');
  addNotification(getAdminId(), 'New booking ' + booking.id + ' for ' + fresh.name + '.');

  location.href = 'my-bookings.html?new=' + booking.id;
}

showDetails();
