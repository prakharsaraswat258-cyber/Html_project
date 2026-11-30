// My Bookings page: the logged-in user's bookings and the Cancel button.

let user = requireLogin('my-bookings.html');

function vehicleName(id) {
  let vehicles = getData('vr_vehicles');
  for (let i = 0; i < vehicles.length; i++) {
    if (vehicles[i].id == id) {
      return vehicles[i].name;
    }
  }
  return 'Unknown vehicle';
}

// this user's bookings, newest first
function myBookings() {
  let all = getData('vr_bookings');
  let mine = [];
  for (let i = all.length - 1; i >= 0; i--) {
    if (all[i].userId == user.id) {
      mine.push(all[i]);
    }
  }
  return mine;
}

function showBookings() {
  let list = myBookings();
  let area = document.getElementById('bookings-area');
  if (list.length == 0) {
    area.innerHTML = '<p>You have no bookings yet.</p><p><a href="vehicles.html">Browse vehicles</a></p>';
    return;
  }

  let today = todayStr();
  let html = '<div class="table-wrap"><table><thead><tr>';
  html += '<th>Booking ID</th><th>Vehicle</th><th>Pickup</th><th>Return</th><th>Days</th>';
  html += '<th>Total</th><th>Status</th><th>Payment</th><th>Action</th>';
  html += '</tr></thead><tbody>';

  for (let i = 0; i < list.length; i++) {
    let b = list[i];
    let action = '-';
    if (b.status == 'Booked') {
      if (canCancel(b, today)) {
        action = '<button class="btn btn-small btn-danger" type="button" onclick="cancelBooking(\'' + b.id + '\')">Cancel</button>';
      } else {
        action = '<button class="btn btn-small" type="button" disabled>Cancel</button>' +
          '<span class="hint">Cannot cancel after the start date</span>';
      }
    }
    html += '<tr>';
    html += '<td>' + b.id + '</td>';
    html += '<td>' + esc(vehicleName(b.vehicleId)) + '</td>';
    html += '<td>' + formatDate(b.start) + '</td>';
    html += '<td>' + formatDate(b.end) + '</td>';
    html += '<td>' + b.days + '</td>';
    html += '<td class="price">' + formatRupees(b.total) + '</td>';
    html += '<td><span class="tag tag-' + b.status.toLowerCase() + '">' + b.status + '</span></td>';
    html += '<td><span class="tag tag-' + b.paymentStatus.toLowerCase() + '">' + b.paymentStatus + '</span></td>';
    html += '<td class="actions">' + action + '</td>';
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  area.innerHTML = html;
}

function cancelBooking(id) {
  if (!confirm('Cancel this booking?')) {
    return;
  }
  let msg = document.getElementById('page-msg');

  // read the bookings again and find this one
  let bookings = getData('vr_bookings');
  let booking = null;
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].id == id && bookings[i].userId == user.id) {
      booking = bookings[i];
    }
  }

  if (booking == null || !canCancel(booking, todayStr())) {
    msg.innerHTML = errorBox('This booking can no longer be cancelled.');
    showBookings();
    return;
  }

  booking.status = 'Cancelled';
  saveData('vr_bookings', bookings);
  addNotification(user.id, 'Booking ' + booking.id + ' was cancelled.');
  addNotification(getAdminId(), 'Booking ' + booking.id + ' was cancelled by the customer.');
  msg.innerHTML = okBox('Booking ' + booking.id + ' cancelled.');
  showBookings();
  showNavbar(); // update the notifications count
}

if (user != null) {
  // green box after a new booking (my-bookings.html?new=BK-1001)
  let newBookingId = new URLSearchParams(location.search).get('new');
  let list = myBookings();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id == newBookingId) {
      document.getElementById('page-msg').innerHTML = okBox('Booking confirmed! Your booking ID is ' +
        newBookingId + '. Pay at pickup. Bring your licence.');
    }
  }
  showBookings();
}
