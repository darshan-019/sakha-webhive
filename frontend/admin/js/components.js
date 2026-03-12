// ═══════════════════════════════════════════════════════════
// SAKHA ADMIN — SHARED COMPONENTS
// Sidebar, Topbar, Toast, Modal utilities
// ═══════════════════════════════════════════════════════════

// ─── NAVIGATION CONFIG ───
const NAV_PAGES = [
  { section: 'Overview' },
  { id: 'dashboard', label: 'Dashboard', icon: '<i class="fa-solid fa-home"></i>', page: 'dashboard.html' },
  { section: 'Users & Platform' },
  { id: 'users', label: 'User Management', icon: '<i class="fa-solid fa-users"></i>', page: 'users.html', badge: '1.2k' },
  { id: 'counselors', label: 'Counselors', icon: '<i class="fa-solid fa-user-md"></i>', page: 'counselors.html', badge: '34' },
  { id: 'sessions', label: 'Sessions', icon: '<i class="fa-solid fa-calendar-days"></i>', page: 'sessions.html', badge: '487' },
  { id: 'live-sessions', label: 'Live Sessions', icon: '<i class="fa-solid fa-circle-dot"></i>', page: 'live-sessions.html', badge: 'LIVE', alert: true },
  { section: 'AI Chat Management' },
  { id: 'ai-chat-management', label: 'AI Control Panel', icon: '<i class="fa-solid fa-robot"></i>', page: 'ai-chat-management.html' },
  { section: 'Wellness Games' },
  { id: 'wellness-games', label: 'Games Management', icon: '<i class="fa-solid fa-gamepad"></i>', page: 'wellness-games.html' },
  { section: 'Community' },
  { id: 'community-management', label: 'Community Management', icon: '<i class="fa-solid fa-people-group"></i>', page: 'community-management.html', badge: '7' },
  { section: 'Risk & Crisis' },
  { id: 'risk-monitor', label: 'Risk Monitor', icon: '<i class="fa-solid fa-exclamation-triangle"></i>', page: 'risk-monitor.html', badge: '!', alert: true },
  { id: 'crisis-support', label: 'Crisis Support', icon: '<i class="fa-solid fa-life-ring"></i>', page: 'crisis-support.html' },
  { section: 'Finance' },
  { id: 'pricing', label: 'Pricing Control', icon: '<i class="fa-solid fa-credit-card"></i>', page: 'pricing.html' },
  { id: 'student-discounts', label: 'Student Discounts', icon: '<i class="fa-solid fa-graduation-cap"></i>', page: 'student-discounts.html' },
  { section: 'Analytics' },
  { id: 'reports', label: 'Reports & Analytics', icon: '<i class="fa-solid fa-chart-bar"></i>', page: 'reports.html' },
  { id: 'trend-analysis', label: 'Trend Analysis', icon: '<i class="fa-solid fa-chart-line"></i>', page: 'trend-analysis.html' },
  { id: 'counselor-performance', label: 'Counselor Performance', icon: '<i class="fa-solid fa-trophy"></i>', page: 'counselor-performance.html' },
  { section: 'Moderation' },
  { id: 'feedback', label: 'Feedback', icon: '<i class="fa-solid fa-star"></i>', page: 'feedback.html', badge: '5' },
  { id: 'content-moderation', label: 'Content Moderation', icon: '<i class="fa-solid fa-flag"></i>', page: 'content-moderation.html', badge: '7' },
  { section: 'Support' },
  { id: 'support-requests', label: 'Support Requests', icon: '<i class="fa-solid fa-headphones"></i>', page: 'support-requests.html', badge: '3', alert: true },
  { section: 'System' },
  { id: 'admin-logs', label: 'Admin Logs', icon: '<i class="fa-solid fa-clipboard-list"></i>', page: 'admin-logs.html' },
  { id: 'settings', label: 'Settings', icon: '<i class="fa-solid fa-gear"></i>', page: 'settings.html' },
];

const SAKHA_STORAGE_KEY = 'sakha_user_session';

