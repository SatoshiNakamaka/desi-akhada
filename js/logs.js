// Daily Vyayam & Ahar Logs, Synced Logged/Unlogged Calendar & Bifurcated Day Summary

import {
  DAILY_VALUES,
  MICRO_META,
  getPortionConfig,
  scaleNutrients,
  sumNutrients
} from './ahar.js';

const LOGS_STORAGE_KEY = 'desi_akhada_daily_logs_v1';
const PROFILE_KEY = 'desi_akhada_profile_v1';
const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Pre/Post-Workout', 'Dinner'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

// Local timezone YYYY-MM-DD (avoids UTC date shift)
function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function shiftDateKey(key, deltaDays) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + deltaDays);
  return toDateKey(d);
}

function formatReadableDate(key) {
  const d = parseDateKey(key);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readLogs() {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLogs(logs) {
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // Ignore quota errors
  }
}

function readProfileTargets() {
  let p = { gender: 'male', age: 26, heightCm: 175, weightKg: 75, activity: 1.55, goal: 'maintain' };
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) p = { ...p, ...JSON.parse(raw) };
  } catch {
    // fallback defaults
  }
  const w = Math.max(30, Number(p.weightKg) || 75);
  const h = Math.max(120, Number(p.heightCm) || 175);
  const a = Math.max(14, Number(p.age) || 26);
  const act = Number(p.activity) || 1.55;
  const bmr = p.gender === 'female' ? 10 * w + 6.25 * h - 5 * a - 161 : 10 * w + 6.25 * h - 5 * a + 5;
  const delta = p.goal === 'cut' ? -450 : p.goal === 'bulk' ? 300 : 0;
  const calories = Math.max(1200, Math.round(bmr * act + delta));
  const protein = Math.round(w * (p.goal === 'cut' ? 1.8 : 1.6));
  return { calories, protein };
}

function emptyDay() {
  return { workouts: [], foods: [] };
}

function sumLoggedFoods(foods) {
  const totals = {};
  for (const k of Object.keys(DAILY_VALUES)) totals[k] = 0;
  for (const item of foods) {
    const nu = item.nutrients || {};
    for (const k of Object.keys(totals)) {
      totals[k] += Number(nu[k]) || 0;
    }
  }
  return totals;
}

function sumWorkouts(workouts) {
  let sets = 0;
  let reps = 0;
  let holdSec = 0;
  let volumeKg = 0;
  for (const w of workouts) {
    const s = Number(w.sets) || 0;
    const r = Number(w.reps) || 0;
    const kg = Number(w.weightKg) || 0;
    sets += s;
    if (w.unit === 'sec') holdSec += s * r;
    else {
      reps += s * r;
      volumeKg += s * r * kg;
    }
  }
  return { count: workouts.length, sets, reps, holdSec, volumeKg: Math.round(volumeKg) };
}

