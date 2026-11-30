// Admin dashboard: vehicles, bookings (payment + rental status) and maintenance.

let user = requireLogin('admin.html');

function showOk(text) {
  document.getElementById('admin-msg').innerHTML = okBox(text);
}

function showError(text) {
  document.getElementById('admin-msg').innerHTML = errorBox(text);
}

function vehicleName(id) {
  let vehicles = getData('vr_vehicles');
  for (let i = 0; i < vehicles.length; i++) {
    if (vehicles[i].id == id) {
      return vehicles[i].name;
    }
  }
  return 'Unknown';
}

// ---------- tabs ----------
function showTab(tabId, button) {
  document.getElementById('tab-vehicles').hidden = true;
  document.getElementById('tab-bookings').hidden = true;
  document.getElementById('tab-maintenance').hidden = true;
  document.getElementById(tabId).hidden = false;

  let buttons = document.querySelectorAll('.tabs .btn');
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].className = 'btn';
  }
  button.className = 'btn active';
  document.getElementById('admin-msg').innerHTML = '';
}

// ---------- vehicles tab ----------
function showVehiclesTable() {
  let vehicles = getData('vr_vehicles');
  let area = document.getElementById('vehicles-table');
  if (vehicles.length == 0) {
    area.innerHTML = '<p class="muted">No vehicles yet.</p>';
    return;
  }
  let html = '<div class="table-wrap"><table><thead><tr>';
  html += '<th>Name</th><th>Type</th><th>Price per day</th><th>Availability</th><th>Action</th>';
  html += '</tr></thead><tbody>';
  for (let i = 0; i < vehicles.length; i++) {
    let v = vehicles[i];
    html += '<tr>';
    html += '<td>' + esc(v.name) + '</td>';
    html += '<td>' + esc(v.type) + '</td>';
    html += '<td class="price">' + formatRupees(v.pricePerDay) + '</td>';
    if (v.available) {
      html += '<td><span class="tag tag-ok">Available</span></td>';
      html += '<td class="actions"><button class="btn btn-small btn-light" type="button" onclick="toggleVehicle(\'' + v.id + '\')">Make unavailable</button></td>';
    } else {
      html += '<td><span class="tag tag-bad">Not available</span></td>';
      html += '<td class="actions"><button class="btn btn-small btn-light" type="button" onclick="toggleVehicle(\'' + v.id + '\')">Make available</button></td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  area.innerHTML = html;
}

function toggleVehicle(id) {
  let vehicles = getData('vr_vehicles');
  for (let i = 0; i < vehicles.length; i++) {
    if (vehicles[i].id == id) {
      vehicles[i].available = !vehicles[i].available;
      saveData('vr_vehicles', vehicles);
      if (vehicles[i].available) {
        showOk(vehicles[i].name + ' is now available.');
      } else {
        showOk(vehicles[i].name + ' is now not available.');
      }
    }
  }
  showVehiclesTable();
  fillVehicleSelect();
}

function addVehicle(event) {
  event.preventDefault();
  let name = document.getElementById('vname').value.trim();
  let priceText = document.getElementById('price').value.trim();
  let price = Number(priceText);

  if (name == '') {
    showError('Please enter a vehicle name.');
    return;
  }
  if (priceText == '' || !Number.isInteger(price) || price < 1) {
    showError('Price must be a whole number of 1 or more.');
    return;
  }

  // new id: one more than the biggest number used so far (v1, v2 ... v10)
  let vehicles = getData('vr_vehicles');
  let biggest = 0;
  for (let i = 0; i < vehicles.length; i++) {
    let number = Number(vehicles[i].id.substring(1));
    if (number > biggest) {
      biggest = number;
    }
  }

  vehicles.push({
    id: 'v' + (biggest + 1),
    name: name,
    type: document.getElementById('vtype').value,
    pricePerDay: price,
    image: document.getElementById('image').value.trim(),
    description: document.getElementById('description').value.trim(),
    available: true
  });
  saveData('vr_vehicles', vehicles);
  document.getElementById('add-vehicle-form').reset();
  showOk('Vehicle added.');
  showVehiclesTable();
  fillVehicleSelect();
}

// ---------- bookings tab ----------
function customerText(userId) {
  let users = getData('vr_users');
  for (let i = 0; i < users.length; i++) {
    if (users[i].id == userId) {
      return esc(users[i].name) + '<span class="hint">' + esc(users[i].email) + '</span>';
    }
  }
  return 'Unknown';
}

function showBookingsTable() {
  let bookings = getData('vr_bookings');
  let area = document.getElementById('bookings-table');
  if (bookings.length == 0) {
    area.innerHTML = '<p class="muted">No bookings yet.</p>';
    return;
  }
  let html = '<div class="table-wrap"><table><thead><tr>';
  html += '<th>Booking ID</th><th>Customer</th><th>Vehicle</th><th>Pickup</th><th>Return</th>';
  html += '<th>Days</th><th>Total</th><th>Status</th><th>Payment</th><th>Actions</th>';
  html += '</tr></thead><tbody>';

  // newest first
  for (let i = bookings.length - 1; i >= 0; i--) {
    let b = bookings[i];
    let actions = '';
    if (b.status != 'Cancelled') {
      if (b.paymentStatus == 'Unpaid') {
        actions += '<button class="btn btn-small btn-light" type="button" onclick="markPaid(\'' + b.id + '\')">Mark paid</button>';
      }
      if (b.status == 'Booked') {
        actions += '<button class="btn btn-small btn-light" type="button" onclick="startRental(\'' + b.id + '\')">Start rental</button>';
      }
      if (b.status == 'Ongoing') {
        actions += '<button class="btn btn-small btn-light" type="button" onclick="markReturned(\'' + b.id + '\')">Mark returned</button>';
      }
    }
    if (actions == '') {
      actions = '-';
    }
    html += '<tr>';
    html += '<td>' + b.id + '</td>';
    html += '<td>' + customerText(b.userId) + '</td>';
    html += '<td>' + esc(vehicleName(b.vehicleId)) + '</td>';
    html += '<td>' + formatDate(b.start) + '</td>';
    html += '<td>' + formatDate(b.end) + '</td>';
    html += '<td>' + b.days + '</td>';
    html += '<td class="price">' + formatRupees(b.total) + '</td>';
    html += '<td><span class="tag tag-' + b.status.toLowerCase() + '">' + b.status + '</span></td>';
    html += '<td><span class="tag tag-' + b.paymentStatus.toLowerCase() + '">' + b.paymentStatus + '</span></td>';
    html += '<td class="actions">' + actions + '</td>';
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  area.innerHTML = html;
}

// find one booking in the list by its id
function findBooking(bookings, id) {
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].id == id) {
      return bookings[i];
    }
  }
  return null;
}