function checkAdminAuth() {
  const sessionStr = localStorage.getItem(SAKHA_STORAGE_KEY);
  if (!sessionStr) {
    window.location.href = '../../home/auth.html';
    return null;
  }
  try {
    const session = JSON.parse(sessionStr);
    if (!session || !session.token || session.user.role !== 'admin') {
      localStorage.removeItem(SAKHA_STORAGE_KEY);
      window.location.href = '../../home/auth.html';
      return null;
    }
    return session;
  } catch (e) {
    localStorage.removeItem(SAKHA_STORAGE_KEY);
    window.location.href = '../../home/auth.html';
    return null;
  }
}

// ─── RENDER SIDEBAR ───
function renderSidebar(activePage) {
  checkAdminAuth();
  const nav = document.querySelector('.sidebar-nav');
  if (!nav) return;

  let html = '';
  NAV_PAGES.forEach(item => {
    if (item.section) {
      html += `<div class="sidebar-section">${item.section}</div>`;
    } else {
      const isActive = item.id === activePage ? 'active' : '';
      const alertClass = item.alert ? 'alert-item' : '';
      const badge = item.badge ? `<span class="nav-badge">${item.badge}</span>` : '';
      html += `<a class="nav-item ${isActive} ${alertClass}" href="${item.page}">${badge ? '' : ''}
        <span class="nav-icon">${item.icon}</span> ${item.label}
        ${badge}
      </a>`;
    }
  });

  nav.innerHTML = html;
}

// ─── RENDER TOPBAR ───
function renderTopbar(title) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  const titleEl = document.getElementById('page-title');
  if (titleEl) {
    titleEl.innerHTML = `${title} <span class="topbar-subtitle">${today}</span>`;
  }
  // Inject mobile menu button if not already present
  const topbar = document.querySelector('.topbar');
  if (topbar && !topbar.querySelector('.mobile-menu-btn')) {
    const btn = document.createElement('div');
    btn.className = 'mobile-menu-btn';
    btn.innerHTML = '☰';
    btn.setAttribute('aria-label', 'Open menu');
    btn.onclick = toggleMobileMenu;
    topbar.insertBefore(btn, topbar.firstChild);
  }
  // Inject Logout button into topbar-actions if present
  const actions = document.querySelector('.topbar .topbar-actions');
  if (actions && !actions.querySelector('#admin-logout-btn')) {
    const btnOut = document.createElement('div');
    btnOut.className = 'icon-btn';
    btnOut.id = 'admin-logout-btn';
    btnOut.title = 'Logout';
    btnOut.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6B7B" stroke-width="2"><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/><path d="M12 19a7 7 0 1 1 0-14"/></svg>';
    btnOut.onclick = adminLogout;
    actions.appendChild(btnOut);
  }
}

// ─── MOBILE SIDEBAR TOGGLE ───
function toggleMobileMenu() {
  const sidebar = document.querySelector('.sidebar');
  let overlay = document.getElementById('sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebar-overlay';
    overlay.onclick = closeMobileMenu;
    document.body.appendChild(overlay);
  }
  const isOpen = sidebar.classList.contains('open');
  if (isOpen) {
    closeMobileMenu();
  } else {
    sidebar.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileMenu() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Close sidebar when a nav link is tapped on mobile
document.addEventListener('click', (e) => {
  if (e.target.closest('.nav-item') && window.innerWidth <= 768) {
    closeMobileMenu();
  }
});

// ─── TOAST SYSTEM ───
const Toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = '', duration = 3000) {
    this.init();
    const icons = { success: '<i class="fa-solid fa-check"></i>', error: '<i class="fa-solid fa-xmark"></i>', warning: '<i class="fa-solid fa-exclamation-triangle"></i>', '': '<i class="fa-solid fa-info-circle"></i>' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || icons['']}</span> ${message}`;
    this.container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success: function(msg) { this.show(msg, 'success'); },
  error: function(msg) { this.show(msg, 'error'); },
  warning: function(msg) { this.show(msg, 'warning'); },
};

// ─── MODAL SYSTEM ───
const Modal = {
  show(title, subtitle, bodyHTML, actions = []) {
    let overlay = document.getElementById('sakha-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'sakha-modal';
      document.body.appendChild(overlay);
    }

    const actionBtns = actions.map(a =>
      `<button class="btn ${a.cls || 'btn-ghost'}" onclick="${a.action}">${a.label}</button>`
    ).join('');

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-title">${title}</div>
        <div class="modal-sub">${subtitle}</div>
        ${bodyHTML}
        <div class="modal-actions">
          <button class="btn btn-ghost" onclick="Modal.close()">Cancel</button>
          ${actionBtns}
        </div>
      </div>`;

    overlay.classList.add('open');
    overlay.onclick = (e) => { if (e.target === overlay) Modal.close(); };
  },

  close() {
    const overlay = document.getElementById('sakha-modal');
    if (overlay) overlay.classList.remove('open');
  }
};

