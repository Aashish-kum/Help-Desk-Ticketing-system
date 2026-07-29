// Base URL — assumes backend served on same origin (Express serves /frontend).
// If you run frontend separately, change to 'http://localhost:5000'.
const API_BASE = (location.port === '5000' || location.port === '') ? '/api' : 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('hd_token'); }
function setSession(token, user) {
  localStorage.setItem('hd_token', token);
  localStorage.setItem('hd_user', JSON.stringify(user));
}
function getUser() {
  try { return JSON.parse(localStorage.getItem('hd_user') || 'null'); } catch { return null; }
}
function clearSession() {
  localStorage.removeItem('hd_token');
  localStorage.removeItem('hd_user');
}

async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function requireAuth() {
  if (!getToken()) {
    location.href = 'index.html';
  }
}

function logout() {
  clearSession();
  location.href = 'index.html';
}

function showAlert(el, msg, type = 'error') {
  el.className = `alert alert-${type} show`;
  el.textContent = msg;
}
function hideAlert(el) { el.className = 'alert'; el.textContent = ''; }

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function initials(name) {
  if (!name) return '?';
  return name.trim().slice(0, 2).toUpperCase();
}

function renderTopbar(title) {
  const u = getUser();
  const bar = document.getElementById('topbar');
  if (!bar) return;
  bar.innerHTML = `
    <h2>${escapeHtml(title)}</h2>
    <div class="user-pill">
      <div class="avatar">${initials(u?.username)}</div>
      <span>${escapeHtml(u?.username || '')}</span>
    </div>
  `;
}

function renderSidebar(active) {
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  const u = getUser();
  const isAdmin = u?.role === 'admin';
  sb.innerHTML = `
    <div class="brand">
      <div class="brand-badge">HD</div>
      <div>HelpDesk</div>
    </div>
    <nav class="nav">
      <a href="dashboard.html" class="${active === 'dashboard' ? 'active' : ''}">📊 Dashboard</a>
      <a href="tickets.html" class="${active === 'tickets' ? 'active' : ''}">🎫 Tickets</a>
      <a href="track.html" class="${active === 'track' ? 'active' : ''}">🔍 Track</a>
      <a href="profile.html" class="${active === 'profile' ? 'active' : ''}">👤 Profile</a>
      ${isAdmin ? `<a href="admin.html" class="${active === 'admin' ? 'active' : ''}">🛡️ Admin</a>` : ''}
    </nav>
    <div class="sidebar-footer">
      ${isAdmin ? '<div class="role-pill">Admin</div>' : ''}
      <button class="btn btn-ghost btn-block" id="logoutBtn">Log out</button>
    </div>
  `;
  document.getElementById('logoutBtn').onclick = logout;
}
