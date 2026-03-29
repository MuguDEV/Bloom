// Notification Center

const NotificationCenter = (() => {
  let notifications = [];
  let isOpen = false;
  let currentTab = 'all';

  function init() {
    createUI();
    loadNotifications();
    
    // Add some sample notifications for demo
    addSampleNotifications();
  }

  function createUI() {
    const center = document.createElement('div');
    center.id = 'notificationCenter';
    center.className = 'notification-center';
    center.innerHTML = `
      <div class="notification-center-header">
        <div class="notification-center-title">Notifications</div>
        <button class="notification-center-close" aria-label="Close notifications">✕</button>
      </div>
      <div class="notification-center-tabs">
        <button class="notification-tab active" data-tab="all">All</button>
        <button class="notification-tab" data-tab="unread">Unread</button>
        <button class="notification-tab" data-tab="achievements">Achievements</button>
      </div>
      <div class="notification-center-content" id="notificationCenterContent"></div>
    `;
    document.body.appendChild(center);

    attachListeners();
  }

  function attachListeners() {
    document.querySelector('.notification-center-close')?.addEventListener('click', close);
    
    document.querySelectorAll('.notification-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.notification-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentTab = tab.dataset.tab;
        renderNotifications();
      });
    });
  }

  function loadNotifications() {
    notifications = getLS('bloom_notifications', []);
  }

  function saveNotifications() {
    setLS('bloom_notifications', notifications);
  }

  function addNotification(notification) {
    notifications.unshift({
      id: Date.now(),
      ...notification,
      timestamp: new Date().toISOString(),
      read: false
    });
    
    // Keep only last 50 notifications
    if (notifications.length > 50) {
      notifications = notifications.slice(0, 50);
    }
    
    saveNotifications();
    
    // Show toast for new notification
    if (notification.showToast !== false) {
      showToast(notification.title);
    }
  }

  function addSampleNotifications() {
    const existing = getLS('bloom_notifications', []);
    if (existing.length === 0) {
      addNotification({
        title: 'Welcome to Bloom! 🌸',
        body: 'Start tracking your wellness journey today.',
        type: 'info',
        showToast: false
      });
      
      addNotification({
        title: 'Daily Tip',
        body: 'Remember to drink water throughout the day!',
        type: 'tip',
        showToast: false
      });
    }
  }

  function renderNotifications() {
    const content = document.getElementById('notificationCenterContent');
    if (!content) return;

    let filtered = notifications;
    
    if (currentTab === 'unread') {
      filtered = notifications.filter(n => !n.read);
    } else if (currentTab === 'achievements') {
      filtered = notifications.filter(n => n.type === 'achievement');
    }

    if (filtered.length === 0) {
      content.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔔</div>
          <div class="empty-state-text">No notifications</div>
        </div>
      `;
      return;
    }

    content.innerHTML = filtered.map(notification => {
      const timeAgo = getTimeAgo(notification.timestamp);
      return `
        <div class="notification-item ${notification.read ? '' : 'unread'}" data-id="${notification.id}">
          <div class="notification-item-header">
            <div class="notification-item-title">${notification.title}</div>
            <div class="notification-item-time">${timeAgo}</div>
          </div>
          <div class="notification-item-body">${notification.body}</div>
        </div>
      `;
    }).join('');

    // Add click handlers
    content.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = parseInt(item.dataset.id);
        markAsRead(id);
        item.classList.remove('unread');
      });
    });
  }

  function markAsRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      saveNotifications();
    }
  }

  function getTimeAgo(timestamp) {
    const now = new Date();
    const then = new Date(timestamp);
    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  function toggle() {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }

  function open() {
    isOpen = true;
    const center = document.getElementById('notificationCenter');
    if (center) {
      center.classList.add('active');
      renderNotifications();
    }
  }

  function close() {
    isOpen = false;
    const center = document.getElementById('notificationCenter');
    if (center) {
      center.classList.remove('active');
    }
  }

  function getUnreadCount() {
    return notifications.filter(n => !n.read).length;
  }

  return {
    init,
    toggle,
    open,
    close,
    addNotification,
    getUnreadCount
  };
})();

window.NotificationCenter = NotificationCenter;
