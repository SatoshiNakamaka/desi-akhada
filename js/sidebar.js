// Responsive Desi Akhada Sidebar Drawer (Profile, Progress, Settings, Guide, Glossary, FAQ)

const PROFILE_KEY = 'desi_akhada_profile_v1';
const SETTINGS_KEY = 'desi_akhada_settings_v1';
const PROGRESS_KEY = 'desi_akhada_progress_v1';
const SAVED_FOODS_KEY = 'desi_akhada_saved_foods_v1';

const DEFAULT_PROFILE = {
  name: 'Pehalwan',
  gender: 'male',
  age: 26,
  heightCm: 175,
  weightKg: 75,
  activity: 1.55,
  goal: 'maintain'
};

const DEFAULT_SETTINGS = {
  voice: true,
  defaultRest: 45,
  ecoMode: false
};

const GLOSSARY_ITEMS = [
  { term: 'Vyayam', meaning: 'Traditional Indian physical conditioning focused on functional strength, mobility, and breath control.' },
  { term: 'Ahar', meaning: 'Wholesome, balanced nutrition designed to fuel strength training and recovery.' },
  { term: 'Baithak', meaning: 'Deep bodyweight squat performed for lower-body endurance, hip mobility, and stamina.' },
  { term: 'Dand', meaning: 'Akhada push-up variations (Sadharan or Ram Murti) training chest, shoulders, triceps, and spinal mobility.' },
  { term: 'Mugdar / Gada', meaning: 'Traditional weighted wooden clubs and maces swung to build grip, core, and rotational shoulder strength.' },
  { term: 'Sattu', meaning: 'Roasted Bengal gram flour—an affordable, high-protein, fiber-rich traditional Akhada recovery drink.' }
];

const FAQ_ITEMS = [
  {
    q: 'Is my webcam video recorded or uploaded anywhere?',
    a: 'No. Vyayam posture tracking runs 100% inside your browser using MediaPipe. No video ever leaves your device. In Ahar, only the photo or 4 hover frames you explicitly capture are sent to Gemini for calorie analysis.'
  },
  {
    q: 'Why do I paste my own Gemini API key right now?',
    a: 'Because the app is hosted publicly on GitHub Pages without a backend server. Putting a key inside public code lets bots steal it within seconds. Saving it in your browser keeps it private until you add a backend server.'
  },
  {
    q: 'When should I use the 2s 3D Hover Scan instead of a single photo?',
    a: 'Use a single photo for flat, distinct items like rotis, eggs, or bananas. Use the 2-second 3D Hover Scan for deep bowls (dal, rice, curd) or piled dishes where height and depth change the calorie estimate significantly.'
  },
  {
    q: 'Why does the app ask for Side View on squats and push-ups?',
    a: 'A single camera cannot measure joint bends straight toward the lens. Standing sideways exposes the hip, knee, elbow, and torso angles cleanly so rep counting and red/green form warnings stay accurate.'
  },
  {
    q: 'Where are my Profile, Custom Foods, and Progress stored?',
    a: 'Everything is stored locally in your browser (localStorage). You can download a JSON backup anytime inside Settings.'
  }
];

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

function readTodayProgress() {
  const today = new Date().toISOString().slice(0, 10);
  const fallback = { date: today, waterMl: 0, workoutsTotal: 0, workoutsToday: 0 };
  const data = readJSON(PROGRESS_KEY, fallback);
  if (data.date !== today) {
    data.date = today;
    data.waterMl = 0;
    data.workoutsToday = 0;
  }
  return data;
}

function calcTargets(profile) {
  const w = Math.max(30, Number(profile.weightKg) || 75);
  const h = Math.max(120, Number(profile.heightCm) || 175);
  const a = Math.max(14, Number(profile.age) || 26);
  const act = Number(profile.activity) || 1.55;

  const bmr =
    profile.gender === 'female'
      ? 10 * w + 6.25 * h - 5 * a - 161
      : 10 * w + 6.25 * h - 5 * a + 5;

  const tdee = bmr * act;
  const delta = profile.goal === 'cut' ? -450 : profile.goal === 'bulk' ? 300 : 0;
  const calories = Math.max(1200, Math.round(tdee + delta));
  const proteinFactor = profile.goal === 'cut' ? 1.8 : 1.6;
  const protein = Math.round(w * proteinFactor);
  const waterGoal = Math.round(w * 38); // ~38 ml per kg body weight

  return { bmr: Math.round(bmr), tdee: Math.round(tdee), calories, protein, waterGoal };
}

