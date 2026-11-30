// Rule functions for the whole site: price, dates, clash, cancel, filter and sort.
// Pages call these functions. They never copy the formulas.
// Dates are always strings like "2026-12-05".

let MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// days counting both the pickup day and the return day
function daysBetween(start, end) {
  let oneDay = 1000 * 60 * 60 * 24;
  let difference = new Date(end) - new Date(start);
  return Math.round(difference / oneDay) + 1;
}

// total = days x price per day. Nothing else is added.
function totalPrice(pricePerDay, start, end) {
  return daysBetween(start, end) * pricePerDay;
}

// gives an error message, or "" when the dates are fine
function validateDates(start, end, today) {
  if (start == '' || end == '') {
    return 'Pick both dates.';
  }
  if (start < today) {
    return 'Pickup date cannot be in the past.';
  }
  if (end < start) {
    return 'Return date cannot be before pickup date.';
  }
  if (daysBetween(start, end) > 30) {
    return 'Longest rental is 30 days.';
  }
  return '';
}

// true if the two date ranges share at least one day
function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart <= bEnd && aEnd >= bStart;
}

// only Booked and Ongoing bookings hold their dates
function findClash(bookings, vehicleId, start, end) {
  for (let i = 0; i < bookings.length; i++) {
    let b = bookings[i];
    let holdsDates = b.status == 'Booked' || b.status == 'Ongoing';
    if (b.vehicleId == vehicleId && holdsDates && overlaps(start, end, b.start, b.end)) {
      return b;
    }
  }
  return null;
}

function findMaintenanceClash(maintenance, vehicleId, start, end) {
  for (let i = 0; i < maintenance.length; i++) {
    let m = maintenance[i];
    if (m.vehicleId == vehicleId && overlaps(start, end, m.start, m.end)) {
      return m;
    }
  }
  return null;
}

// a booking can be cancelled only before its start date
function canCancel(booking, today) {
  return booking.status == 'Booked' && today < booking.start;
}

// today as "2026-12-05"
function todayStr(date) {
  if (date == undefined) {
    date = new Date();
  }
  let month = date.getMonth() + 1;
  let day = date.getDate();
  if (month < 10) {
    month = '0' + month;
  }
  if (day < 10) {
    day = '0' + day;
  }
  return date.getFullYear() + '-' + month + '-' + day;
}

// 150000 becomes "₹1,50,000"
function formatRupees(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

// "2026-12-05" becomes "5 Dec 2026"
function formatDate(dateText) {
  let parts = dateText.split('-');
  return Number(parts[2]) + ' ' + MONTHS[Number(parts[1]) - 1] + ' ' + parts[0];
}

// vehicles list page: keep one type ("All" keeps every type), then sort by price
function filterAndSort(vehicles, type, sort) {
  let result = [];
  for (let i = 0; i < vehicles.length; i++) {
    if (type == 'All' || vehicles[i].type == type) {
      result.push(vehicles[i]);
    }
  }
  if (sort == 'low') {
    result.sort(function (a, b) { return a.pricePerDay - b.pricePerDay; });
  }
  if (sort == 'high') {
    result.sort(function (a, b) { return b.pricePerDay - a.pricePerDay; });
  }
  return result;
}

// This part is only for the test files (they run in Node). The browser skips it.
if (typeof module != 'undefined') {
  module.exports = {
    daysBetween: daysBetween,
    totalPrice: totalPrice,
    validateDates: validateDates,
    overlaps: overlaps,
    findClash: findClash,
    findMaintenanceClash: findMaintenanceClash,
    canCancel: canCancel,
    todayStr: todayStr,
    formatRupees: formatRupees,
    formatDate: formatDate,
    filterAndSort: filterAndSort
  };
}
