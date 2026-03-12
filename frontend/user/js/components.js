// ═══════════════════════════════════════════════════════════
// SAKHA USER DESKTOP — shared components
// ═══════════════════════════════════════════════════════════

const USER_NAV = [
  { section: 'My Space' },
  { id: 'home',      label: 'Home',          icon: 'fa-solid fa-home',           page: 'home.html' },
  { id: 'mood',      label: 'Mood Journal',  icon: 'fa-solid fa-heart',          page: 'mood.html',      badgeColor: 'green' },
  { section: 'Wellness' },
  { id: 'games',     label: 'Wellness Games',icon: 'fa-solid fa-gamepad',        page: 'games.html',     badgeColor: 'blue' },
  { section: 'Support' },
  { id: 'ai-chat',   label: 'AI Chat',       icon: 'fa-solid fa-robot',          page: 'ai-chat.html' },
  { id: 'counseling',label: 'Counseling',    icon: 'fa-solid fa-user-doctor',    page: 'counseling.html' },
  { section: 'Community' },
  { id: 'community', label: 'Community',     icon: 'fa-solid fa-people-group',   page: 'community.html', badgeColor: 'blue' },
  { id: 'my-session',label: 'My Session',    icon: 'fa-solid fa-calendar-check', page: 'my-session.html' },
  { section: 'Account' },
  { id: 'progress',  label: 'My Progress',   icon: 'fa-solid fa-chart-line',     page: 'progress.html' },
  { id: 'journal',   label: 'Journal',       icon: 'fa-solid fa-book',           page: 'journal.html' },
  { id: 'crisis',    label: 'Crisis Support',icon: 'fa-solid fa-triangle-exclamation', page: 'crisis.html', badgeColor: 'red' },
  { id: 'settings',  label: 'Settings',      icon: 'fa-solid fa-gear',           page: 'settings.html' },
  { id: 'logout',    label: 'Log Out',       icon: 'fa-solid fa-right-from-bracket', action: 'logout' },
];

const SAKHA_STORAGE_KEY = 'sakha_user_session';