export function initSidebar({ onSwitchRealm } = {}) {
  let profile = readJSON(PROFILE_KEY, DEFAULT_PROFILE);
  let settings = readJSON(SETTINGS_KEY, DEFAULT_SETTINGS);
  let progress = readTodayProgress();
  let activePanel = null;
  let confirmResetArmed = false;

  // 1. Mount Animated Hamburger Menu Button cleanly beside Brand in Topbar
  const topbarInner = document.querySelector('.topbar-inner');
  const brandEl = document.getElementById('brandHome');
  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.id = 'sidebarToggleBtn';
  menuBtn.className = 'menu-trigger';
  menuBtn.setAttribute('aria-label', 'Open Akhada Menu');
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

  // 2. Mount Sidebar Backdrop & Off-Canvas Drawer
  const backdrop = document.createElement('div');
  backdrop.className = 'sidebar-backdrop';
  backdrop.id = 'sidebarBackdrop';

  const aside = document.createElement('aside');
  aside.className = 'akhada-sidebar';
  aside.id = 'akhadaSidebar';
  aside.setAttribute('aria-label', 'Desi Akhada Menu');
  aside.setAttribute('aria-hidden', 'true');

  aside.innerHTML = `
    <div class="sidebar-top">
      <div class="sidebar-profile-mini">
        <div class="sidebar-avatar" id="sbAvatar">P</div>
        <div>
          <span class="sb-greeting">Namaste,</span>
          <strong class="sb-name" id="sbNameDisplay">Pehalwan</strong>
        </div>
      </div>
      <button type="button" class="sb-close-btn" id="sbCloseBtn" aria-label="Close Menu">✕</button>
    </div>

    <div class="sidebar-viewport" id="sbViewport">
      <!-- LEVEL 1: MAIN MENU -->
      <div class="sb-screen sb-main-screen" id="sbMainScreen">
        <div class="sb-quick-targets" id="sbQuickTargets"></div>

        <div class="sb-section-label">Akhada Menu</div>
        <nav class="sb-nav-list">
          <button type="button" class="sb-nav-item" data-panel="profile">
            <span class="sb-nav-ico">👤</span>
            <span class="sb-nav-copy">
              <strong>Pehalwan Profile</strong>
              <small>Body stats, calorie &amp; protein targets</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-panel="progress">
            <span class="sb-nav-ico">🔥</span>
            <span class="sb-nav-copy">
              <strong>Daily Log &amp; Hydration</strong>
              <small>Workouts, saved meals &amp; water tracker</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-panel="settings">
            <span class="sb-nav-ico">⚙️</span>
            <span class="sb-nav-copy">
              <strong>Settings &amp; Backup</strong>
              <small>Voice coach, rest timer, eco mode, export</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-panel="guide">
            <span class="sb-nav-ico">📷</span>
            <span class="sb-nav-copy">
              <strong>Camera &amp; Scan Guide</strong>
              <small>Framing tips for Pose AI &amp; 3D Food Hover</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-panel="glossary">
            <span class="sb-nav-ico">🪔</span>
            <span class="sb-nav-copy">
              <strong>Akhada Glossary</strong>
              <small>Traditional Vyayam &amp; Ahar terminology</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>

          <button type="button" class="sb-nav-item" data-panel="faq">
            <span class="sb-nav-ico">❓</span>
            <span class="sb-nav-copy">
              <strong>FAQ</strong>
              <small>Privacy, accuracy, API key &amp; rep logic</small>
            </span>
            <span class="sb-chevron">›</span>
          </button>
        </nav>

        <div class="sb-section-label">Quick Switch</div>
        <div class="sb-realm-shortcuts">
          <button type="button" class="btn btn-ghost btn-sm" id="sbGoVyayam">🏋️ Open Vyayam</button>
          <button type="button" class="btn btn-ghost btn-sm" id="sbGoAhar">🥣 Open Ahar</button>
        </div>

        <!-- Subtle Akhada Arch Watermark -->
        <svg class="sb-watermark" viewBox="0 0 260 110" fill="none" aria-hidden="true">
          <path d="M16 110 V58 C16 26 70 18 130 6 C190 18 244 26 244 58 V110" stroke="currentColor" stroke-width="2" />
          <path d="M40 110 V64 C40 38 82 32 130 22 C178 32 220 38 220 64 V110" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 7" />
        </svg>
      </div>

      <!-- LEVEL 2: SUB-PANEL CONTAINER -->
      <div class="sb-screen sb-sub-screen" id="sbSubScreen">
        <button type="button" class="sb-back-btn" id="sbBackBtn">
          <span>←</span>
          <span id="sbSubTitle">Back to Menu</span>
        </button>

        <!-- PANEL: PROFILE -->
        <div class="sb-panel" data-panel-view="profile" hidden>
          <div class="sb-card-highlight" id="sbProfileCalcCard"></div>
          <form class="sb-form" id="sbProfileForm">
            <label>
              <span>Name</span>
              <input type="text" id="profName" maxlength="32" />
            </label>
            <div class="sb-form-row">
              <label>
                <span>Gender</span>
                <select id="profGender">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </label>
              <label>
                <span>Age</span>
                <input type="number" id="profAge" min="14" max="90" />
              </label>
            </div>
            <div class="sb-form-row">
              <label>
                <span>Height (cm)</span>
                <input type="number" id="profHeight" min="120" max="230" />
              </label>
              <label>
                <span>Weight (kg)</span>
                <input type="number" id="profWeight" min="30" max="220" step="0.5" />
              </label>
            </div>
            <label>
              <span>Daily Activity</span>
              <select id="profActivity">
                <option value="1.2">Sedentary (Desk work)</option>
                <option value="1.375">Light (1–3 sessions/week)</option>
                <option value="1.55">Moderate (4–5 sessions/week)</option>
                <option value="1.725">Akhada Daily (6–7 intense days)</option>
              </select>
            </label>
            <label>
              <span>Goal</span>
              <select id="profGoal">
                <option value="cut">Fat Loss (−450 kcal)</option>
                <option value="maintain">Maintain / Recomp</option>
                <option value="bulk">Lean Strength Gain (+300 kcal)</option>
              </select>
            </label>
            <button type="submit" class="btn btn-primary" id="profSaveBtn">Save Profile</button>
          </form>
        </div>

        <!-- PANEL: PROGRESS & HYDRATION -->
        <div class="sb-panel" data-panel-view="progress" hidden>
          <div class="sb-stat-grid" id="sbProgressStats"></div>

          <div class="sb-water-card">
            <div class="sb-water-head">
              <strong>Today's Hydration</strong>
              <span id="sbWaterLabel">0 / 2850 ml</span>
            </div>
            <div class="sb-water-track">
              <div class="sb-water-fill" id="sbWaterFill"></div>
            </div>
            <div class="sb-water-actions">
              <button type="button" class="btn btn-primary btn-sm" id="addWater250">+250 ml</button>
              <button type="button" class="btn btn-ghost btn-sm" id="addWater500">+500 ml</button>
              <button type="button" class="btn btn-ghost btn-sm" id="resetWaterBtn">Reset</button>
            </div>
          </div>

          <div class="sb-info-box">
            <strong>Manual Workout Check-In</strong>
            <p class="muted">Finished an offline Akhada session without camera? Log it here.</p>
            <button type="button" class="btn btn-ghost btn-sm" id="logManualWorkoutBtn">+ Log 1 Completed Session</button>
          </div>
        </div>

        <!-- PANEL: SETTINGS -->
        <div class="sb-panel" data-panel-view="settings" hidden>
          <div class="sb-setting-row">
            <div>
              <strong>Voice Coach Cues</strong>
              <small class="muted">Announces rep counts &amp; posture fixes aloud</small>
            </div>
            <label class="sb-switch">
              <input type="checkbox" id="setVoiceToggle" />
              <span class="sb-slider"></span>
            </label>
          </div>

          <div class="sb-setting-row">
            <div>
              <strong>Eco / Reduced Motion</strong>
              <small class="muted">Pauses floating vectors for older devices</small>
            </div>
            <label class="sb-switch">
              <input type="checkbox" id="setEcoToggle" />
              <span class="sb-slider"></span>
            </label>
          </div>

          <div class="sb-setting-block">
            <strong>Default Rest Timer (sec)</strong>
            <div class="sb-rest-chips" id="setRestChips">
              <button type="button" class="gram-chip" data-rest="30">30s</button>
              <button type="button" class="gram-chip" data-rest="45">45s</button>
              <button type="button" class="gram-chip" data-rest="60">60s</button>
              <button type="button" class="gram-chip" data-rest="90">90s</button>
            </div>
          </div>

          <div class="sb-setting-block">
            <strong>Data &amp; Backup</strong>
            <p class="muted" style="font-size:0.84rem;margin:4px 0 10px;">Export your profile, progress, and saved custom foods as a JSON file.</p>
            <div class="sb-data-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="sbExportBtn">Export Backup (.json)</button>
              <button type="button" class="btn btn-danger btn-sm" id="sbResetAllBtn">Reset Local Data</button>
            </div>
          </div>
        </div>

        <!-- PANEL: CAMERA GUIDE -->
        <div class="sb-panel" data-panel-view="guide" hidden>
          <div class="sb-guide-card">
            <span class="angle-badge">Vyayam • Side Profile</span>
            <h4>Squats, Push-Ups, Planks, Deadlifts</h4>
            <p>Place your phone or laptop 6–8 feet away to your side so head, hip, knee, and ankle stay inside the frame. Avoid strong backlight behind you.</p>
          </div>
          <div class="sb-guide-card">
            <span class="angle-badge">Vyayam • Front Profile</span>
            <h4>Overhead Press, Lateral Raises, Jumping Jacks</h4>
            <p>Face the camera straight on with enough ceiling clearance so extended wrists never clip out of the top edge.</p>
          </div>
          <div class="sb-guide-card">
            <span class="angle-badge">Ahar • 2s 3D Hover Scan</span>
            <h4>Getting Better Portion Accuracy</h4>
            <p>Start directly above the plate and tilt smoothly to a 45° side angle over 1.8 seconds. Keep a spoon or plate edge visible for scale.</p>
          </div>
        </div>

        <!-- PANEL: GLOSSARY -->
        <div class="sb-panel" data-panel-view="glossary" hidden>
          <div class="sb-accordion-list" id="sbGlossaryList"></div>
        </div>

        <!-- PANEL: FAQ -->
        <div class="sb-panel" data-panel-view="faq" hidden>
          <div class="sb-accordion-list" id="sbFaqList"></div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(aside);

  // Element references inside sidebar
  const sbViewport = aside.querySelector('#sbViewport');
  const sbCloseBtn = aside.querySelector('#sbCloseBtn');
  const sbBackBtn = aside.querySelector('#sbBackBtn');
  const sbSubTitle = aside.querySelector('#sbSubTitle');
  const sbAvatar = aside.querySelector('#sbAvatar');
  const sbNameDisplay = aside.querySelector('#sbNameDisplay');
  const sbQuickTargets = aside.querySelector('#sbQuickTargets');
  const sbProfileCalcCard = aside.querySelector('#sbProfileCalcCard');
  const sbProfileForm = aside.querySelector('#sbProfileForm');
  const sbProgressStats = aside.querySelector('#sbProgressStats');
  const sbWaterLabel = aside.querySelector('#sbWaterLabel');
  const sbWaterFill = aside.querySelector('#sbWaterFill');
  const setVoiceToggle = aside.querySelector('#setVoiceToggle');
  const setEcoToggle = aside.querySelector('#setEcoToggle');
  const setRestChips = aside.querySelector('#setRestChips');
  const sbResetAllBtn = aside.querySelector('#sbResetAllBtn');

  // Render Accordions (Glossary & FAQ)
  function buildAccordion(container, list, titleKey, bodyKey) {
    container.innerHTML = '';
    list.forEach((item, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'sb-acc-item';
      wrap.innerHTML = `
        <button type="button" class="sb-acc-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item[titleKey]}</span>
          <i class="sb-acc-plus">+</i>
        </button>
        <div class="sb-acc-body">
          <div class="sb-acc-inner"><p>${item[bodyKey]}</p></div>
        </div>
      `;
      if (idx === 0) wrap.classList.add('open');

      wrap.querySelector('.sb-acc-trigger').addEventListener('click', () => {
        const isOpen = wrap.classList.toggle('open');
        wrap.querySelector('.sb-acc-trigger').setAttribute('aria-expanded', String(isOpen));
      });
      container.appendChild(wrap);
    });
  }

  buildAccordion(aside.querySelector('#sbGlossaryList'), GLOSSARY_ITEMS, 'term', 'meaning');
  buildAccordion(aside.querySelector('#sbFaqList'), FAQ_ITEMS, 'q', 'a');

  // Render Profile & Quick Target Pill
  function renderProfileUI() {
    const cleanName = (profile.name || 'Pehalwan').trim();
    sbNameDisplay.textContent = cleanName;
    sbAvatar.textContent = cleanName.charAt(0).toUpperCase() || 'P';

    const t = calcTargets(profile);
    sbQuickTargets.innerHTML = `
      <div class="sb-mini-pill"><span>Target</span><strong>${t.calories} kcal</strong></div>
      <div class="sb-mini-pill"><span>Protein</span><strong>${t.protein} g/day</strong></div>
      <div class="sb-mini-pill"><span>Water</span><strong>${(t.waterGoal / 1000).toFixed(1)} L</strong></div>
    `;

    sbProfileCalcCard.innerHTML = `
      <div class="sb-calc-row">
        <div><span>Daily Calories</span><strong>${t.calories} kcal</strong></div>
        <div><span>Protein Goal</span><strong>${t.protein} g</strong></div>
        <div><span>Base BMR</span><strong>${t.bmr} kcal</strong></div>
      </div>
    `;

    aside.querySelector('#profName').value = profile.name;
    aside.querySelector('#profGender').value = profile.gender;
    aside.querySelector('#profAge').value = profile.age;
    aside.querySelector('#profHeight').value = profile.heightCm;
    aside.querySelector('#profWeight').value = profile.weightKg;
    aside.querySelector('#profActivity').value = String(profile.activity);
    aside.querySelector('#profGoal').value = profile.goal;
  }

  function renderProgressUI() {
    progress = readTodayProgress();
    const t = calcTargets(profile);
    let savedFoodsCount = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_FOODS_KEY) || '[]');
      savedFoodsCount = Array.isArray(saved) ? saved.length : 0;
    } catch {
      savedFoodsCount = 0;
    }

    sbProgressStats.innerHTML = `
      <div class="sb-stat-box"><span>Today's Sessions</span><strong>${progress.workoutsToday}</strong></div>
      <div class="sb-stat-box"><span>Total Sessions</span><strong>${progress.workoutsTotal}</strong></div>
      <div class="sb-stat-box"><span>Saved Meals</span><strong>${savedFoodsCount}</strong></div>
    `;

    const pct = Math.min(100, Math.round((progress.waterMl / t.waterGoal) * 100));
    sbWaterLabel.textContent = `${progress.waterMl} / ${t.waterGoal} ml (${pct}%)`;
    sbWaterFill.style.width = `${pct}%`;
  }

  function applySettings() {
    document.body.classList.toggle('eco-mode', Boolean(settings.ecoMode));
    setVoiceToggle.checked = Boolean(settings.voice);
    setEcoToggle.checked = Boolean(settings.ecoMode);

    const appVoice = document.getElementById('voiceToggle');
    if (appVoice) appVoice.checked = Boolean(settings.voice);

    const appRest = document.getElementById('restInput');
    if (appRest && settings.defaultRest) appRest.value = settings.defaultRest;

    setRestChips.querySelectorAll('.gram-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.rest) === Number(settings.defaultRest));
    });
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    applySettings();
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
    renderProgressUI();
  }

  // Open / Close / Panel Navigation
  function openSidebar() {
    renderProfileUI();
    renderProgressUI();
    applySettings();
    aside.classList.add('open');
    backdrop.classList.add('open');
    menuBtn.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    aside.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sidebar-open');
  }

  function closeSidebar() {
    aside.classList.remove('open');
    backdrop.classList.remove('open');
    menuBtn.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    aside.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sidebar-open');
    confirmResetArmed = false;
    sbResetAllBtn.textContent = 'Reset Local Data';
  }

  function openSubPanel(panelKey, titleText) {
    activePanel = panelKey;
    sbSubTitle.textContent = titleText;
    aside.querySelectorAll('.sb-panel').forEach((el) => {
      el.hidden = el.dataset.panelView !== panelKey;
    });
    sbViewport.classList.add('in-sub');
    aside.querySelector('#sbSubScreen').scrollTop = 0;
  }

  function closeSubPanel() {
    activePanel = null;
    sbViewport.classList.remove('in-sub');
  }

  // Event Listeners
  menuBtn.addEventListener('click', () => {
    if (aside.classList.contains('open')) closeSidebar();
    else openSidebar();
  });

  sbCloseBtn.addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);
  sbBackBtn.addEventListener('click', closeSubPanel);

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !aside.classList.contains('open')) return;
    if (activePanel) closeSubPanel();
    else closeSidebar();
  });

  aside.querySelectorAll('.sb-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.querySelector('strong')?.textContent || 'Menu';
      openSubPanel(btn.dataset.panel, title);
    });
  });

  aside.querySelector('#sbGoVyayam').addEventListener('click', () => {
    closeSidebar();
    onSwitchRealm?.('vyayam');
  });

  aside.querySelector('#sbGoAhar').addEventListener('click', () => {
    closeSidebar();
    onSwitchRealm?.('ahar');
  });

  // Profile Form Live Update + Save
  sbProfileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    profile = {
      name: aside.querySelector('#profName').value.trim() || 'Pehalwan',
      gender: aside.querySelector('#profGender').value,
      age: Number(aside.querySelector('#profAge').value) || 26,
      heightCm: Number(aside.querySelector('#profHeight').value) || 175,
      weightKg: Number(aside.querySelector('#profWeight').value) || 75,
      activity: Number(aside.querySelector('#profActivity').value) || 1.55,
      goal: aside.querySelector('#profGoal').value
    };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
    renderProfileUI();
    renderProgressUI();
    const saveBtn = aside.querySelector('#profSaveBtn');
    saveBtn.textContent = 'Profile Saved ✓';
    setTimeout(() => (saveBtn.textContent = 'Save Profile'), 1400);
  });

  // Water & Manual Workout Controls
  aside.querySelector('#addWater250').addEventListener('click', () => {
    progress.waterMl += 250;
    saveProgress();
  });
  aside.querySelector('#addWater500').addEventListener('click', () => {
    progress.waterMl += 500;
    saveProgress();
  });
  aside.querySelector('#resetWaterBtn').addEventListener('click', () => {
    progress.waterMl = 0;
    saveProgress();
  });
  aside.querySelector('#logManualWorkoutBtn').addEventListener('click', () => {
    progress.workoutsToday += 1;
    progress.workoutsTotal += 1;
    saveProgress();
  });

  // Settings Controls
  setVoiceToggle.addEventListener('change', () => {
    settings.voice = setVoiceToggle.checked;
    saveSettings();
  });

  const appVoiceCheckbox = document.getElementById('voiceToggle');
  if (appVoiceCheckbox) {
    appVoiceCheckbox.addEventListener('change', () => {
      settings.voice = appVoiceCheckbox.checked;
      saveSettings();
    });
  }

  setEcoToggle.addEventListener('change', () => {
    settings.ecoMode = setEcoToggle.checked;
    saveSettings();
  });

  setRestChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.gram-chip');
    if (!chip) return;
    settings.defaultRest = Number(chip.dataset.rest);
    saveSettings();
  });

  // Export JSON Backup
  aside.querySelector('#sbExportBtn').addEventListener('click', () => {
    const dump = {
      exportedAt: new Date().toISOString(),
      profile,
      settings,
      progress,
      savedFoods: JSON.parse(localStorage.getItem(SAVED_FOODS_KEY) || '[]')
    };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'desi-akhada-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Two-Click Safe Reset
  sbResetAllBtn.addEventListener('click', () => {
    if (!confirmResetArmed) {
      confirmResetArmed = true;
      sbResetAllBtn.textContent = 'Click again to confirm';
      return;
    }
    [PROFILE_KEY, SETTINGS_KEY, PROGRESS_KEY, SAVED_FOODS_KEY].forEach((k) =>
      localStorage.removeItem(k)
    );
    window.location.reload();
  });

  // Auto-increment workout counter whenever Vyayam complete overlay appears
  const completeOverlay = document.getElementById('completeOverlay');
  if (completeOverlay) {
    let wasHidden = completeOverlay.hidden;
    const obs = new MutationObserver(() => {
      if (wasHidden && !completeOverlay.hidden) {
        progress = readTodayProgress();
        progress.workoutsToday += 1;
        progress.workoutsTotal += 1;
        saveProgress();
      }
      wasHidden = completeOverlay.hidden;
    });
    obs.observe(completeOverlay, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Initial sync
  applySettings();
  renderProfileUI();
  renderProgressUI();
}
