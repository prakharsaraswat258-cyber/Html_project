// Small helpers for localStorage. Everything is saved as JSON text.

// read a saved value (gives null if nothing is saved yet)
function getData(key) {
  return JSON.parse(localStorage.getItem(key));
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// newId('BK-') gives BK-1001, then BK-1002 ...
function newId(prefix) {
  let counters = getData('vr_counters');
  if (counters == null) {
    counters = {};
  }
  if (counters[prefix] == undefined) {
    counters[prefix] = 1000;
  }
  counters[prefix] = counters[prefix] + 1;
  saveData('vr_counters', counters);
  return prefix + counters[prefix];
}
