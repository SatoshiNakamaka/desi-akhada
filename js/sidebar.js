// Swasthya Slide-Out Menu: Profile & Body Logs, Custom Water Target, Culture, DB Hub & Preferences

const PROFILE_KEY = 'desi_akhada_profile_v1';
const BODY_LOGS_KEY = 'swasthya_body_logs_v1';
const WATER_KEY = 'swasthya_water_v1';
const LEGACY_WATER_KEY = 'desi_akhada_water_v1';
const SETTINGS_KEY = 'swasthya_settings_v1';

const DEFAULT_PROFILE = {
  name: 'Sadhak',
  gender: 'male',
  age: 26,
  heightCm: 175,
  weightKg: 75,
  activity: 1.55,
  goal: 'maintain',
  photoDataUrl: '',
  waistCm: '',
  chestCm: '',
  armsCm: '',
  thighsCm: '',
  bodyFat: ''
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function todayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function formatShortDate(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  if (!y || !m || !d) return key;
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: '2-digit'
  });
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== STORAGE HELPERS ====================
export function readProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function writeProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function computeProfileTargets(p = readProfile()) {
  const w = Math.max(30, Number(p.weightKg) || 75);
  const h = Math.max(120, Number(p.heightCm) || 175);
  const a = Math.max(14, Number(p.age) || 26);
  const act = Number(p.activity) || 1.55;

  const bmr =
    p.gender === 'female'
      ? 10 * w + 6.25 * h - 5 * a - 161
      : 10 * w + 6.25 * h - 5 * a + 5;
  const tdee = Math.round(bmr * act);
  const delta = p.goal === 'cut' ? -450 : p.goal === 'bulk' ? 300 : 0;
  const calories = Math.max(1200, Math.round(tdee + delta));
  const protein = Math.round(w * (p.goal === 'cut' ? 1.8 : 1.6));
  const bmi = Number((w / ((h / 100) ** 2)).toFixed(1));

  return { bmi, tdee, calories, protein };
}

function readBodyLogs() {
  try {
    const raw = localStorage.getItem(BODY_LOGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => String(b.date).localeCompare(String(a.date)))
      : [];
  } catch {
    return [];
  }
}

