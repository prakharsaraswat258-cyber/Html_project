// In-app notifications (no email, no SMS).

function addNotification(userId, text) {
  if (userId == null) {
    return;
  }
  let list = getData('vr_notifications');
  list.push({
    id: newId('NT-'),
    userId: userId,
    text: text,
    createdAt: new Date().toISOString(),
    read: false
  });
  saveData('vr_notifications', list);
}

// one user's notifications, newest first
function getNotifications(userId) {
  let all = getData('vr_notifications');
  let mine = [];
  for (let i = all.length - 1; i >= 0; i--) {
    if (all[i].userId == userId) {
      mine.push(all[i]);
    }
  }
  return mine;
}

function countUnread(userId) {
  let mine = getNotifications(userId);
  let count = 0;
  for (let i = 0; i < mine.length; i++) {
    if (mine[i].read == false) {
      count++;
    }
  }
  return count;
}

function markAllRead(userId) {
  let list = getData('vr_notifications');
  for (let i = 0; i < list.length; i++) {
    if (list[i].userId == userId) {
      list[i].read = true;
    }
  }
  saveData('vr_notifications', list);
}

function getAdminId() {
  let users = getData('vr_users');
  for (let i = 0; i < users.length; i++) {
    if (users[i].role == 'admin') {
      return users[i].id;
    }
  }
  return null;
}
