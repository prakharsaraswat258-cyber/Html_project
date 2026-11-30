// Vehicles list page: cards, type filter and price sort.

function showVehicles() {
  let vehicles = getData('vr_vehicles');
  let type = document.getElementById('type-filter').value;
  let sort = document.getElementById('sort-price').value;
  let shown = filterAndSort(vehicles, type, sort);

  if (shown.length == 1) {
    document.getElementById('vehicle-count').innerHTML = '1 vehicle';
  } else {
    document.getElementById('vehicle-count').innerHTML = shown.length + ' vehicles';
  }

  if (shown.length == 0) {
    document.getElementById('vehicle-grid').innerHTML = '<p class="muted">No vehicles found.</p>';
    return;
  }

  let html = '';
  for (let i = 0; i < shown.length; i++) {
    let v = shown[i];
    html += '<div class="vehicle-card">';
    html += photoHtml(v);
    html += '<div class="body">';
    html += '<h3>' + esc(v.name) + '</h3>';
    html += '<div><span class="tag tag-type">' + esc(v.type) + '</span>';
    if (!v.available) {
      html += ' <span class="tag tag-bad">Not available</span>';
    }
    html += '</div>';
    html += '<div class="bottom">';
    html += '<span class="price">' + formatRupees(v.pricePerDay) + ' <small>/ day</small></span>';
    if (v.available) {
      html += '<a class="btn" href="vehicle.html?id=' + v.id + '">Book</a>';
    } else {
      html += '<button class="btn" type="button" disabled>Book</button>';
    }
    html += '</div></div></div>';
  }
  document.getElementById('vehicle-grid').innerHTML = html;
}

showVehicles();
