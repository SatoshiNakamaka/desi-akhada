// Swasthya Frontend Auth & Automatic Cloudflare D1 Cloud Sync
// Injects the topbar Account pill + Login/Signup modal and auto-syncs localStorage to /api/sync.

const SYNC_KEYS = [
  'desi_akhada_profile_v1',
  'desi_akhada_daily_logs_v1',
  'desi_akhada_saved_foods_v1',
  'desi_akhada_custom_exercises_v1',
  'desi_akhada_custom_db_foods_v1',
  'swasthya_body_logs_v1',
  'swasthya_water_v1',
  'swasthya_settings_v1',
  'swasthya_saved_routines_v1',
  'swasthya_theme_v1'
];

const LAST_SYNC_KEY = 'swasthya_last_sync_at_v1';
const GUEST_DISMISSED_KEY = 'swasthya_guest_dismissed_v1';

let storagePatchInstalled = false;
let isHydratingFromCloud = false;
let activeAuthState = {
  user: null,
  apiAvailable: false,
  syncStatus: 'local' // 'local' | 'syncing' | 'synced' | 'error'
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function collectLocalSnapshot() {
  const snapshot = {};
  for (const key of SYNC_KEYS) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    try {
      snapshot[key] = JSON.parse(raw);
    } catch {
      snapshot[key] = raw;
    }
  }
  return snapshot;
}

function applyCloudSnapshot(data, updatedAt, origSet, origRemove) {
  isHydratingFromCloud = true;
  try {
    for (const key of SYNC_KEYS) {
      if (data && Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined && data[key] !== null) {
        const val = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
        origSet.call(localStorage, key, val);
      } else {
        origRemove.call(localStorage, key);
      }
    }
    if (updatedAt) {
      origSet.call(localStorage, LAST_SYNC_KEY, String(updatedAt));
    }
  } finally {
    isHydratingFromCloud = false;
  }
}

function clearSyncedLocalData(origRemove) {
  isHydratingFromCloud = true;
  try {
    for (const key of SYNC_KEYS) {
      origRemove.call(localStorage, key);
    }
    origRemove.call(localStorage, LAST_SYNC_KEY);
  } finally {
    isHydratingFromCloud = false;
  }
}

function ensureProfileName(name, origSet) {
  if (!name) return;
  try {
    const raw = localStorage.getItem('desi_akhada_profile_v1');
    const prof = raw ? JSON.parse(raw) : {};
    if (!prof.name || prof.name === 'Sadhak' || prof.name === 'Pehalwan') {
      prof.name = name;
      origSet.call(localStorage, 'desi_akhada_profile_v1', JSON.stringify(prof));
    }
  } catch {
    // ignore
  }
}

async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const err = new Error('Cloudflare backend API is not running on this preview.');
    err.isOfflineApi = true;
    throw err;
  }

  const body = await res.json();
  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body;
}