function markPaid(id) {
  let bookings = getData('vr_bookings');
  let b = findBooking(bookings, id);
  if (b != null && b.status != 'Cancelled' && b.paymentStatus == 'Unpaid') {
    b.paymentStatus = 'Paid';
    saveData('vr_bookings', bookings);
    addNotification(b.userId, 'Payment for ' + b.id + ' marked as paid.');
    showOk(b.id + ' marked as paid.');
  }
  showBookingsTable();
}

function startRental(id) {
  let bookings = getData('vr_bookings');
  let b = findBooking(bookings, id);
  if (b != null && b.status == 'Booked') {
    if (todayStr() < b.start) {
      showError('Rental can start on or after the start date.');
      return;
    }
    b.status = 'Ongoing';
    saveData('vr_bookings', bookings);
    addNotification(b.userId, 'Your rental ' + b.id + ' has started.');
    showOk(b.id + ' is now Ongoing.');
  }
  showBookingsTable();
}

function markReturned(id) {
  let bookings = getData('vr_bookings');
  let b = findBooking(bookings, id);
  if (b != null && b.status == 'Ongoing') {
    b.status = 'Returned';
    saveData('vr_bookings', bookings);
    addNotification(b.userId, b.id + ' marked as returned. Thank you!');
    showOk(b.id + ' marked as returned.');
  }
  showBookingsTable();
}