// ─── CONFIRM DIALOG ───
function confirmAction(message, onConfirm) {
  Modal.show('Confirm Action', message, '', [
    { label: 'Yes, Confirm', cls: 'btn-primary', action: `(${onConfirm.toString()})(); Modal.close();` }
  ]);
}

// ─── TOGGLE HANDLER ───
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('toggle')) {
    e.target.classList.toggle('on');
  }
});

// ─── TAB HANDLER ───
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('tab')) {
    const tabs = e.target.closest('.tabs');
    if (tabs) {
      tabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
    }
  }
});

// ─── CHART UTILS ───
const ChartUtils = {
  instances: {},

  destroy(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  gradient(ctx, color1, color2, height = 200) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, color1);
    g.addColorStop(1, color2);
    return g;
  },

  defaults() {
    if (typeof Chart !== 'undefined') {
      Chart.defaults.font.family = "'DM Sans', sans-serif";
      Chart.defaults.color = '#9CA3AF';
    }
  },

  days(n) {
    return Array.from({ length: n }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (n - 1) + i);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    });
  }
};

// ─── HEATMAP BUILDER ───
function buildHeatmap() {
  const levels = ['', 'l1', 'l2', 'l3', 'l4', 'l5'];
  const patterns = [
    [0,0,0,1,0,1,1,1,2,2,3,2,3,4,4,3,2,3,4,5,4,3,2,1],
    [0,0,0,0,1,1,2,2,2,3,3,3,4,4,3,3,4,5,5,4,3,2,1,0],
    [0,0,0,1,1,2,2,3,3,4,3,4,5,4,3,2,3,4,5,5,4,3,2,1],
    [0,0,0,0,1,1,1,2,3,3,4,4,3,3,2,2,3,4,4,5,4,2,1,0],
    [0,0,0,1,1,2,3,3,3,3,4,3,3,3,3,4,5,5,4,3,2,1,1,0],
    [0,0,0,0,1,1,1,1,2,2,2,2,3,3,2,2,3,3,4,4,3,2,1,1],
    [0,0,0,0,0,1,1,1,1,2,2,2,2,2,3,3,4,4,3,3,2,1,1,0],
  ];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  for (let d = 0; d < 7; d++) {
    const hm = document.getElementById(`hm${d}`);
    if (!hm) continue;
    hm.innerHTML = '';
    patterns[d].forEach(v => {
      const cell = document.createElement('div');
      cell.className = `heat-cell ${levels[v]}`;
      hm.appendChild(cell);
    });
  }
}

