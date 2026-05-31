/* api.js — centralised Fetch wrapper + shared helpers */

const API_BASE = 'http://localhost:5000/api';

// ── Token helpers ─────────────────────────────────────────
function getToken()         { return localStorage.getItem('pos_token'); }
function getUsername()      { return localStorage.getItem('pos_user'); }
function saveAuth(t, u)     { localStorage.setItem('pos_token', t); localStorage.setItem('pos_user', u); }
function clearAuth()        { localStorage.removeItem('pos_token'); localStorage.removeItem('pos_user'); }
function isLoggedIn()       { return !!getToken(); }

// ── Redirect guard ────────────────────────────────────────
function requireAuth() {
  if (!isLoggedIn()) { window.location.href = 'index.html'; }
}
function redirectIfLoggedIn() {
  if (isLoggedIn()) { window.location.href = 'dashboard.html'; }
}

// ── Core fetch ────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) { clearAuth(); window.location.href = 'index.html'; return; }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

// ── API methods ───────────────────────────────────────────
const API = {
  // Auth
  login:   (u, p)    => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ username: u, password: p }) }),

  // Products
  products:       (q)   => apiFetch(`/products${q ? '?search=' + encodeURIComponent(q) : ''}`),
  product:        (id)  => apiFetch(`/products/${id}`),
  createProduct:  (d)   => apiFetch('/products', { method: 'POST', body: JSON.stringify(d) }),
  updateProduct:  (id,d)=> apiFetch(`/products/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteProduct:  (id)  => apiFetch(`/products/${id}`, { method: 'DELETE' }),
  dashboard:      ()    => apiFetch('/products/dashboard'),

  // Sales
  sales:      ()   => apiFetch('/sales'),
  sale:       (id) => apiFetch(`/sales/${id}`),
  createSale: (d)  => apiFetch('/sales', { method: 'POST', body: JSON.stringify(d) }),
};

// ── Toast ─────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span> ${msg}`;
  t.classList.add('show');
  clearTimeout(t._to);
  t._to = setTimeout(() => t.classList.remove('show'), 3000);
}

// ── Format helpers ────────────────────────────────────────
function fmtCurrency(v) { return '$' + (+v).toFixed(2); }
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmtDate(d) {
  return new Date(d).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ── Sidebar active link ───────────────────────────────────
function initSidebar() {
  document.querySelectorAll('.nav-item').forEach(el => {
    if (el.href && el.href.includes(location.pathname.split('/').pop())) {
      el.classList.add('active');
    }
  });
  const uname = getUsername() || 'Admin';
  const nameEl = document.getElementById('sidebar-username');
  const avatarEl = document.getElementById('sidebar-avatar');
  if (nameEl) nameEl.textContent = uname;
  if (avatarEl) avatarEl.textContent = uname.charAt(0).toUpperCase();

  const date = document.getElementById('topbar-date');
  if (date) date.textContent = new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
}

function logout() { clearAuth(); window.location.href = 'index.html'; }