export function initLogs({ getState, getTargets, exercises = [], onSwitchRealm } = {}) {
  let logs = readLogs();
  const todayKey = toDateKey();
  let selectedDate = todayKey;
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let calFilter = 'all'; // 'all' | 'logged' | 'unlogged'
  let activeMealSlot = 'Lunch';
  let modalOpen = false;
  let modalDate = todayKey;

  function getDay(dateKey) {
    return logs[dateKey] || emptyDay();
  }

  function ensureDay(dateKey) {
    if (!logs[dateKey]) logs[dateKey] = emptyDay();
    return logs[dateKey];
  }

  function cleanupDay(dateKey) {
    const d = logs[dateKey];
    if (d && !d.workouts.length && !d.foods.length) {
      delete logs[dateKey];
    }
  }

  function computeStreak() {
    let streak = 0;
    let cursor = todayKey;
    // Allow streak to continue from yesterday if nothing logged today yet
    const todayData = getDay(todayKey);
    if (!todayData.workouts.length && !todayData.foods.length) {
      cursor = shiftDateKey(todayKey, -1);
    }
    while (true) {
      const d = getDay(cursor);
      if (d.workouts.length || d.foods.length) {
        streak += 1;
        cursor = shiftDateKey(cursor, -1);
      } else {
        break;
      }
    }
    return streak;
  }

  // ==================== TOAST NOTIFICATION ====================
  const toastEl = document.createElement('div');
  toastEl.className = 'akhada-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // ==================== ADD NAV LINKS ====================
  const vyayamNav = document.getElementById('vyayamNav');
  if (vyayamNav) {
    const link = document.createElement('a');
    link.href = '#vyayamLogSection';
    link.textContent = 'Daily Log';
    vyayamNav.appendChild(link);
  }
  const aharNav = document.getElementById('aharNav');
  if (aharNav) {
    const link = document.createElement('a');
    link.href = '#aharLogSection';
    link.textContent = 'Daily Log';
    aharNav.appendChild(link);
  }

  // ==================== MOUNT VYAYAM DAILY LOG SECTION ====================
  const vyayamView = document.getElementById('vyayamView');
  const vyayamSec = document.createElement('section');
  vyayamSec.id = 'vyayamLogSection';
  vyayamSec.className = 'section container';
  vyayamSec.innerHTML = `
    <div class="section-head">
      <div>
        <span class="angle-badge">Vyayam Logbook &amp; Calendar</span>
        <h2>Daily Workout Log</h2>
        <p class="muted">Auto-logs completed camera workouts or add gym sets manually. Click any calendar day for the full bifurcated summary.</p>
      </div>
      <div class="log-date-actions">
        <span class="log-active-date-pill" data-date-pill>Today</span>
        <button type="button" class="btn btn-ghost btn-sm" data-open-summary>Full Day Summary</button>
      </div>
    </div>

    <div class="log-layout-grid">
      <!-- Left: Workout Log Form & Logged Entries -->
      <div class="studio-card log-card">
        <div class="log-kpi-strip" id="vyLogKpis"></div>

        <form class="log-entry-form" id="vyManualForm">
          <div class="log-form-head">
            <strong>Log Exercise</strong>
            <button type="button" class="btn btn-ghost btn-sm" id="vyPullSelectedBtn">Use Active Studio Exercise</button>
          </div>
          <div class="log-form-grid">
            <label class="log-span-2">
              <span>Exercise (Catalog or Custom)</span>
              <input type="text" id="vyExNameInput" list="vyExDatalist" placeholder="e.g., Bench Press or Baithak" required />
              <datalist id="vyExDatalist"></datalist>
            </label>
            <label>
              <span>Sets</span>
              <input type="number" id="vySetsInput" min="1" max="30" value="3" required />
            </label>
            <label>
              <span>Reps / Sec</span>
              <input type="number" id="vyRepsInput" min="1" max="500" value="12" required />
            </label>
            <label>
              <span>Unit</span>
              <select id="vyUnitSelect">
                <option value="reps">Reps</option>
                <option value="sec">Seconds</option>
              </select>
            </label>
            <label>
              <span>Weight (kg)</span>
              <input type="number" id="vyWeightInput" min="0" max="500" step="0.5" placeholder="0 (BW)" />
            </label>
          </div>
          <div class="log-form-footer">
            <input type="text" id="vyNotesInput" class="search-input log-notes-input" placeholder="Optional note (e.g., 3s eccentric, felt strong)" />
            <button type="submit" class="btn btn-primary">+ Log Workout</button>
          </div>
        </form>

        <div class="log-list-head">
          <h4>Logged Exercises (<span id="vyDayLabel">Today</span>)</h4>
          <button type="button" class="btn btn-ghost btn-sm" data-jump-today hidden>Back to Today</button>
        </div>
        <div id="vyLogList" class="log-entries-list"></div>
      </div>

      <!-- Right: Interactive Calendar -->
      <div class="studio-card cal-card" data-calendar-host="vyayam"></div>
    </div>
  `;
  vyayamView?.appendChild(vyayamSec);

  // Populate exercise datalist
  const datalist = vyayamSec.querySelector('#vyExDatalist');
  exercises.forEach((ex) => {
    const opt = document.createElement('option');
    opt.value = `${ex.englishName} (${ex.akhadaName})`;
    datalist.appendChild(opt);
  });

  // ==================== MOUNT AHAR DAILY LOG SECTION ====================
  const aharView = document.getElementById('aharView');
  const aharSec = document.createElement('section');
  aharSec.id = 'aharLogSection';
  aharSec.className = 'section container';
  aharSec.innerHTML = `
    <div class="section-head">
      <div>
        <span class="angle-badge">Ahar Logbook &amp; Calendar</span>
        <h2>Daily Food Log</h2>
        <p class="muted">Track daily calories, protein, macros, and meal slots. Click any calendar day to view your bifurcated Vyayam + Ahar summary.</p>
      </div>
      <div class="log-date-actions">
        <span class="log-active-date-pill" data-date-pill>Today</span>
        <button type="button" class="btn btn-ghost btn-sm" data-open-summary>Full Day Summary</button>
      </div>
    </div>

    <div class="log-layout-grid">
      <!-- Left: Daily Targets + Meal Slots -->
      <div class="studio-card log-card">
        <div class="ahar-progress-panel" id="ahProgressPanel"></div>
        <div class="macro-grid" id="ahDayMacroGrid" style="margin-bottom:16px;"></div>

        <div class="log-list-head">
          <h4>Meals Logged (<span id="ahDayLabel">Today</span>)</h4>
          <div class="log-slot-quick">
            <button type="button" class="btn btn-ghost btn-sm" data-jump-today hidden>Back to Today</button>
            <a href="#aharSearchSection" class="btn btn-primary btn-sm">+ Add Ingredient</a>
          </div>
        </div>
        <div id="ahLogList" class="log-entries-list"></div>
      </div>

      <!-- Right: Synced Interactive Calendar -->
      <div class="studio-card cal-card" data-calendar-host="ahar"></div>
    </div>
  `;
  aharView?.appendChild(aharSec);

  // ==================== INJECT QUICK "LOG TO DAILY AHAR" BUTTONS ====================
  function createSlotSelect(id) {
    const sel = document.createElement('select');
    sel.id = id;
    sel.className = 'meal-slot-select';
    sel.setAttribute('aria-label', 'Choose meal slot');
    MEAL_SLOTS.forEach((slot) => {
      const opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = slot;
      if (slot === activeMealSlot) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      activeMealSlot = sel.value;
      document.querySelectorAll('.meal-slot-select').forEach((s) => (s.value = activeMealSlot));
    });
    return sel;
  }

  // 1. Inside Ingredient Inspector (.inspector-actions)
  const inspActions = document.querySelector('.inspector-actions');
  if (inspActions) {
    inspActions.classList.add('inspector-actions-row');
    const slotSel = createSlotSelect('inspLogSlot');
    const logBtn = document.createElement('button');
    logBtn.type = 'button';
    logBtn.className = 'btn btn-haldi';
    logBtn.textContent = '+ Log to Daily Ahar';
    logBtn.addEventListener('click', () => {
      const st = getState?.();
      if (!st?.selectedFood) return;
      const food = st.selectedFood;
      const grams = Math.max(1, Number(st.selectedGrams) || 100);
      const nutrients = scaleNutrients(food.per100g, grams);
      let label = `${grams}g`;
      if (st.unitMode === 'count') {
        const portion = getPortionConfig(food);
        const u = st.selectedCount === 1 ? portion.unit : portion.plural;
        label = `${st.selectedCount} × ${st.selectedSize} ${u} (${grams}g)`;
      }
      addFoodLogEntry({
        dateKey: selectedDate,
        mealSlot: slotSel.value,
        name: food.name,
        grams,
        label,
        nutrients
      });
    });
    inspActions.appendChild(slotSel);
    inspActions.appendChild(logBtn);
  }

  // 2. Inside Custom Food Builder (.builder-save-bar)
  const builderSaveBar = document.querySelector('.builder-save-bar');
  if (builderSaveBar) {
    const logBuilderBtn = document.createElement('button');
    logBuilderBtn.type = 'button';
    logBuilderBtn.className = 'btn btn-haldi';
    logBuilderBtn.textContent = '+ Log Dish to Daily Ahar';
    logBuilderBtn.addEventListener('click', () => {
      const st = getState?.();
      if (!st?.builderItems?.length) {
        showToast('Add at least one ingredient to the builder first.');
        return;
      }
      const nameInput = document.getElementById('customFoodNameInput');
      const dishName =
        nameInput?.value.trim() || `Custom Dish (${st.builderItems.length} items)`;
      const totalGrams = Math.round(st.builderItems.reduce((a, b) => a + b.grams, 0));
      const nutrients = sumNutrients(st.builderItems);
      addFoodLogEntry({
        dateKey: selectedDate,
        mealSlot: activeMealSlot,
        name: dishName,
        grams: totalGrams,
        label: `${totalGrams}g combined meal`,
        nutrients
      });
    });
    builderSaveBar.appendChild(logBuilderBtn);
  }

  // 3. Inside AI Plate Scanner Results (.scan-result-actions)
  const scanActions = document.querySelector('.scan-result-actions');
  if (scanActions) {
    const logScanBtn = document.createElement('button');
    logScanBtn.type = 'button';
    logScanBtn.className = 'btn btn-haldi btn-sm';
    logScanBtn.textContent = '+ Log Plate to Daily Ahar';
    logScanBtn.addEventListener('click', () => {
      const st = getState?.();
      const scan = st?.lastScan;
      if (!scan?.items?.length) return;
      const totalGrams = Math.round(scan.items.reduce((a, b) => a + b.grams, 0));
      const nutrients = sumNutrients(scan.items);
      addFoodLogEntry({
        dateKey: selectedDate,
        mealSlot: activeMealSlot,
        name: scan.dishTitle || 'AI Scanned Plate',
        grams: totalGrams,
        label: `${scan.items.length} scanned items (${totalGrams}g)`,
        nutrients
      });
    });
    scanActions.appendChild(logScanBtn);
  }

  // ==================== BIFURCATED DAY SUMMARY MODAL ====================
  const modalBackdrop = document.createElement('div');
  modalBackdrop.className = 'summary-backdrop';
  modalBackdrop.id = 'daySummaryBackdrop';
  modalBackdrop.innerHTML = `
    <div class="summary-modal" role="dialog" aria-modal="true" aria-labelledby="sumDateHeading">
      <div class="summary-modal-head">
        <div class="sum-date-nav">
          <button type="button" class="step-btn" id="sumPrevDayBtn" aria-label="Previous Day">‹</button>
          <div>
            <span class="angle-badge" id="sumStatusBadge">Logged Day</span>
            <h3 id="sumDateHeading">Today</h3>
          </div>
          <button type="button" class="step-btn" id="sumNextDayBtn" aria-label="Next Day">›</button>
        </div>
        <button type="button" class="sb-close-btn" id="sumCloseBtn" aria-label="Close Day Summary">✕</button>
      </div>

      <div class="summary-bifurcated" id="sumBifurcatedBody">
        <!-- LEFT HALF: VYAYAM SUMMARY -->
        <div class="sum-pane sum-pane-vyayam">
          <div class="sum-pane-head">
            <div>
              <span class="sum-pane-kicker">Vyayam • Training</span>
              <h4>Workout Summary</h4>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="sumLogWorkoutBtn">+ Log Here</button>
          </div>
          <div class="log-kpi-strip" id="sumVyKpis"></div>
          <div id="sumVyList" class="log-entries-list"></div>
        </div>

        <!-- RIGHT HALF: AHAR SUMMARY -->
        <div class="sum-pane sum-pane-ahar">
          <div class="sum-pane-head">
            <div>
              <span class="sum-pane-kicker">Ahar • Nutrition</span>
              <h4>Food &amp; Macro Summary</h4>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="sumLogFoodBtn">+ Log Here</button>
          </div>
          <div class="ahar-progress-panel" id="sumAhProgress"></div>
          <div class="macro-grid" id="sumAhMacros" style="margin-bottom:14px;"></div>
          <div id="sumAhList" class="log-entries-list"></div>
          <details class="sum-micro-details">
            <summary>View Full Day Micronutrients (12 Vitamins &amp; Minerals)</summary>
            <div class="micro-grid" id="sumAhMicros" style="margin-top:12px;"></div>
          </details>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalBackdrop);

  // ==================== DATA MUTATIONS ====================
  function addWorkoutLogEntry({ dateKey, exerciseName, akhadaName = '', sets, reps, unit = 'reps', weightKg = 0, source = 'manual', notes = '' }) {
    const day = ensureDay(dateKey);
    day.workouts.unshift({
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseName,
      akhadaName,
      sets: Math.max(1, Number(sets) || 1),
      reps: Math.max(1, Number(reps) || 1),
      unit,
      weightKg: Math.max(0, Number(weightKg) || 0),
      source,
      notes: (notes || '').trim(),
      time: formatTimeNow()
    });
    writeLogs(logs);
    syncAllViews();
    showToast(`✓ Logged ${exerciseName} (${sets} × ${reps} ${unit})`);
  }

  function addFoodLogEntry({ dateKey, mealSlot, name, grams, label, nutrients }) {
    const day = ensureDay(dateKey);
    day.foods.unshift({
      id: `fd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mealSlot: mealSlot || 'Lunch',
      name,
      grams: Math.round(grams),
      label: label || `${Math.round(grams)}g`,
      nutrients,
      time: formatTimeNow()
    });
    writeLogs(logs);
    syncAllViews();
    showToast(`✓ Logged ${name} (${Math.round(nutrients.kcal)} kcal) to ${mealSlot}`);
  }

  function deleteWorkout(dateKey, id) {
    const day = logs[dateKey];
    if (!day) return;
    day.workouts = day.workouts.filter((w) => w.id !== id);
    cleanupDay(dateKey);
    writeLogs(logs);
    syncAllViews();
  }

  function deleteFood(dateKey, id) {
    const day = logs[dateKey];
    if (!day) return;
    day.foods = day.foods.filter((f) => f.id !== id);
    cleanupDay(dateKey);
    writeLogs(logs);
    syncAllViews();
  }

  // ==================== RENDERERS ====================
  function renderMacroGridHtml(nu) {
    const tiles = [
      { label: 'Calories', val: `${Math.round(nu.kcal)} kcal`, hl: true },
      { label: 'Protein', val: `${nu.protein.toFixed(1)} g` },
      { label: 'Carbs', val: `${nu.carbs.toFixed(1)} g` },
      { label: 'Fats', val: `${nu.fat.toFixed(1)} g` },
      { label: 'Fiber', val: `${nu.fiber.toFixed(1)} g` }
    ];
    return tiles
      .map(
        (t) => `
        <div class="macro-tile ${t.hl ? 'highlight' : ''}">
          <span>${t.label}</span>
          <strong>${t.val}</strong>
        </div>`
      )
      .join('');
  }

  function renderProgressBarsHtml(nu) {
    const targets = readProfileTargets();
    const calPct = Math.min(100, Math.round((nu.kcal / targets.calories) * 100));
    const proPct = Math.min(100, Math.round((nu.protein / targets.protein) * 100));
    return `
      <div class="prog-bar-item">
        <div class="prog-bar-head">
          <span>Calories</span>
          <strong>${Math.round(nu.kcal)} / ${targets.calories} kcal (${calPct}%)</strong>
        </div>
        <div class="prog-bar-track"><i style="width:${calPct}%"></i></div>
      </div>
      <div class="prog-bar-item">
        <div class="prog-bar-head">
          <span>Protein Goal</span>
          <strong>${nu.protein.toFixed(1)} / ${targets.protein} g (${proPct}%)</strong>
        </div>
        <div class="prog-bar-track"><i class="pro-fill" style="width:${proPct}%"></i></div>
      </div>
    `;
  }

  function renderWorkoutKpisHtml(workouts) {
    const s = sumWorkouts(workouts);
    return `
      <div class="log-kpi"><span>Exercises</span><strong>${s.count}</strong></div>
      <div class="log-kpi"><span>Total Sets</span><strong>${s.sets}</strong></div>
      <div class="log-kpi"><span>Total Reps</span><strong>${s.reps}${s.holdSec ? ` + ${s.holdSec}s` : ''}</strong></div>
      <div class="log-kpi"><span>Volume</span><strong>${s.volumeKg ? `${s.volumeKg} kg` : 'Bodyweight'}</strong></div>
    `;
  }

  function renderWorkoutEntries(container, dateKey, workouts) {
    container.innerHTML = '';
    if (!workouts.length) {
      container.innerHTML = `<div class="log-empty-state">No workouts logged for ${dateKey === todayKey ? 'today' : formatReadableDate(dateKey)} yet.</div>`;
      return;
    }
    workouts.forEach((w) => {
      const row = document.createElement('div');
      row.className = 'log-entry-row';
      const volText = w.weightKg > 0 ? ` • ${w.weightKg} kg` : '';
      const srcTag = w.source === 'camera' ? '<span class="log-tag tag-ai">AI Camera</span>' : '<span class="log-tag">Manual</span>';
      row.innerHTML = `
        <div class="log-entry-main">
          <div class="log-entry-top">
            <strong>${escapeHtml(w.exerciseName)}</strong>
            ${srcTag}
          </div>
          <div class="log-entry-meta">
            ${w.akhadaName ? `<span class="log-akhada-chip">${escapeHtml(w.akhadaName)}</span> • ` : ''}
            <strong>${w.sets} sets × ${w.reps} ${escapeHtml(w.unit)}</strong>${volText} • ${escapeHtml(w.time)}
          </div>
          ${w.notes ? `<div class="log-entry-note">${escapeHtml(w.notes)}</div>` : ''}
        </div>
        <button type="button" class="log-del-btn" aria-label="Delete workout">✕</button>
      `;
      row.querySelector('.log-del-btn').addEventListener('click', () => deleteWorkout(dateKey, w.id));
      container.appendChild(row);
    });
  }

  function renderFoodEntries(container, dateKey, foods) {
    container.innerHTML = '';
    if (!foods.length) {
      container.innerHTML = `<div class="log-empty-state">No foods logged for ${dateKey === todayKey ? 'today' : formatReadableDate(dateKey)} yet.</div>`;
      return;
    }

    // Group by meal slot
    const grouped = new Map();
    MEAL_SLOTS.forEach((slot) => grouped.set(slot, []));
    foods.forEach((f) => {
      const slot = grouped.has(f.mealSlot) ? f.mealSlot : 'Lunch';
      grouped.get(slot).push(f);
    });

    for (const [slot, items] of grouped.entries()) {
      if (!items.length) continue;
      const slotTotals = sumLoggedFoods(items);
      const groupWrap = document.createElement('div');
      groupWrap.className = 'meal-slot-group';
      groupWrap.innerHTML = `
        <div class="meal-slot-head">
          <span>${slot}</span>
          <small>${Math.round(slotTotals.kcal)} kcal • P ${slotTotals.protein.toFixed(1)}g</small>
        </div>
      `;

      items.forEach((f) => {
        const nu = f.nutrients || {};
        const row = document.createElement('div');
        row.className = 'log-entry-row';
        row.innerHTML = `
          <div class="log-entry-main">
            <div class="log-entry-top">
              <strong>${escapeHtml(f.name)}</strong>
              <span class="log-tag tag-food">${Math.round(nu.kcal || 0)} kcal</span>
            </div>
            <div class="log-entry-meta">
              ${escapeHtml(f.label)} • P: ${(nu.protein || 0).toFixed(1)}g • C: ${(nu.carbs || 0).toFixed(1)}g • F: ${(nu.fat || 0).toFixed(1)}g • ${escapeHtml(f.time)}
            </div>
          </div>
          <button type="button" class="log-del-btn" aria-label="Delete food">✕</button>
        `;
        row.querySelector('.log-del-btn').addEventListener('click', () => deleteFood(dateKey, f.id));
        groupWrap.appendChild(row);
      });

      container.appendChild(groupWrap);
    }
  }

  function renderCalendar(hostEl, slideDir = '') {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const todayDate = parseDateKey(todayKey);

    let loggedCount = 0;
    let unloggedCount = 0;
    const cellsHtml = [];

    for (let i = 0; i < firstDay; i++) {
      cellsHtml.push('<span class="cal-spacer"></span>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${calYear}-${pad2(calMonth + 1)}-${pad2(d)}`;
      const entry = getDay(key);
      const hasVy = entry.workouts.length > 0;
      const hasAh = entry.foods.length > 0;
      const isLogged = hasVy || hasAh;
      const cellDate = new Date(calYear, calMonth, d);
      const isFuture = cellDate > todayDate;

      if (isLogged) loggedCount += 1;
      else if (!isFuture) unloggedCount += 1;

      const classes = ['cal-day'];
      if (key === todayKey) classes.push('is-today');
      if (key === selectedDate) classes.push('is-selected');
      if (hasVy && hasAh) classes.push('state-both');
      else if (hasVy) classes.push('state-vyayam');
      else if (hasAh) classes.push('state-ahar');
      else classes.push(isFuture ? 'state-future' : 'state-unlogged');

      if (calFilter === 'logged' && !isLogged) classes.push('is-dimmed');
      if (calFilter === 'unlogged' && (isLogged || isFuture)) classes.push('is-dimmed');

      cellsHtml.push(`
        <button type="button" class="${classes.join(' ')}" data-cal-date="${key}" title="${formatReadableDate(key)} — ${isLogged ? 'Click for bifurcated summary' : 'Unlogged day'}">
          <span class="cal-num">${d}</span>
          <span class="cal-dots">
            ${hasVy ? '<i class="dot-vy" title="Vyayam logged"></i>' : ''}
            ${hasAh ? '<i class="dot-ah" title="Ahar logged"></i>' : ''}
          </span>
        </button>
      `);
    }

    const streak = computeStreak();
    hostEl.innerHTML = `
      <div class="cal-header">
        <div>
          <span class="angle-badge">Activity Calendar</span>
          <h3>${MONTHS[calMonth]} ${calYear}</h3>
        </div>
        <div class="cal-nav-btns">
          <button type="button" class="step-btn" data-cal-prev aria-label="Previous Month">‹</button>
          <button type="button" class="btn btn-ghost btn-sm" data-cal-today>Today</button>
          <button type="button" class="step-btn" data-cal-next aria-label="Next Month">›</button>
        </div>
      </div>

      <div class="cal-stats-bar">
        <span><strong>${loggedCount}</strong> Logged</span>
        <span><strong>${unloggedCount}</strong> Unlogged</span>
        <span><strong>${streak}d</strong> Streak</span>
      </div>

      <div class="cal-filter-row">
        <button type="button" class="gram-chip ${calFilter === 'all' ? 'active' : ''}" data-cal-filter="all">All Days</button>
        <button type="button" class="gram-chip ${calFilter === 'logged' ? 'active' : ''}" data-cal-filter="logged">Logged</button>
        <button type="button" class="gram-chip ${calFilter === 'unlogged' ? 'active' : ''}" data-cal-filter="unlogged">Unlogged</button>
      </div>

      <div class="cal-weekdays">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid ${slideDir ? `cal-slide-${slideDir}` : ''}">${cellsHtml.join('')}</div>

      <div class="cal-legend">
        <span><i class="dot-vy"></i> Vyayam</span>
        <span><i class="dot-ah"></i> Ahar</span>
        <span><i class="dot-both"></i> Both</span>
        <span><i class="dot-none"></i> Unlogged</span>
      </div>
      <p class="cal-hint">Tap any date to inspect its bifurcated Vyayam &amp; Ahar summary.</p>
    `;

    hostEl.querySelector('[data-cal-prev]').addEventListener('click', () => {
      calMonth -= 1;
      if (calMonth < 0) {
        calMonth = 11;
        calYear -= 1;
      }
      renderAllCalendars('prev');
    });

    hostEl.querySelector('[data-cal-next]').addEventListener('click', () => {
      calMonth += 1;
      if (calMonth > 11) {
        calMonth = 0;
        calYear += 1;
      }
      renderAllCalendars('next');
    });

    hostEl.querySelector('[data-cal-today]').addEventListener('click', () => {
      const now = new Date();
      calYear = now.getFullYear();
      calMonth = now.getMonth();
      selectedDate = todayKey;
      syncAllViews();
    });

    hostEl.querySelectorAll('[data-cal-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        calFilter = btn.dataset.calFilter;
        renderAllCalendars();
      });
    });

    hostEl.querySelectorAll('[data-cal-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDate = btn.dataset.calDate;
        syncAllViews();
        openDaySummary(selectedDate);
      });
    });
  }

  function renderAllCalendars(slideDir = '') {
    document.querySelectorAll('[data-calendar-host]').forEach((host) => {
      renderCalendar(host, slideDir);
    });
  }

  function renderDaySummaryModal() {
    if (!modalOpen) return;
    const day = getDay(modalDate);
    const hasVy = day.workouts.length > 0;
    const hasAh = day.foods.length > 0;

    modalBackdrop.querySelector('#sumDateHeading').textContent =
      modalDate === todayKey ? `Today • ${formatReadableDate(modalDate)}` : formatReadableDate(modalDate);

    const badge = modalBackdrop.querySelector('#sumStatusBadge');
    if (hasVy && hasAh) badge.textContent = 'Vyayam + Ahar Logged';
    else if (hasVy) badge.textContent = 'Vyayam Logged Only';
    else if (hasAh) badge.textContent = 'Ahar Logged Only';
    else badge.textContent = 'Unlogged Day';

    // Left: Vyayam
    modalBackdrop.querySelector('#sumVyKpis').innerHTML = renderWorkoutKpisHtml(day.workouts);
    renderWorkoutEntries(modalBackdrop.querySelector('#sumVyList'), modalDate, day.workouts);

    // Right: Ahar
    const foodTotals = sumLoggedFoods(day.foods);
    modalBackdrop.querySelector('#sumAhProgress').innerHTML = renderProgressBarsHtml(foodTotals);
    modalBackdrop.querySelector('#sumAhMacros').innerHTML = renderMacroGridHtml(foodTotals);
    renderFoodEntries(modalBackdrop.querySelector('#sumAhList'), modalDate, day.foods);

    // Full-day micros
    modalBackdrop.querySelector('#sumAhMicros').innerHTML = MICRO_META.map((m) => {
      const val = foodTotals[m.key] || 0;
      const dv = DAILY_VALUES[m.key] || 100;
      const pct = Math.min(100, Math.round((val / dv) * 100));
      const disp = val >= 10 ? val.toFixed(0) : val.toFixed(1);
      return `
        <div class="micro-tile">
          <div class="micro-row">
            <span>${m.label}</span>
            <span>${disp}${m.unit} (${pct}%)</span>
          </div>
          <div class="micro-bar"><i style="width:${pct}%"></i></div>
        </div>
      `;
    }).join('');
  }

  function openDaySummary(dateKey) {
    modalDate = dateKey;
    modalOpen = true;
    renderDaySummaryModal();
    modalBackdrop.classList.add('open');
    document.body.classList.add('summary-open');
  }

  function closeDaySummary() {
    modalOpen = false;
    modalBackdrop.classList.remove('open');
    document.body.classList.remove('summary-open');
  }

  function syncAllViews() {
    const day = getDay(selectedDate);
    const labelText = selectedDate === todayKey ? 'Today' : formatReadableDate(selectedDate);

    document.querySelectorAll('[data-date-pill]').forEach((el) => {
      el.textContent = selectedDate === todayKey ? `Logging: Today` : `Logging: ${labelText}`;
      el.classList.toggle('is-backdated', selectedDate !== todayKey);
    });

    document.querySelectorAll('[data-jump-today]').forEach((btn) => {
      btn.hidden = selectedDate === todayKey;
    });

    // Update Vyayam Daily Log
    vyayamSec.querySelector('#vyDayLabel').textContent = labelText;
    vyayamSec.querySelector('#vyLogKpis').innerHTML = renderWorkoutKpisHtml(day.workouts);
    renderWorkoutEntries(vyayamSec.querySelector('#vyLogList'), selectedDate, day.workouts);

    // Update Ahar Daily Log
    const foodTotals = sumLoggedFoods(day.foods);
    aharSec.querySelector('#ahDayLabel').textContent = labelText;
    aharSec.querySelector('#ahProgressPanel').innerHTML = renderProgressBarsHtml(foodTotals);
    aharSec.querySelector('#ahDayMacroGrid').innerHTML = renderMacroGridHtml(foodTotals);
    renderFoodEntries(aharSec.querySelector('#ahLogList'), selectedDate, day.foods);

    renderAllCalendars();
    if (modalOpen) renderDaySummaryModal();
  }

  // ==================== EVENT BINDINGS ====================
  vyayamSec.querySelector('#vyPullSelectedBtn').addEventListener('click', () => {
    const st = getState?.();
    const tgt = getTargets?.();
    if (!st?.selected) return;
    vyayamSec.querySelector('#vyExNameInput').value = `${st.selected.englishName} (${st.selected.akhadaName})`;
    if (tgt) {
      vyayamSec.querySelector('#vySetsInput').value = tgt.sets;
      vyayamSec.querySelector('#vyRepsInput').value = tgt.reps;
    }
    vyayamSec.querySelector('#vyUnitSelect').value = st.selected.mode === 'hold' ? 'sec' : 'reps';
  });

  vyayamSec.querySelector('#vyManualForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rawName = vyayamSec.querySelector('#vyExNameInput').value.trim();
    if (!rawName) return;

    // Extract Akhada name if chosen from catalog format "English (Akhada)"
    let exerciseName = rawName;
    let akhadaName = '';
    const match = rawName.match(/^(.+?)\s*\((.+?)\)$/);
    if (match) {
      exerciseName = match[1].trim();
      akhadaName = match[2].trim();
    }

    addWorkoutLogEntry({
      dateKey: selectedDate,
      exerciseName,
      akhadaName,
      sets: vyayamSec.querySelector('#vySetsInput').value,
      reps: vyayamSec.querySelector('#vyRepsInput').value,
      unit: vyayamSec.querySelector('#vyUnitSelect').value,
      weightKg: vyayamSec.querySelector('#vyWeightInput').value || 0,
      source: 'manual',
      notes: vyayamSec.querySelector('#vyNotesInput').value
    });

    vyayamSec.querySelector('#vyNotesInput').value = '';
  });

  document.querySelectorAll('[data-open-summary]').forEach((btn) => {
    btn.addEventListener('click', () => openDaySummary(selectedDate));
  });

  document.querySelectorAll('[data-jump-today]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDate = todayKey;
      const now = new Date();
      calYear = now.getFullYear();
      calMonth = now.getMonth();
      syncAllViews();
    });
  });

  // Modal Controls
  modalBackdrop.querySelector('#sumCloseBtn').addEventListener('click', closeDaySummary);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeDaySummary();
  });

  modalBackdrop.querySelector('#sumPrevDayBtn').addEventListener('click', () => {
    modalDate = shiftDateKey(modalDate, -1);
    selectedDate = modalDate;
    const d = parseDateKey(modalDate);
    calYear = d.getFullYear();
    calMonth = d.getMonth();
    syncAllViews();
  });

  modalBackdrop.querySelector('#sumNextDayBtn').addEventListener('click', () => {
    modalDate = shiftDateKey(modalDate, 1);
    selectedDate = modalDate;
    const d = parseDateKey(modalDate);
    calYear = d.getFullYear();
    calMonth = d.getMonth();
    syncAllViews();
  });

  modalBackdrop.querySelector('#sumLogWorkoutBtn').addEventListener('click', () => {
    selectedDate = modalDate;
    closeDaySummary();
    syncAllViews();
    if (getState?.()?.realm !== 'vyayam') onSwitchRealm?.('vyayam');
    setTimeout(() => {
      vyayamSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      vyayamSec.querySelector('#vyExNameInput')?.focus();
    }, 350);
  });

  modalBackdrop.querySelector('#sumLogFoodBtn').addEventListener('click', () => {
    selectedDate = modalDate;
    closeDaySummary();
    syncAllViews();
    if (getState?.()?.realm !== 'ahar') onSwitchRealm?.('ahar');
    setTimeout(() => {
      document.getElementById('aharSearchSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOpen) closeDaySummary();
  });

  // Auto-log completed Vyayam camera workouts cleanly via MutationObserver
  const completeOverlay = document.getElementById('completeOverlay');
  if (completeOverlay) {
    let wasHidden = completeOverlay.hidden;
    const obs = new MutationObserver(() => {
      if (wasHidden && !completeOverlay.hidden) {
        const st = getState?.();
        const tgt = getTargets?.();
        if (st?.selected && tgt) {
          addWorkoutLogEntry({
            dateKey: todayKey,
            exerciseName: st.selected.englishName,
            akhadaName: st.selected.akhadaName,
            sets: tgt.sets,
            reps: tgt.reps,
            unit: st.selected.mode === 'hold' ? 'sec' : 'reps',
            weightKg: 0,
            source: 'camera',
            notes: 'Tracked live with AI Posture Coach'
          });
        }
      }
      wasHidden = completeOverlay.hidden;
    });
    obs.observe(completeOverlay, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Initial render
  syncAllViews();
}