// ─── CALENDAR PANEL ───
function toggleCalendarPanel() {
  let panel = document.getElementById('calendar-panel');
  if (panel) { panel.remove(); return; }

  setTimeout(() => {
    document.addEventListener('click', _closeCalendarOutside);
  }, 0);

  const now = new Date();
  let viewYear  = now.getFullYear();
  let viewMonth = now.getMonth();

  panel = document.createElement('div');
  panel.id = 'calendar-panel';
  panel.style.cssText = 'position:fixed;top:64px;right:60px;width:300px;background:white;border-radius:16px;box-shadow:0 12px 40px rgba(26,31,54,0.18);z-index:9999;border:1px solid var(--border);animation:fadeInUp 0.2s ease;overflow:hidden;';
  document.body.appendChild(panel);
  _renderCalendar(viewYear, viewMonth, now);

  panel._nav = function(dir) {
    viewMonth += dir;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    if (viewMonth < 0)  { viewMonth = 11; viewYear--; }
    _renderCalendar(viewYear, viewMonth, now);
  };
}

function _renderCalendar(year, month, today) {
  const panel = document.getElementById('calendar-panel');
  if (!panel) return;

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const days   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let cells = '';
  for (let i = 0; i < firstDay; i++) cells += '<div></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    cells += `<div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;font-size:13px;cursor:pointer;font-weight:${isToday?'700':'400'};background:${isToday?'var(--primary, #6366f1)':'transparent'};color:${isToday?'white':'inherit'};transition:background 0.15s;"
      onmouseover="if(!${isToday})this.style.background='var(--cream-2, #f3f4f6)'"
      onmouseout="if(!${isToday})this.style.background='transparent'"
      onclick="Toast.show('${months[month]} ${d}, ${year}', '')">${d}</div>`;
  }

  panel.innerHTML = `
    <div style="padding:14px 16px 10px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;">
      <button onclick="document.getElementById('calendar-panel')._nav(-1)" style="background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:8px;font-size:16px;color:var(--text-secondary, #6b7280);">&#8249;</button>
      <span style="font-family:'Sora',sans-serif;font-weight:800;font-size:14px;">${months[month]} ${year}</span>
      <button onclick="document.getElementById('calendar-panel')._nav(1)"  style="background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:8px;font-size:16px;color:var(--text-secondary, #6b7280);">&#8250;</button>
    </div>
    <div style="padding:12px 16px 16px;">
      <div style="display:grid;grid-template-columns:repeat(7,34px);gap:2px;justify-content:center;margin-bottom:6px;">
        ${days.map(d => `<div style="width:34px;text-align:center;font-size:11px;font-weight:700;color:var(--text-muted, #9ca3af);padding-bottom:4px;">${d}</div>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,34px);gap:2px;justify-content:center;">
        ${cells}
      </div>
    </div>
    <div style="padding:0 16px 14px;">
      <a href="../pages/sessions.html" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:9px;background:var(--cream-2,#f3f4f6);border-radius:10px;font-size:12px;font-weight:600;color:var(--text-secondary,#6b7280);text-decoration:none;" onmouseover="this.style.background='var(--cream-3,#e5e7eb)'" onmouseout="this.style.background='var(--cream-2,#f3f4f6)'">
        <i class="fa-solid fa-calendar-days"></i> View All Sessions
      </a>
    </div>`;
}

function _closeCalendarOutside(e) {
  const panel = document.getElementById('calendar-panel');
  const btn   = document.getElementById('calendar-btn');
  if (panel && !panel.contains(e.target) && (!btn || !btn.contains(e.target))) {
    panel.remove();
    document.removeEventListener('click', _closeCalendarOutside);
  }
}

// ─── NOTIFICATION PANEL ───
function toggleAlertPanel() {
  let panel = document.getElementById('alert-panel');
  if (panel) { panel.remove(); return; }

  // Close panel when clicking outside
  setTimeout(() => {
    document.addEventListener('click', _closeAlertPanelOutside);
  }, 0);

  const alerts = JSON.parse(localStorage.getItem('adminAlerts') || '[]');
  const unread = alerts.filter(a => !a.read);

  panel = document.createElement('div');
  panel.id = 'alert-panel';
  panel.style.cssText = 'position:fixed;top:64px;right:16px;width:340px;max-height:480px;background:white;border-radius:16px;box-shadow:0 12px 40px rgba(26,31,54,0.18);z-index:9999;overflow-y:auto;border:1px solid var(--border);animation:fadeInUp 0.2s ease;';

  const typeIcon = {
    critical: '<i class="fa-solid fa-exclamation-triangle" style="color:var(--red);"></i>',
    warning:  '<i class="fa-solid fa-triangle-exclamation" style="color:var(--amber);"></i>',
    info:     '<i class="fa-solid fa-info-circle" style="color:var(--blue);"></i>'
  };
  const typeBg = { critical: 'var(--red-pale)', warning: 'var(--amber-pale)', info: 'var(--blue-pale)' };

  panel.innerHTML =
    '<div style="padding:16px 18px 12px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;">' +
      '<span style="font-family:\'Sora\',sans-serif;font-weight:800;font-size:14px;">Admin Alerts</span>' +
      '<span style="background:var(--red);color:white;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:700;">' + unread.length + ' unread</span>' +
    '</div>' +
    (alerts.length ? alerts.slice(0, 10).map(a =>
      '<div style="padding:12px 18px;border-bottom:1px solid var(--border);background:' + (a.read ? 'white' : (typeBg[a.type] || 'white')) + ';">' +
      '<div style="display:flex;align-items:flex-start;gap:8px;">' +
      '<span style="font-size:16px;">' + (typeIcon[a.type] || '<i class="fa-solid fa-bell"></i>') + '</span>' +
      '<div style="flex:1;"><div style="font-size:12.5px;font-weight:600;">' + a.message + '</div>' +
      '<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">' + new Date(a.timestamp).toLocaleString() + '</div></div>' +
      '</div></div>'
    ).join('') : '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:13px;"><i class="fa-solid fa-bell-slash" style="font-size:24px;margin-bottom:8px;display:block;opacity:0.4;"></i>No alerts yet</div>') +
    '<div style="padding:12px 18px;"><button onclick="markAllAlertsRead()" class="btn btn-ghost" style="width:100%;justify-content:center;font-size:12px;"><i class="fa-solid fa-check"></i> Mark All as Read</button></div>';

  document.body.appendChild(panel);
}

function _closeAlertPanelOutside(e) {
  const panel = document.getElementById('alert-panel');
  const bell  = document.getElementById('notif-bell');
  if (panel && !panel.contains(e.target) && (!bell || !bell.contains(e.target))) {
    panel.remove();
    document.removeEventListener('click', _closeAlertPanelOutside);
  }
}

function markAllAlertsRead() {
  const alerts = JSON.parse(localStorage.getItem('adminAlerts') || '[]');
  alerts.forEach(a => a.read = true);
  localStorage.setItem('adminAlerts', JSON.stringify(alerts));
  const dot = document.getElementById('notif-dot');
  if (dot) dot.style.display = 'none';
  const panel = document.getElementById('alert-panel');
  if (panel) panel.remove();
  document.removeEventListener('click', _closeAlertPanelOutside);
  Toast.success('All alerts marked as read');
}

function updateNotifBadge() {
  const alerts = JSON.parse(localStorage.getItem('adminAlerts') || '[]');
  const unread = alerts.filter(a => !a.read).length;
  const dot = document.getElementById('notif-dot');
  if (dot) dot.style.display = unread > 0 ? 'block' : 'none';
}

// ─── INIT ───
document.addEventListener('DOMContentLoaded', () => {
  ChartUtils.defaults();
  buildHeatmap();
  updateNotifBadge();
});

// ─── SWIPE TO CLOSE SIDEBAR (mobile) ───
(function() {
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    // Swipe left to close sidebar
    if (deltaX < -50) {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar && sidebar.classList.contains('open')) {
        closeMobileMenu();
      }
    }
    // Swipe right from left edge to open sidebar
    if (deltaX > 60 && touchStartX < 30) {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar && !sidebar.classList.contains('open') && window.innerWidth <= 768) {
        toggleMobileMenu();
      }
    }
  }, { passive: true });
})();

// ─── ADMIN LOGOUT ───
function adminLogout() {
  localStorage.removeItem(SAKHA_STORAGE_KEY);
  window.location.href = '/frontend/home/index.html';
}