function checkAuth() {
  const sessionStr = localStorage.getItem(SAKHA_STORAGE_KEY);
  if (!sessionStr) {
    window.location.href = '../../home/auth.html';
    return null;
  }
  try {
    const session = JSON.parse(sessionStr);
    if (!session || !session.token) {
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

function renderSidebar(activePage) {
  const session = checkAuth();
  if (!session) return;
  const user = session.user;

  // Real-time streak fetch - Robust implementation
  const apiBase = (typeof SAKHA_CONFIG !== 'undefined') ? SAKHA_CONFIG.apiBase : 'http://localhost:5000/api';
  
  if (session.token) {
    fetch(`${apiBase}/mood/stats`, {
      headers: { 'Authorization': `Bearer ${session.token}` }
    })
    .then(res => res.json())
    .then(data => {
      const streak = data.streak || 0;
      const streakEls = document.querySelectorAll('.user-streak, #banner-streak-val');
      streakEls.forEach(el => {
        if (el.id === 'banner-streak-val') {
          el.textContent = streak;
        } else {
          el.innerHTML = `🔥 ${streak}-day streak`;
        }
      });
      
      // Update welcome banner text if it exists
      const bannerSub = document.querySelector('.welcome-sub');
      if (bannerSub && streak > 0) {
        bannerSub.innerHTML = `You've maintained a ${streak}-day wellness streak. Keep it going — you're doing great!`;
      } else if (bannerSub) {
        bannerSub.innerHTML = `Start your wellness journey today! Log your mood to begin your streak.`;
      }
    })
    .catch(err => console.warn('Streak fetch suppressed:', err));
  }

  const nav = document.querySelector('.sidebar-nav');
  if (!nav) return;
  let html = '';
  USER_NAV.forEach(item => {
    if (item.section) {
      html += `<div class="nav-section">${item.section}</div>`;
    } else {
      const active = item.id === activePage ? 'active' : '';
      const href = item.action ? '#' : item.page;
      const actionAttr = item.action ? ` data-action="${item.action}"` : '';
      html += `<a class="nav-item ${active}" href="${href}"${actionAttr}>
        <span class="nav-icon"><i class="${item.icon}"></i></span>
        ${item.label}
      </a>`;
    }
  });
  nav.innerHTML = html;

  // Update profile
  const profile = document.querySelector('.user-profile');
  if (profile) {
    const initials = (user.name || user.username || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    profile.innerHTML = `
      <div class="user-avatar">${initials}<div class="online-dot"></div></div>
      <div class="user-info">
        <div class="user-name">${user.name || user.username}</div>
        <div class="user-streak">🔥 ... streak</div>
      </div>
    `;
  }
}

// ── Activity & Progress Tracking ──
let activeSessionId = null;
let heartbeatInterval = null;

async function logWellnessActivity(type, name, duration = 0) {
  const sessionStr = localStorage.getItem('sakha_user_session');
  if (!sessionStr) return;
  
  try {
    const session = JSON.parse(sessionStr);
    if (!session.token) return;

    const apiBase = (typeof SAKHA_CONFIG !== 'undefined') ? SAKHA_CONFIG.apiBase : 'http://localhost:5000/api';
    
    const res = await fetch(`${apiBase}/activities/log`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.token}` 
      },
      body: JSON.stringify({ 
        type: type, 
        duration: duration,
        metadata: { name: name } 
      })
    });
    
    if (res.ok && type === 'general') {
      const data = await res.json();
      activeSessionId = data._id;
      if (!heartbeatInterval) {
        heartbeatInterval = setInterval(sendWellnessHeartbeat, 30000); // Heartbeat every 30s
      }
    }
  } catch (e) {
    console.warn('Wellness activity log suppressed:', e);
  }
}

async function sendWellnessHeartbeat() {
  if (!activeSessionId || document.visibilityState !== 'visible') return;
  
  const sessionStr = localStorage.getItem('sakha_user_session');
  if (!sessionStr) return;
  
  try {
    const session = JSON.parse(sessionStr);
    const apiBase = (typeof SAKHA_CONFIG !== 'undefined') ? SAKHA_CONFIG.apiBase : 'http://localhost:5000/api';
    
    await fetch(`${apiBase}/activities/heartbeat`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.token}` 
      },
      body: JSON.stringify({ activityId: activeSessionId, increment: 30 })
    });
  } catch (e) {
    console.warn('Heartbeat suppressed:', e);
  }
}

// Auto-start session for time tracking on user pages
if (window.location.pathname.includes('/user/pages/')) {
  const pageName = window.location.pathname.split('/').pop().replace('.html', '');
  logWellnessActivity('general', `Browsing ${pageName}`);
  window.addEventListener('beforeunload', () => {
    if (heartbeatInterval) clearInterval(heartbeatInterval);
  });
}

function renderTopbar(greeting, subtitle) {
  const session = JSON.parse(localStorage.getItem(SAKHA_STORAGE_KEY) || '{}');
  const user = session.user || {};
  const hour = new Date().getHours();
  const greetText = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = user.name || user.username || 'Friend';
  
  const finalGreeting = greeting || `<span>${greetText}, <span style="color:var(--coral)">${name}</span> 🌿</span>`;

  const el = document.getElementById('topbar-greeting');
  if (el) el.innerHTML = finalGreeting + (subtitle ? `<span class="topbar-subtitle">${subtitle}</span>` : '');

  // Also update welcome-title if it exists
  const welcomeTitle = document.getElementById('welcome-title');
  if (welcomeTitle) {
    welcomeTitle.innerHTML = `${greetText}, <span style="color:var(--coral)">${name}</span> ☀️<br>How are you feeling today?`;
  }

  // mobile btn
  const topbar = document.querySelector('.topbar');
  if (topbar && !topbar.querySelector('.mobile-menu-btn')) {
    const btn = document.createElement('div');
    btn.className = 'mobile-menu-btn';
    btn.innerHTML = '☰';
    btn.onclick = toggleMobileMenu;
    topbar.insertBefore(btn, topbar.firstChild);
  }
}

function toggleMobileMenu() {
  const sidebar = document.querySelector('.sidebar');
  let overlay = document.getElementById('sb-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sb-overlay';
    overlay.onclick = closeMobileMenu;
    document.body.appendChild(overlay);
  }
  const open = sidebar.classList.contains('open');
  if (open) { closeMobileMenu(); }
  else { sidebar.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow='hidden'; }
}
function closeMobileMenu() {
  document.querySelector('.sidebar')?.classList.remove('open');
  document.getElementById('sb-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('click', e => {
  const actionLink = e.target.closest('.nav-item[data-action]');
  if (actionLink?.dataset.action === 'logout') {
    e.preventDefault();
    logoutUser();
    return;
  }
  if (e.target.closest('.nav-item') && window.innerWidth <= 768) closeMobileMenu();
});

function logoutUser() {
  localStorage.removeItem(SAKHA_STORAGE_KEY);
  window.location.href = '/frontend/home/index.html';
}

const SAKHA_NOTIFICATIONS = [
  { title: 'Session Reminder', text: 'Counseling session starts in 30 minutes.', time: '2m ago', unread: true },
  { title: 'Community Reply', text: 'A user replied to your post in Community.', time: '18m ago', unread: true },
  { title: 'Streak Update', text: 'You are 1 check-in away from a 15-day streak.', time: '1h ago', unread: false },
];

function ensureNotificationPanel() {
  let panel = document.getElementById('sakha-notification-panel');
  if (panel) return panel;

  panel = document.createElement('div');
  panel.id = 'sakha-notification-panel';
  panel.style.position = 'fixed';
  panel.style.zIndex = '1500';
  panel.style.width = '320px';
  panel.style.maxWidth = 'calc(100vw - 16px)';
  panel.style.background = 'white';
  panel.style.border = '1.5px solid var(--border)';
  panel.style.borderRadius = '14px';
  panel.style.boxShadow = 'var(--shadow-lg)';
  panel.style.overflow = 'hidden';
  panel.style.display = 'none';

  panel.innerHTML = `
    <div style="padding:12px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
      <div style="font-family:'Sora',sans-serif;font-size:13px;font-weight:800;color:var(--navy);">Notifications</div>
      <button id="mark-all-read" style="border:none;background:none;color:var(--coral);font-size:11px;font-weight:700;cursor:pointer;">Mark all read</button>
    </div>
    <div id="notif-list" style="max-height:300px;overflow-y:auto;"></div>
  `;

  document.body.appendChild(panel);
  panel.querySelector('#mark-all-read')?.addEventListener('click', () => {
    SAKHA_NOTIFICATIONS.forEach(n => { n.unread = false; });
    renderNotifications();
    const dot = document.getElementById('notif-dot');
    if (dot) dot.style.display = 'none';
  });

  return panel;
}

function renderNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  list.innerHTML = SAKHA_NOTIFICATIONS.map(n => `
    <div style="padding:11px 14px;border-bottom:1px solid var(--border);background:${n.unread ? 'var(--cream)' : 'white'};">
      <div style="font-size:12px;font-weight:700;color:var(--navy);display:flex;align-items:center;gap:6px;">
        ${n.unread ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--coral);display:inline-block;"></span>' : ''}
        ${n.title}
      </div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:4px;line-height:1.45;">${n.text}</div>
      <div style="font-size:10px;color:var(--text-muted);margin-top:6px;">${n.time}</div>
    </div>
  `).join('');
}