// ---------- maintenance tab ----------

// the vehicle drop-down in the maintenance form (keeps the chosen vehicle)
function fillVehicleSelect() {
  let select = document.getElementById('mt-vehicle');
  let chosen = select.value;
  let vehicles = getData('vr_vehicles');
  let html = '';
  for (let i = 0; i < vehicles.length; i++) {
    html += '<option value="' + vehicles[i].id + '">' + esc(vehicles[i].name) + '</option>';
  }
  select.innerHTML = html;
  if (chosen != '') {
    select.value = chosen;
  }
}

function showMaintenanceTable() {
  let list = getData('vr_maintenance');
  let area = document.getElementById('maintenance-table');
  if (list.length == 0) {
    area.innerHTML = '<p class="muted">No maintenance scheduled.</p>';
    return;
  }
  let html = '<div class="table-wrap"><table><thead><tr>';
  html += '<th>Vehicle</th><th>Start</th><th>End</th><th>Note</th><th>Action</th>';
  html += '</tr></thead><tbody>';
  for (let i = 0; i < list.length; i++) {
    let m = list[i];
    let note = m.note;
    if (!note) {
      note = '-';
    }
    html += '<tr>';
    html += '<td>' + esc(vehicleName(m.vehicleId)) + '</td>';
    html += '<td>' + formatDate(m.start) + '</td>';
    html += '<td>' + formatDate(m.end) + '</td>';
    html += '<td>' + esc(note) + '</td>';
    html += '<td class="actions"><button class="btn btn-small btn-danger" type="button" onclick="removeMaintenance(\'' + m.id + '\')">Remove</button></td>';
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  area.innerHTML = html;
}

function addMaintenance(event) {
  event.preventDefault();
  let vehicleId = document.getElementById('mt-vehicle').value;
  let start = document.getElementById('mt-start').value;
  let end = document.getElementById('mt-end').value;
  let note = document.getElementById('mt-note').value.trim();

  if (vehicleId == '') {
    showError('Please add a vehicle first.');
    return;
  }
  let error = validateDates(start, end, todayStr());
  if (error != '') {
    showError(error);
    return;
  }
  let clash = findClash(getData('vr_bookings'), vehicleId, start, end);
  if (clash != null) {
    showError('This vehicle has a booking from ' + formatDate(clash.start) + ' to ' +
      formatDate(clash.end) + '. Cancel or finish it first.');
    return;
  }

  let list = getData('vr_maintenance');
  list.push({ id: newId('MT-'), vehicleId: vehicleId, start: start, end: end, note: note });
  saveData('vr_maintenance', list);
  document.getElementById('maintenance-form').reset();
  fillVehicleSelect();
  showOk('Maintenance scheduled.');
  showMaintenanceTable();
}

function removeMaintenance(id) {
  if (!confirm('Remove this maintenance?')) {
    return;
  }
  let oldList = getData('vr_maintenance');
  let newList = [];
  for (let i = 0; i < oldList.length; i++) {
    if (oldList[i].id != id) {
      newList.push(oldList[i]);
    }
  }
  saveData('vr_maintenance', newList);
  showOk('Maintenance removed.');
  showMaintenanceTable();
}

// ---------- start ----------
if (user != null) {
  if (user.role != 'admin') {
    document.getElementById('admin-main').innerHTML =
      '<div class="card"><h1>Admins only.</h1><p><a href="index.html">Go to home</a></p></div>';
  } else {
    showVehiclesTable();
    showBookingsTable();
    fillVehicleSelect();
    showMaintenanceTable();
  }
  document.getElementById('admin-main').hidden = false;
}
