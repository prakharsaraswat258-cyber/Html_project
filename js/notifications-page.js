// Notifications page: the logged-in user's messages.

let user = requireLogin('notifications.html');

// "2026-12-05T10:30:00.000Z" becomes "5 Dec 2026, 16:00" (local time)
function showTime(isoText) {
  let d = new Date(isoText);
  let hours = d.getHours();
  let minutes = d.getMinutes();
  if (hours < 10) {
    hours = '0' + hours;
  }
  if (minutes < 10) {
    minutes = '0' + minutes;
  }
  return formatDate(todayStr(d)) + ', ' + hours + ':' + minutes;
}

function showNotes() {
  let list = getNotifications(user.id);
  let area = document.getElementById('notes-area');
  let button = document.getElementById('mark-read');

  if (list.length == 0) {
    area.innerHTML = '<p class="muted">No notifications yet.</p>';
    button.disabled = true;
    return;
  }
  button.disabled = countUnread(user.id) == 0;

  let html = '<ul class="note-list">';
  for (let i = 0; i < list.length; i++) {
    let n = list[i];
    if (n.read) {
      html += '<li>' + esc(n.text) + '<span class="hint">' + showTime(n.createdAt) + '</span></li>';
    } else {
      html += '<li class="unread">' + esc(n.text) + '<span class="hint">' + showTime(n.createdAt) + ' &middot; New</span></li>';
    }
  }
  html += '</ul>';
  area.innerHTML = html;
}

function markRead() {
  markAllRead(user.id);
  showNotes();
  showNavbar(); // the count in the navbar goes away
}

if (user != null) {
  showNotes();
}