export function initAuth() {
  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;

  // 1. Mount Topbar Account Pill Button
  const topbarControls = document.querySelector('.topbar-controls');
  const authTriggerBtn = document.createElement('button');
  authTriggerBtn.type = 'button';
  authTriggerBtn.className = 'auth-pill-btn';
  authTriggerBtn.id = 'authTriggerBtn';
  authTriggerBtn.innerHTML = `<span class="auth-dot"></span><span class="auth-pill-label">Sign In</span>`;

  if (topbarControls) {
    topbarControls.appendChild(authTriggerBtn);
  }

  // 2. Mount Auth & Account Focus Sheet
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.id = 'authSheet';
  backdrop.setAttribute('aria-hidden', 'true');

  backdrop.innerHTML = `
    <div class="focus-sheet sheet-auth" role="dialog" aria-modal="true" aria-label="Swasthya Account">
      <div class="sheet-grab" aria-hidden="true"></div>
      <div class="sheet-head">
        <div class="auth-head-brand">
          <img src="./logo.svg" alt="Swasthya Logo" class="auth-head-logo" />
          <div>
            <span class="angle-badge">Swasthya Account</span>
            <h2 class="sheet-title" id="authSheetTitle">Welcome Back</h2>
          </div>
        </div>
        <button type="button" class="sb-close-btn" id="authCloseBtn" aria-label="Close">✕</button>
      </div>

      <div class="sheet-body">
        <div class="auth-offline-note" id="authOfflineNote" hidden>
          <strong>Local Preview Mode:</strong> Start Cloudflare dev server (<code>npm run dev</code>) or open your deployed Cloudflare URL to enable live login &amp; cross-device sync.
        </div>

        <!-- VIEW A: LOGGED OUT (LOGIN / SIGN UP FORMS) -->
        <div id="authFormsView">
          <div class="db-tab-switch auth-tabs" role="tablist">
            <button type="button" class="unit-mode-btn active" id="authTabLogin" data-auth-tab="login">Log In</button>
            <button type="button" class="unit-mode-btn" id="authTabSignup" data-auth-tab="signup">Create Account</button>
          </div>

          <!-- Login Form -->
          <form id="authLoginForm" class="auth-form" novalidate>
            <label>
              <span>Email Address</span>
              <input type="email" id="loginEmail" autocomplete="email" placeholder="you@example.com" required />
            </label>
            <label>
              <span>Password</span>
              <input type="password" id="loginPassword" autocomplete="current-password" placeholder="Enter your password" required />
            </label>
            <p class="custom-db-msg" id="loginMsg" hidden></p>
            <button type="submit" class="btn btn-primary auth-submit-btn" id="loginSubmitBtn">Log In to Swasthya</button>
          </form>

          <!-- Sign Up Form -->
          <form id="authSignupForm" class="auth-form" novalidate hidden>
            <label>
              <span>Your Name</span>
              <input type="text" id="signupName" autocomplete="name" placeholder="e.g., Mahi" required />
            </label>
            <label>
              <span>Email Address</span>
              <input type="email" id="signupEmail" autocomplete="email" placeholder="you@example.com" required />
            </label>
            <label>
              <span>Password (minimum 8 characters)</span>
              <input type="password" id="signupPassword" autocomplete="new-password" placeholder="At least 8 characters" required />
            </label>
            <label>
              <span>Confirm Password</span>
              <input type="password" id="signupPasswordConfirm" autocomplete="new-password" placeholder="Re-enter password" required />
            </label>
            <p class="muted auth-import-hint">Any workouts, meals, or profile settings already saved on this device will automatically transfer into your new account.</p>
            <p class="custom-db-msg" id="signupMsg" hidden></p>
            <button type="submit" class="btn btn-primary auth-submit-btn" id="signupSubmitBtn">Create Account &amp; Sync</button>
          </form>

          <div class="auth-guest-row">
            <button type="button" class="text-action-btn" id="authContinueGuestBtn">Continue offline as Guest ›</button>
          </div>
        </div>

        <!-- VIEW B: LOGGED IN ACCOUNT & CLOUD SYNC STATUS -->
        <div id="authAccountView" hidden>
          <div class="auth-account-card">
            <img src="./logo.svg" alt="Swasthya" class="auth-account-emblem" />
            <div class="auth-account-meta">
              <strong id="accUserName">Sadhak</strong>
              <small id="accUserEmail">you@example.com</small>
              <span class="auth-sync-badge" id="accSyncBadge">Cloud Sync Active</span>
            </div>
          </div>

          <p class="muted" id="accLastSyncText" style="font-size:0.82rem;margin:12px 0 16px;">
            Your logs, custom workouts, foods, water limits, and profile automatically sync to Cloudflare D1.
          </p>

          <p class="custom-db-msg" id="accountMsg" hidden></p>

          <div class="auth-account-actions">
            <button type="button" class="btn btn-haldi btn-sm" id="accSyncNowBtn">Sync Now</button>
            <button type="button" class="btn btn-danger btn-sm" id="accLogoutBtn">Log Out</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);

  // DOM References
  const authSheetTitle = backdrop.querySelector('#authSheetTitle');
  const authCloseBtn = backdrop.querySelector('#authCloseBtn');
  const authOfflineNote = backdrop.querySelector('#authOfflineNote');
  const authFormsView = backdrop.querySelector('#authFormsView');
  const authAccountView = backdrop.querySelector('#authAccountView');

  const authTabLogin = backdrop.querySelector('#authTabLogin');
  const authTabSignup = backdrop.querySelector('#authTabSignup');
  const authLoginForm = backdrop.querySelector('#authLoginForm');
  const authSignupForm = backdrop.querySelector('#authSignupForm');
  const loginMsg = backdrop.querySelector('#loginMsg');
  const signupMsg = backdrop.querySelector('#signupMsg');
  const loginSubmitBtn = backdrop.querySelector('#loginSubmitBtn');
  const signupSubmitBtn = backdrop.querySelector('#signupSubmitBtn');
  const authContinueGuestBtn = backdrop.querySelector('#authContinueGuestBtn');

  const accUserName = backdrop.querySelector('#accUserName');
  const accUserEmail = backdrop.querySelector('#accUserEmail');
  const accSyncBadge = backdrop.querySelector('#accSyncBadge');
  const accLastSyncText = backdrop.querySelector('#accLastSyncText');
  const accountMsg = backdrop.querySelector('#accountMsg');
  const accSyncNowBtn = backdrop.querySelector('#accSyncNowBtn');
  const accLogoutBtn = backdrop.querySelector('#accLogoutBtn');

  function setMsg(el, text, isError = false) {
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
    el.classList.toggle('is-error', isError);
    el.classList.toggle('is-success', !isError && Boolean(text));
  }

  function updateAuthUI() {
    const { user, apiAvailable, syncStatus } = activeAuthState;
    const dot = authTriggerBtn.querySelector('.auth-dot');
    const lbl = authTriggerBtn.querySelector('.auth-pill-label');

    authOfflineNote.hidden = apiAvailable;

    if (user) {
      const firstName = String(user.name || 'Account').trim().split(/\s+/)[0];
      lbl.textContent = firstName;
      authTriggerBtn.classList.add('is-signed-in');
      dot.className = `auth-dot state-${syncStatus}`;

      authSheetTitle.textContent = 'Your Account';
      authFormsView.hidden = true;
      authAccountView.hidden = false;
      accUserName.textContent = user.name;
      accUserEmail.textContent = user.email;

      if (syncStatus === 'syncing') accSyncBadge.textContent = 'Syncing to Cloud...';
      else if (syncStatus === 'error') accSyncBadge.textContent = 'Sync Retrying';
      else accSyncBadge.textContent = 'Cloud Synced ✓';

      const lastTs = Number(localStorage.getItem(LAST_SYNC_KEY)) || 0;
      if (lastTs) {
        const formatted = new Date(lastTs).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit'
        });
        accLastSyncText.textContent = `Last synced with Cloudflare D1 at ${formatted}. Changes save automatically.`;
      }
    } else {
      lbl.textContent = 'Sign In';
      authTriggerBtn.classList.remove('is-signed-in');
      dot.className = 'auth-dot';

      authFormsView.hidden = false;
      authAccountView.hidden = true;
      authSheetTitle.textContent = authSignupForm.hidden ? 'Welcome Back' : 'Join Swasthya';
    }
  }

  function openAuthSheet(mode = 'login') {
    if (!activeAuthState.user) {
      switchAuthTab(mode);
    }
    setMsg(loginMsg, '');
    setMsg(signupMsg, '');
    setMsg(accountMsg, '');
    updateAuthUI();
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
  }

  function closeAuthSheet() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.sheet-backdrop.open')) {
      document.body.classList.remove('sheet-open');
    }
  }

  function switchAuthTab(tab) {
    const isLogin = tab === 'login';
    authTabLogin.classList.toggle('active', isLogin);
    authTabSignup.classList.toggle('active', !isLogin);
    authLoginForm.hidden = !isLogin;
    authSignupForm.hidden = isLogin;
    authSheetTitle.textContent = isLogin ? 'Welcome Back' : 'Join Swasthya';
    setMsg(loginMsg, '');
    setMsg(signupMsg, '');
  }

  // ==================== CLOUD SYNC ENGINE ====================
  let syncTimer = null;

  async function pushToCloud() {
    if (!activeAuthState.user || !activeAuthState.apiAvailable) return;
    activeAuthState.syncStatus = 'syncing';
    updateAuthUI();

    try {
      const snapshot = collectLocalSnapshot();
      const res = await apiRequest('/api/sync', {
        method: 'PUT',
        body: JSON.stringify({ data: snapshot })
      });
      if (res?.updatedAt) {
        origSetItem.call(localStorage, LAST_SYNC_KEY, String(res.updatedAt));
      }
      activeAuthState.syncStatus = 'synced';
    } catch {
      activeAuthState.syncStatus = 'error';
    }
    updateAuthUI();
  }

  function scheduleCloudSync() {
    if (!activeAuthState.user || !activeAuthState.apiAvailable) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushToCloud, 900);
  }

  function installAutoSyncHook() {
    if (storagePatchInstalled) return;
    storagePatchInstalled = true;

    Storage.prototype.setItem = function patchedSetItem(key, value) {
      origSetItem.call(this, key, value);
      if (this === window.localStorage && !isHydratingFromCloud && SYNC_KEYS.includes(key)) {
        scheduleCloudSync();
      }
    };

    Storage.prototype.removeItem = function patchedRemoveItem(key) {
      origRemoveItem.call(this, key);
      if (this === window.localStorage && !isHydratingFromCloud && SYNC_KEYS.includes(key)) {
        scheduleCloudSync();
      }
    };
  }

  // ==================== EVENT BINDINGS ====================
  authTriggerBtn.addEventListener('click', () => openAuthSheet('login'));
  authCloseBtn.addEventListener('click', closeAuthSheet);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeAuthSheet();
  });

  authTabLogin.addEventListener('click', () => switchAuthTab('login'));
  authTabSignup.addEventListener('click', () => switchAuthTab('signup'));

  authContinueGuestBtn.addEventListener('click', () => {
    try {
      sessionStorage.setItem(GUEST_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
    closeAuthSheet();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeAuthSheet();
    }
  });

  // LOGIN SUBMIT
  authLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = backdrop.querySelector('#loginEmail').value.trim();
    const password = backdrop.querySelector('#loginPassword').value;

    if (!email || !password) {
      setMsg(loginMsg, 'Enter both your email and password.', true);
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = 'Signing in...';
    setMsg(loginMsg, '');

    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      activeAuthState.user = res.user;
      activeAuthState.apiAvailable = true;

      // Pull account data from Cloudflare D1
      const syncRes = await apiRequest('/api/sync', { method: 'GET' });
      if (syncRes?.data && Object.keys(syncRes.data).length > 0) {
        applyCloudSnapshot(syncRes.data, syncRes.updatedAt, origSetItem, origRemoveItem);
      } else {
        ensureProfileName(res.user.name, origSetItem);
        await pushToCloud();
      }

      window.location.reload();
    } catch (err) {
      setMsg(loginMsg, err.message, true);
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Log In to Swasthya';
    }
  });

  // SIGNUP SUBMIT
  authSignupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = backdrop.querySelector('#signupName').value.trim();
    const email = backdrop.querySelector('#signupEmail').value.trim();
    const password = backdrop.querySelector('#signupPassword').value;
    const confirm = backdrop.querySelector('#signupPasswordConfirm').value;

    if (name.length < 2) {
      setMsg(signupMsg, 'Enter your name (at least 2 characters).', true);
      return;
    }
    if (!email || !email.includes('@')) {
      setMsg(signupMsg, 'Enter a valid email address.', true);
      return;
    }
    if (password.length < 8) {
      setMsg(signupMsg, 'Password must be at least 8 characters long.', true);
      return;
    }
    if (password !== confirm) {
      setMsg(signupMsg, 'Passwords do not match.', true);
      return;
    }

    signupSubmitBtn.disabled = true;
    signupSubmitBtn.textContent = 'Creating account...';
    setMsg(signupMsg, '');

    try {
      ensureProfileName(name, origSetItem);
      const initialData = collectLocalSnapshot();

      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, initialData })
      });

      activeAuthState.user = res.user;
      activeAuthState.apiAvailable = true;
      origSetItem.call(localStorage, LAST_SYNC_KEY, String(Date.now()));
      window.location.reload();
    } catch (err) {
      setMsg(signupMsg, err.message, true);
    } finally {
      signupSubmitBtn.disabled = false;
      signupSubmitBtn.textContent = 'Create Account & Sync';
    }
  });

  // MANUAL SYNC NOW
  accSyncNowBtn.addEventListener('click', async () => {
    accSyncNowBtn.disabled = true;
    accSyncNowBtn.textContent = 'Syncing...';
    setMsg(accountMsg, '');
    await pushToCloud();
    if (activeAuthState.syncStatus === 'synced') {
      setMsg(accountMsg, '✓ All Swasthya data synced to Cloudflare D1.', false);
    } else {
      setMsg(accountMsg, 'Could not reach server. Check your internet connection.', true);
    }
    accSyncNowBtn.disabled = false;
    accSyncNowBtn.textContent = 'Sync Now';
  });

  // LOG OUT
  accLogoutBtn.addEventListener('click', async () => {
    accLogoutBtn.disabled = true;
    accLogoutBtn.textContent = 'Logging out...';
    try {
      // Flush any unsaved changes before signing out
      await pushToCloud();
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if offline
    }
    clearSyncedLocalData(origRemoveItem);
    try {
      sessionStorage.removeItem(GUEST_DISMISSED_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  });

  // ==================== BOOTSTRAP SESSION CHECK ====================
  async function checkSessionOnLoad() {
    installAutoSyncHook();
    try {
      const me = await apiRequest('/api/auth/me', { method: 'GET' });
      activeAuthState.apiAvailable = true;
      activeAuthState.user = me.user || null;

      if (activeAuthState.user) {
        activeAuthState.syncStatus = 'synced';
        updateAuthUI();

        // Check if another device saved newer data to D1
        const syncRes = await apiRequest('/api/sync', { method: 'GET' });
        const localLastSync = Number(localStorage.getItem(LAST_SYNC_KEY)) || 0;
        const cloudUpdatedAt = Number(syncRes?.updatedAt) || 0;

        if (syncRes?.data && cloudUpdatedAt > localLastSync + 1500) {
          applyCloudSnapshot(syncRes.data, cloudUpdatedAt, origSetItem, origRemoveItem);
          window.location.reload();
          return;
        }
        if (!syncRes?.data && Object.keys(collectLocalSnapshot()).length > 0) {
          await pushToCloud();
        }
      } else {
        updateAuthUI();
        const guestDismissed = sessionStorage.getItem(GUEST_DISMISSED_KEY) === '1';
        if (!guestDismissed) {
          openAuthSheet('login');
        }
      }
    } catch {
      // Plain static preview (no Cloudflare Worker running) — stay quiet and functional
      activeAuthState.apiAvailable = false;
      activeAuthState.user = null;
      updateAuthUI();
    }
  }

  checkSessionOnLoad();

  return {
    openAuthSheet,
    getUser: () => activeAuthState.user
  };
}