function toggleNotifications() {
  const panel = ensureNotificationPanel();
  const bell = document.getElementById('notif-bell');
  if (!bell) return;

  const open = panel.style.display === 'block';
  if (open) {
    panel.style.display = 'none';
    return;
  }

  renderNotifications();
  const rect = bell.getBoundingClientRect();
  panel.style.top = `${rect.bottom + 10}px`;
  panel.style.left = `${Math.max(8, rect.right - 320)}px`;
  panel.style.display = 'block';

  const dot = document.getElementById('notif-dot');
  if (dot) dot.style.display = 'none';
}

window.toggleNotifications = toggleNotifications;

function initNotificationTrigger() {
  let bell = document.getElementById('notif-bell');
  if (!bell) {
    const bellIcon = document.querySelector('.topbar .icon-btn i.fa-bell');
    bell = bellIcon?.closest('.icon-btn') || null;
    if (bell) bell.id = 'notif-bell';
  }
  if (!bell) return;

  bell.classList.add('notif-trigger');
  if (!bell.getAttribute('onclick')) {
    bell.addEventListener('click', toggleNotifications);
  }

  let dot = document.getElementById('notif-dot');
  if (!dot) {
    dot = document.createElement('div');
    dot.className = 'notif-dot';
    dot.id = 'notif-dot';
    dot.style.display = 'block';
    bell.appendChild(dot);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNotificationTrigger);
} else {
  initNotificationTrigger();
}

document.addEventListener('click', e => {
  const panel = document.getElementById('sakha-notification-panel');
  if (!panel || panel.style.display !== 'block') return;
  if (e.target.closest('#sakha-notification-panel') || e.target.closest('#notif-bell')) return;
  panel.style.display = 'none';
});

// ─── TOAST ───
const Toast = {
  container: null,
  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(msg, type='', duration=3200) {
    this.init();
    const icons = { success:'✓', error:'✕', warning:'⚠', '':'ℹ' };
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${icons[type]||icons['']}</span> ${msg}`;
    this.container.appendChild(t);
    setTimeout(() => { t.style.animation='toastIn 0.3s ease reverse'; setTimeout(()=>t.remove(),300); }, duration);
  },
  success(m) { this.show(m,'success'); },
  error(m)   { this.show(m,'error'); },
  warning(m) { this.show(m,'warning'); },
};

// ─── MOOD STATE (shared) ───
const MoodState = {
  today: null,
  history: [6,7,5,8,6,7,8,7,9,7,6,8,7,9],
  save(score, label) {
    this.today = { score, label, time: new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) };
    this.history.push(score);
    if (this.history.length > 14) this.history.shift();
  }
};