function writeBodyLogs(list) {
  try {
    localStorage.setItem(BODY_LOGS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function readWaterState() {
  const fallback = { targetMl: 3000, byDate: {} };
  try {
    const raw = localStorage.getItem(WATER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        targetMl: Math.min(12000, Math.max(500, Number(parsed.targetMl) || 3000)),
        byDate: parsed.byDate && typeof parsed.byDate === 'object' ? parsed.byDate : {}
      };
    }
    const legacy = localStorage.getItem(LEGACY_WATER_KEY);
    if (legacy) {
      const leg = JSON.parse(legacy);
      const byDate = {};
      if (leg?.date && Number(leg.ml) > 0) byDate[leg.date] = Number(leg.ml);
      const migrated = { targetMl: 3000, byDate };
      localStorage.setItem(WATER_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function writeWaterState(water) {
  try {
    localStorage.setItem(WATER_KEY, JSON.stringify(water));
  } catch {
    // ignore
  }
}

function readSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ecoMode: false, defaultRest: 45, ...JSON.parse(raw) } : { ecoMode: false, defaultRest: 45 };
  } catch {
    return { ecoMode: false, defaultRest: 45 };
  }
}

function writeSettings(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

// Resize & compress uploaded avatar cleanly for localStorage
function compressAvatarFile(file, size = 180) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ==================== SIDEBAR INITIALIZER ====================
export function initSidebar({
  onSwitchRealm,
  onOpenSheet,
  onProfileChange,
  onWaterChange
} = {}) {
  let profile = readProfile();
  let bodyLogs = readBodyLogs();
  let water = readWaterState();
  let settings = readSettings();
  let isOpen = false;
  let activeWaterDate = todayDateKey();

  // Apply persisted settings immediately
  document.body.classList.toggle('eco-mode', Boolean(settings.ecoMode));
  const poseRestInput = document.getElementById('restInput');
  if (poseRestInput && settings.defaultRest) {
    poseRestInput.value = settings.defaultRest;
  }

  // 1. Mount Hamburger Trigger inside Topbar beside Brand
  const topbarInner = document.querySelector('.topbar-inner');
  const brandEl = document.getElementById('brandHome');
  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.className = 'menu-trigger';
  menuBtn.id = 'sidebarTriggerBtn';
  menuBtn.setAttribute('aria-label', 'Open Swasthya Menu');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.innerHTML = `
    <span class="bar b1"></span>
    <span class="bar b2"></span>
    <span class="bar b3"></span>
  `;

  if (topbarInner && brandEl) {
    const cluster = document.createElement('div');
    cluster.className = 'brand-cluster';
    topbarInner.insertBefore(cluster, brandEl);
    cluster.appendChild(menuBtn);
    cluster.appendChild(brandEl);
  }

  // 2. Mount Backdrop & Slide-Out Drawer
  const backdrop = document.createElement('div');
  backdrop.className = 'sidebar-backdrop';
  backdrop.id = 'sidebarBackdrop';

  const aside = document.createElement('aside');
  aside.className = 'akhada-sidebar';
  aside.id = 'swasthyaSidebar';
  aside.setAttribute('aria-hidden', 'true');
  aside.setAttribute('aria-label', 'Swasthya Navigation & Settings');

  aside.innerHTML = `
    <div class="sidebar-top">
      <div class="sidebar-profile-mini">
        <div class="sidebar-avatar" id="sbHeaderAvatar">S</div>
        <div>
          <span class="sb-greeting">Namaste</span>
          <strong class="sb-name" id="sbHeaderName">Sadhak</strong>
        </div>
      </div>
      <button type="button" class="sb-close-btn" id="sbCloseBtn" aria-label="Close Menu">✕</button>
    </div>

    <div class="sidebar-viewport" id="sbViewport">
      <!-- MAIN MENU SCREEN -->
      <div class="sb-screen sb-main-screen">
        <div class="sb-quick-targets">
          <div class="sb-mini-pill"><span>Calories</span><strong id="sbMiniCal">--</strong></div>
          <div class="sb-mini-pill"><span>Protein</span><strong id="sbMiniPro">--</strong></div>
          <div class="sb-mini-pill"><span>Jal Goal</span><strong id="sbMiniWater">--</strong></div>
        </div>

        <div class="sb-section-label">Dashboard &amp; Tools</div>
        <div class="sb-nav-list">
          <button type="button" class="sb-nav-item" data-sb-panel="profile">
            <span class="sb-nav-ico">👤</span>
            <span class="sb-nav-copy">
              <strong>Profile &amp; Body Logs</strong>
              <small>Photo, vitals, measurements &amp; targets</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-panel="hydration">
            <span class="sb-nav-ico">💧</span>
            <span class="sb-nav-copy">
              <strong>Jal • Hydration</strong>
              <small>Daily water log &amp; custom intake limit</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-sheet="analyticsSheet">
            <span class="sb-nav-ico">📈</span>
            <span class="sb-nav-copy">
              <strong>Progress &amp; Graphs</strong>
              <small>Weight, calories, macros &amp; training trends</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-sheet="workoutBuilderSheet">
            <span class="sb-nav-ico">🏋️</span>
            <span class="sb-nav-copy">
              <strong>Custom Workouts</strong>
              <small>Create, save &amp; start routines in 1 tap</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-sheet="databaseManagerSheet">
            <span class="sb-nav-ico">➕</span>
            <span class="sb-nav-copy">
              <strong>Add to Database</strong>
              <small>Add custom exercises &amp; validated foods</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-panel="culture">
            <span class="sb-nav-ico">🪔</span>
            <span class="sb-nav-copy">
              <strong>About Swasthya</strong>
              <small>The culture of Vyayam &amp; Ahar</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-sb-panel="settings">
            <span class="sb-nav-ico">⚙️</span>
            <span class="sb-nav-copy">
              <strong>Preferences &amp; Backup</strong>
              <small>Eco mode, rest timer &amp; JSON export</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>
        </div>
      </div>

      <!-- SUB-PANEL SCREEN -->
      <div class="sb-screen sb-sub-screen">
        <button type="button" class="sb-back-btn" id="sbBackBtn">‹ Back to Menu</button>

        <!-- PANEL 1: PROFILE, PHOTO & BODY MEASUREMENTS -->
        <div class="sb-panel" id="sbPanel-profile" hidden>
          <div class="sb-card-highlight">
            <div class="sb-calc-row">
              <div><span>BMI</span><strong id="sbCalcBmi">--</strong></div>
              <div><span>Daily Kcal</span><strong id="sbCalcCal">--</strong></div>
              <div><span>Protein</span><strong id="sbCalcPro">--</strong></div>
            </div>
          </div>

          <div class="sb-avatar-upload">
            <div class="sb-avatar-preview" id="sbProfileAvatarPrev">S</div>
            <div class="sb-photo-actions">
              <strong style="font-size:0.88rem;">Profile Photo</strong>
              <div class="sb-photo-btns">
                <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                  <span>Upload</span>
                  <input type="file" id="sbPhotoInput" accept="image/*" hidden />
                </label>
                <button type="button" class="btn btn-ghost btn-sm" id="sbRemovePhotoBtn" hidden>Remove</button>
              </div>
            </div>
          </div>

          <form id="sbProfileForm" class="sb-form">
            <label>
              <span>Your Name</span>
              <input type="text" id="sbNameInput" placeholder="e.g., Mahi" required />
            </label>
            <div class="sb-form-row">
              <label>
                <span>Gender</span>
                <select id="sbGenderInput">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </label>
              <label>
                <span>Age (yrs)</span>
                <input type="number" id="sbAgeInput" min="14" max="95" required />
              </label>
            </div>
            <div class="sb-form-row">
              <label>
                <span>Height (cm)</span>
                <input type="number" id="sbHeightInput" min="120" max="240" required />
              </label>
              <label>
                <span>Current Weight (kg)</span>
                <input type="number" id="sbWeightInput" min="30" max="250" step="0.1" required />
              </label>
            </div>
            <div class="sb-form-row">
              <label>
                <span>Activity Level</span>
                <select id="sbActivityInput">
                  <option value="1.2">Sedentary</option>
                  <option value="1.375">Light (1–3d/wk)</option>
                  <option value="1.55">Moderate (3–5d/wk)</option>
                  <option value="1.725">Hard (6–7d/wk)</option>
                  <option value="1.9">Athlete / Akhada</option>
                </select>
              </label>
              <label>
                <span>Goal</span>
                <select id="sbGoalInput">
                  <option value="cut">Fat Loss (−450)</option>
                  <option value="maintain">Maintain / Recomp</option>
                  <option value="bulk">Lean Gain (+300)</option>
                </select>
              </label>
            </div>
            <button type="submit" class="btn btn-primary btn-sm" id="sbSaveProfileBtn">Save Profile</button>
          </form>

          <div class="sb-section-label" style="margin-top:22px;">Body Measurements &amp; Progress Log</div>
          <form id="sbMeasureForm" class="sb-form sb-info-box">
            <div class="sb-form-row">
              <label>
                <span>Log Date</span>
                <input type="date" id="sbMeasDate" required />
              </label>
              <label>
                <span>Weight (kg) *</span>
                <input type="number" id="sbMeasWeight" min="30" max="250" step="0.1" placeholder="e.g., 105.0" required />
              </label>
            </div>
            <div class="sb-form-row">
              <label>
                <span>Waist (cm)</span>
                <input type="number" id="sbMeasWaist" min="40" max="200" step="0.1" placeholder="Optional" />
              </label>
              <label>
                <span>Chest (cm)</span>
                <input type="number" id="sbMeasChest" min="50" max="200" step="0.1" placeholder="Optional" />
              </label>
            </div>
            <div class="sb-form-row">
              <label>
                <span>Arms (cm)</span>
                <input type="number" id="sbMeasArms" min="15" max="80" step="0.1" placeholder="Optional" />
              </label>
              <label>
                <span>Thighs (cm)</span>
                <input type="number" id="sbMeasThighs" min="30" max="120" step="0.1" placeholder="Optional" />
              </label>
            </div>
            <label>
              <span>Body Fat (%)</span>
              <input type="number" id="sbMeasBf" min="3" max="60" step="0.1" placeholder="Optional" />
            </label>
            <button type="submit" class="btn btn-haldi btn-sm">+ Log Measurement</button>
          </form>

          <div class="sb-measure-list" id="sbMeasureList"></div>
        </div>

        <!-- PANEL 2: JAL / HYDRATION WITH CUSTOM DAILY LIMIT -->
        <div class="sb-panel" id="sbPanel-hydration" hidden>
          <div class="sb-water-card">
            <div class="sb-water-head">
              <strong>Today's Water Intake</strong>
              <strong id="sbWaterStatusText">0 / 3000 ml</strong>
            </div>
            <div class="sb-water-track">
              <div class="sb-water-fill" id="sbWaterFill"></div>
            </div>
            <div class="sb-water-actions">
              <button type="button" class="btn btn-primary btn-sm" data-sb-water="250">+250 ml</button>
              <button type="button" class="btn btn-haldi btn-sm" data-sb-water="500">+500 ml</button>
              <button type="button" class="btn btn-ghost btn-sm" data-sb-water="-250">−250 ml</button>
              <button type="button" class="btn btn-ghost btn-sm" id="sbWaterResetBtn">Reset</button>
            </div>

            <div class="sb-water-target-row">
              <label style="flex:1;margin:0;">
                <span style="display:block;font-size:0.74rem;font-weight:700;color:var(--muted);margin-bottom:4px;">Custom Daily Limit (ml)</span>
                <input type="number" id="sbWaterTargetInput" min="500" max="12000" step="100" value="3000" />
              </label>
              <button type="button" class="btn btn-primary btn-sm" id="sbSaveWaterTargetBtn" style="align-self:flex-end;">Update Limit</button>
            </div>

            <div class="sb-rest-chips" id="sbWaterPresetRow">
              <button type="button" class="gram-chip" data-water-preset="2500">2.5 L</button>
              <button type="button" class="gram-chip" data-water-preset="3000">3.0 L</button>
              <button type="button" class="gram-chip" data-water-preset="4000">4.0 L</button>
              <button type="button" class="gram-chip" data-water-preset="5000">5.0 L</button>
            </div>
          </div>

          <div class="sb-info-box">
            <p style="margin:0;">If you train intensely, play outdoor sports, or live in warm Indian summers, raise your daily Jal limit to 3.5–5 L so your dashboard bar and hydration graph stay calibrated to your body.</p>
          </div>
        </div>

        <!-- PANEL 3: ABOUT SWASTHYA — VYAYAM & AHAR CULTURE -->
        <div class="sb-panel" id="sbPanel-culture" hidden>
          <div class="sb-culture-card">
            <span class="angle-badge">Swa + Stha • Rooted in Oneself</span>
            <h4>Swasthya</h4>
            <p>In Indian thought, <strong>Swasthya</strong> means more than the absence of illness—it translates literally to <em>"being established in oneself."</em> True health is the steady alignment of strength, nourishment, hydration, and daily consistency.</p>
            <p>Swasthya brings this philosophy into one calm, distraction-free companion: real-time AI form guidance, honest Indian nutrition science, and long-term progress tracking—without noisy feeds or paywalls.</p>
            <blockquote class="sb-culture-quote">"Shariram adyam khalu dharma sadhanam" — A strong, cared-for body is the foundation for every duty and ambition in life.</blockquote>
          </div>

          <div class="sb-culture-card">
            <span class="angle-badge">Vyayam • Strength as Sadhana</span>
            <h4>The Culture of Vyayam</h4>
            <p>Long before modern gyms, Indian <strong>Akhadas</strong> treated physical training as daily discipline (<em>Sadhana</em>). Movements like <strong>Baithak</strong>, <strong>Dand</strong>, <strong>Mugdar</strong>, and <strong>Gada</strong> were designed for resilient joints, lung capacity, grip strength, and mental composure.</p>
            <p>Whether you lift heavy iron under strict mechanical tension or flow through traditional bodyweight sets, Swasthya pairs every movement with its Indian root so heritage and modern biomechanics live side by side.</p>
          </div>

          <div class="sb-culture-card">
            <span class="angle-badge">Ahar • Food as Medicine</span>
            <h4>The Culture of Ahar</h4>
            <p>In classical Indian wellness, <strong>Ahar</strong> (nourishment) is considered the first medicine. Real Indian kitchens run on regional staples—paneer, dals, jowar &amp; bajra bhakris, curd, sprouts, millets, and seasonal produce—yet most fitness apps ignore them.</p>
            <p>Swasthya centers Indian (IFCT) staples alongside global foods, portion-aware counting (katoris, rotis, scoops, grams), and AI plate scanning so eating ghar-ka-khana stays effortless to measure.</p>
          </div>
        </div>

        <!-- PANEL 4: PREFERENCES & DATA BACKUP -->
        <div class="sb-panel" id="sbPanel-settings" hidden>
          <div class="sb-setting-row">
            <div>
              <strong>Eco Mode (Calm Background)</strong>
              <small class="muted">Pauses floating vector animations to save battery.</small>
            </div>
            <label class="sb-switch">
              <input type="checkbox" id="sbEcoToggle" />
              <span class="sb-slider"></span>
            </label>
          </div>

          <div class="sb-setting-block">
            <strong style="display:block;font-size:0.92rem;">Default Pose Studio Rest Timer</strong>
            <small class="muted">Applied automatically between sets.</small>
            <div class="sb-rest-chips" id="sbRestPresets">
              <button type="button" class="gram-chip" data-rest="30">30s</button>
              <button type="button" class="gram-chip" data-rest="45">45s</button>
              <button type="button" class="gram-chip" data-rest="60">60s</button>
              <button type="button" class="gram-chip" data-rest="90">90s</button>
              <button type="button" class="gram-chip" data-rest="120">120s</button>
            </div>
          </div>

          <div class="sb-setting-block">
            <strong style="display:block;font-size:0.92rem;">Backup &amp; Restore Local Data</strong>
            <small class="muted" style="display:block;margin-bottom:10px;">Export all logs, profile, body measurements, routines, and custom foods as JSON.</small>
            <div class="sb-data-actions">
              <button type="button" class="btn btn-primary btn-sm" id="sbExportDataBtn">Export JSON</button>
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                <span>Import JSON</span>
                <input type="file" id="sbImportDataInput" accept="application/json" hidden />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(aside);

  // ==================== DOM REFS ====================
  const sbViewport = aside.querySelector('#sbViewport');
  const sbCloseBtn = aside.querySelector('#sbCloseBtn');
  const sbBackBtn = aside.querySelector('#sbBackBtn');
  const sbHeaderAvatar = aside.querySelector('#sbHeaderAvatar');
  const sbHeaderName = aside.querySelector('#sbHeaderName');
  const sbMiniCal = aside.querySelector('#sbMiniCal');
  const sbMiniPro = aside.querySelector('#sbMiniPro');
  const sbMiniWater = aside.querySelector('#sbMiniWater');

  const sbProfileAvatarPrev = aside.querySelector('#sbProfileAvatarPrev');
  const sbPhotoInput = aside.querySelector('#sbPhotoInput');
  const sbRemovePhotoBtn = aside.querySelector('#sbRemovePhotoBtn');
  const sbProfileForm = aside.querySelector('#sbProfileForm');
  const sbSaveProfileBtn = aside.querySelector('#sbSaveProfileBtn');
  const sbMeasureForm = aside.querySelector('#sbMeasureForm');
  const sbMeasureList = aside.querySelector('#sbMeasureList');

  const sbWaterStatusText = aside.querySelector('#sbWaterStatusText');
  const sbWaterFill = aside.querySelector('#sbWaterFill');
  const sbWaterTargetInput = aside.querySelector('#sbWaterTargetInput');
  const sbSaveWaterTargetBtn = aside.querySelector('#sbSaveWaterTargetBtn');
  const sbWaterResetBtn = aside.querySelector('#sbWaterResetBtn');
  const sbWaterPresetRow = aside.querySelector('#sbWaterPresetRow');

  const sbEcoToggle = aside.querySelector('#sbEcoToggle');
  const sbRestPresets = aside.querySelector('#sbRestPresets');
  const sbExportDataBtn = aside.querySelector('#sbExportDataBtn');
  const sbImportDataInput = aside.querySelector('#sbImportDataInput');

  // ==================== RENDER SYNC ====================
  function renderAvatarInto(el) {
    if (!el) return;
    if (profile.photoDataUrl) {
      el.innerHTML = `<img src="${profile.photoDataUrl}" alt="${esc(profile.name)}" />`;
    } else {
      const initial = (profile.name || 'S').trim().charAt(0).toUpperCase() || 'S';
      el.textContent = initial;
    }
  }

  function syncAvatarAndGreeting() {
    const cleanName = (profile.name || '').trim() || 'Sadhak';
    const greetingNameEl = document.getElementById('greetingName');
    const greetingAvatarEl = document.getElementById('greetingAvatarBtn');

    if (greetingNameEl) greetingNameEl.textContent = cleanName;
    if (sbHeaderName) sbHeaderName.textContent = cleanName;

    renderAvatarInto(sbHeaderAvatar);
    renderAvatarInto(sbProfileAvatarPrev);
    if (greetingAvatarEl) renderAvatarInto(greetingAvatarEl);
    if (sbRemovePhotoBtn) sbRemovePhotoBtn.hidden = !profile.photoDataUrl;
  }

  function syncProfileUI() {
    const t = computeProfileTargets(profile);

    aside.querySelector('#sbCalcBmi').textContent = t.bmi;
    aside.querySelector('#sbCalcCal').textContent = `${t.calories} kcal`;
    aside.querySelector('#sbCalcPro').textContent = `${t.protein} g`;

    sbMiniCal.textContent = `${t.calories}`;
    sbMiniPro.textContent = `${t.protein}g`;

    aside.querySelector('#sbNameInput').value = profile.name || '';
    aside.querySelector('#sbGenderInput').value = profile.gender || 'male';
    aside.querySelector('#sbAgeInput').value = profile.age || 26;
    aside.querySelector('#sbHeightInput').value = profile.heightCm || 175;
    aside.querySelector('#sbWeightInput').value = profile.weightKg || 75;
    aside.querySelector('#sbActivityInput').value = String(profile.activity || 1.55);
    aside.querySelector('#sbGoalInput').value = profile.goal || 'maintain';

    const measDateEl = aside.querySelector('#sbMeasDate');
    if (measDateEl && !measDateEl.value) measDateEl.value = todayDateKey();
    const measWeightEl = aside.querySelector('#sbMeasWeight');
    if (measWeightEl && !measWeightEl.value) measWeightEl.value = profile.weightKg || '';

    syncAvatarAndGreeting();
    renderBodyLogsList();
  }

  function renderBodyLogsList() {
    if (!sbMeasureList) return;
    if (!bodyLogs.length) {
      sbMeasureList.innerHTML = `<div class="log-empty-state">No body measurement logs yet. Log your weight &amp; measurements above to track trends on your Graphs.</div>`;
      return;
    }

    sbMeasureList.innerHTML = '';
    bodyLogs.slice(0, 12).forEach((row) => {
      const parts = [];
      if (row.weightKg) parts.push(`${row.weightKg} kg`);
      if (row.waistCm) parts.push(`Waist ${row.waistCm}cm`);
      if (row.chestCm) parts.push(`Chest ${row.chestCm}cm`);
      if (row.armsCm) parts.push(`Arms ${row.armsCm}cm`);
      if (row.thighsCm) parts.push(`Thighs ${row.thighsCm}cm`);
      if (row.bodyFat) parts.push(`${row.bodyFat}% BF`);

      const item = document.createElement('div');
      item.className = 'sb-measure-row';
      item.innerHTML = `
        <div>
          <strong>${formatShortDate(row.date)}</strong>
          <small>${esc(parts.join(' • '))}</small>
        </div>
        <button type="button" class="log-del-btn" aria-label="Delete log">✕</button>
      `;
      item.querySelector('.log-del-btn').addEventListener('click', () => {
        bodyLogs = bodyLogs.filter((b) => b.id !== row.id);
        writeBodyLogs(bodyLogs);
        renderBodyLogsList();
        onProfileChange?.();
      });
      sbMeasureList.appendChild(item);
    });
  }

  function syncWaterUI() {
    const ml = Number(water.byDate[activeWaterDate]) || 0;
    const pct = Math.min(100, Math.round((ml / water.targetMl) * 100));

    sbWaterStatusText.textContent = `${ml} / ${water.targetMl} ml`;
    sbWaterFill.style.width = `${pct}%`;
    sbWaterTargetInput.value = water.targetMl;
    sbMiniWater.textContent = `${(water.targetMl / 1000).toFixed(1)}L`;

    sbWaterPresetRow.querySelectorAll('[data-water-preset]').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.waterPreset) === water.targetMl);
    });
  }

  function syncSettingsUI() {
    sbEcoToggle.checked = Boolean(settings.ecoMode);
    sbRestPresets.querySelectorAll('[data-rest]').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.rest) === Number(settings.defaultRest));
    });
  }

  // ==================== OPEN / CLOSE & NAVIGATION ====================
  function showPanel(panelId) {
    aside.querySelectorAll('.sb-panel').forEach((p) => {
      p.hidden = p.id !== `sbPanel-${panelId}`;
    });
    sbViewport.classList.add('in-sub');
  }

  function showMainMenu() {
    sbViewport.classList.remove('in-sub');
  }

  function openSidebar(panelId = null) {
    isOpen = true;
    aside.classList.add('open');
    backdrop.classList.add('open');
    menuBtn.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    aside.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sidebar-open');
    syncProfileUI();
    syncWaterUI();
    syncSettingsUI();
    if (panelId) showPanel(panelId);
    else showMainMenu();
  }

  function closeSidebar() {
    isOpen = false;
    aside.classList.remove('open');
    backdrop.classList.remove('open');
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    aside.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sidebar-open');
  }

  menuBtn.addEventListener('click', () => (isOpen ? closeSidebar() : openSidebar()));
  sbCloseBtn.addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);
  sbBackBtn.addEventListener('click', showMainMenu);

  // Clicking header avatar opens Profile directly
  document.getElementById('greetingAvatarBtn')?.addEventListener('click', () => openSidebar('profile'));

  aside.querySelectorAll('[data-sb-panel]').forEach((btn) => {
    btn.addEventListener('click', () => showPanel(btn.dataset.sbPanel));
  });

  aside.querySelectorAll('[data-sb-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sheetId = btn.dataset.sbSheet;
      closeSidebar();
      setTimeout(() => onOpenSheet?.(sheetId), 140);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeSidebar();
  });

  // ==================== PROFILE & BODY MEASUREMENTS EVENTS ====================
  sbPhotoInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressAvatarFile(file, 180);
      profile.photoDataUrl = dataUrl;
      writeProfile(profile);
      syncAvatarAndGreeting();
      onProfileChange?.();
    } catch (err) {
      alert(err.message);
    } finally {
      sbPhotoInput.value = '';
    }
  });

  sbRemovePhotoBtn.addEventListener('click', () => {
    profile.photoDataUrl = '';
    writeProfile(profile);
    syncAvatarAndGreeting();
    onProfileChange?.();
  });

  sbProfileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newWeight = Math.max(30, Number(aside.querySelector('#sbWeightInput').value) || 75);
    const weightChanged = Number(profile.weightKg) !== newWeight;

    profile = {
      ...profile,
      name: aside.querySelector('#sbNameInput').value.trim() || 'Sadhak',
      gender: aside.querySelector('#sbGenderInput').value,
      age: Math.max(14, Number(aside.querySelector('#sbAgeInput').value) || 26),
      heightCm: Math.max(120, Number(aside.querySelector('#sbHeightInput').value) || 175),
      weightKg: newWeight,
      activity: Number(aside.querySelector('#sbActivityInput').value) || 1.55,
      goal: aside.querySelector('#sbGoalInput').value
    };
    writeProfile(profile);

    // If weight changed or no body logs exist yet, record today's weight automatically for graphs
    if (weightChanged || !bodyLogs.length) {
      upsertBodyLog({ date: todayDateKey(), weightKg: newWeight });
    }

    syncProfileUI();
    onProfileChange?.();

    sbSaveProfileBtn.textContent = 'Saved ✓';
    setTimeout(() => {
      sbSaveProfileBtn.textContent = 'Save Profile';
    }, 1000);
  });

  function upsertBodyLog({ date, weightKg, waistCm = 0, chestCm = 0, armsCm = 0, thighsCm = 0, bodyFat = 0 }) {
    const cleanDate = date || todayDateKey();
    const existingIdx = bodyLogs.findIndex((b) => b.date === cleanDate);
    const entry = {
      id: existingIdx >= 0 ? bodyLogs[existingIdx].id : `bl-${Date.now()}`,
      date: cleanDate,
      weightKg: Number(weightKg) || 0,
      waistCm: Number(waistCm) || 0,
      chestCm: Number(chestCm) || 0,
      armsCm: Number(armsCm) || 0,
      thighsCm: Number(thighsCm) || 0,
      bodyFat: Number(bodyFat) || 0
    };

    if (existingIdx >= 0) {
      // Preserve any measurements already recorded for that date if left blank
      const prev = bodyLogs[existingIdx];
      bodyLogs[existingIdx] = {
        ...prev,
        weightKg: entry.weightKg || prev.weightKg,
        waistCm: entry.waistCm || prev.waistCm,
        chestCm: entry.chestCm || prev.chestCm,
        armsCm: entry.armsCm || prev.armsCm,
        thighsCm: entry.thighsCm || prev.thighsCm,
        bodyFat: entry.bodyFat || prev.bodyFat
      };
    } else {
      bodyLogs.unshift(entry);
    }

    bodyLogs.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    writeBodyLogs(bodyLogs);
  }

  sbMeasureForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = aside.querySelector('#sbMeasDate').value || todayDateKey();
    const weightKg = Number(aside.querySelector('#sbMeasWeight').value);
    if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) {
      alert('Enter a valid weight between 30 and 250 kg.');
      return;
    }

    const waistCm = Number(aside.querySelector('#sbMeasWaist').value) || 0;
    const chestCm = Number(aside.querySelector('#sbMeasChest').value) || 0;
    const armsCm = Number(aside.querySelector('#sbMeasArms').value) || 0;
    const thighsCm = Number(aside.querySelector('#sbMeasThighs').value) || 0;
    const bodyFat = Number(aside.querySelector('#sbMeasBf').value) || 0;

    upsertBodyLog({ date, weightKg, waistCm, chestCm, armsCm, thighsCm, bodyFat });

    // Sync latest weight to profile if logging for today or newer
    if (!bodyLogs.length || date >= bodyLogs[0].date) {
      profile.weightKg = weightKg;
      writeProfile(profile);
    }

    aside.querySelector('#sbMeasWaist').value = '';
    aside.querySelector('#sbMeasChest').value = '';
    aside.querySelector('#sbMeasArms').value = '';
    aside.querySelector('#sbMeasThighs').value = '';
    aside.querySelector('#sbMeasBf').value = '';

    syncProfileUI();
    onProfileChange?.();
  });

  // ==================== HYDRATION EVENTS ====================
  function addWater(deltaMl, dateKey = activeWaterDate) {
    const key = dateKey || todayDateKey();
    const curr = Number(water.byDate[key]) || 0;
    const next = Math.min(15000, Math.max(0, curr + Number(deltaMl)));
    if (next === 0) delete water.byDate[key];
    else water.byDate[key] = next;
    writeWaterState(water);
    syncWaterUI();
    onWaterChange?.();
  }

  function setWaterTarget(ml) {
    const clamped = Math.min(12000, Math.max(500, Math.round(Number(ml) || 3000)));
    water.targetMl = clamped;
    writeWaterState(water);
    syncWaterUI();
    onWaterChange?.();
  }

  aside.querySelectorAll('[data-sb-water]').forEach((btn) => {
    btn.addEventListener('click', () => addWater(Number(btn.dataset.sbWater)));
  });

  sbWaterResetBtn.addEventListener('click', () => {
    delete water.byDate[activeWaterDate];
    writeWaterState(water);
    syncWaterUI();
    onWaterChange?.();
  });

  sbSaveWaterTargetBtn.addEventListener('click', () => {
    setWaterTarget(sbWaterTargetInput.value);
    sbSaveWaterTargetBtn.textContent = 'Updated ✓';
    setTimeout(() => {
      sbSaveWaterTargetBtn.textContent = 'Update Limit';
    }, 900);
  });

  sbWaterPresetRow.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-water-preset]');
    if (!chip) return;
    setWaterTarget(Number(chip.dataset.waterPreset));
  });

  // ==================== SETTINGS & BACKUP EVENTS ====================
  sbEcoToggle.addEventListener('change', () => {
    settings.ecoMode = sbEcoToggle.checked;
    document.body.classList.toggle('eco-mode', settings.ecoMode);
    writeSettings(settings);
  });

  sbRestPresets.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-rest]');
    if (!chip) return;
    settings.defaultRest = Number(chip.dataset.rest);
    writeSettings(settings);
    if (poseRestInput) poseRestInput.value = settings.defaultRest;
    syncSettingsUI();
  });

  sbExportDataBtn.addEventListener('click', () => {
    const bundle = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('desi_akhada_') || k.startsWith('swasthya_'))) {
        try {
          bundle[k] = JSON.parse(localStorage.getItem(k));
        } catch {
          bundle[k] = localStorage.getItem(k);
        }
      }
    }
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swasthya-backup-${todayDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  sbImportDataInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup file.');
      for (const [k, v] of Object.entries(parsed)) {
        if (k.startsWith('desi_akhada_') || k.startsWith('swasthya_')) {
          localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        }
      }
      window.location.reload();
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    } finally {
      sbImportDataInput.value = '';
    }
  });

  // Initial UI Sync
  syncProfileUI();
  syncWaterUI();
  syncSettingsUI();

  return {
    openSidebar,
    closeSidebar,
    addWater,
    setWaterDate(dateKey) {
      activeWaterDate = dateKey || todayDateKey();
      syncWaterUI();
    },
    getWaterForDate(dateKey = todayDateKey()) {
      const ml = Number(water.byDate[dateKey]) || 0;
      return { ml, targetMl: water.targetMl };
    },
    getProfile: () => ({ ...profile }),
    getProfileTargets: () => computeProfileTargets(profile)
  };
}