// Swasthya Daily Vyayam & Ahar Logs, 7-Day Week Strip, Hydration Bars, Calendar & Bifurcated Summary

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

function formatShortDate(key) {
  const d = parseDateKey(key);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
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
    // Ignore storage quota errors
  }
}

function readFallbackTargets() {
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

export function initLogs({
  getState,
  getTargets,
  getProfileTargets,
  getWaterForDate,
  onQuickWater,
  onDateChange,
  onDataChange,
  onSwitchRealm,
  openSheet,
  closeSheet
} = {}) {
  let logs = readLogs();
  const todayKey = toDateKey();
  let selectedDate = todayKey;
  let weekAnchorKey = todayKey;
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let calFilter = 'all'; // 'all' | 'logged' | 'unlogged'
  let activeMealSlot = 'Lunch';
  let modalOpen = false;
  let modalDate = todayKey;

  const els = {
    todayDateSub: document.getElementById('todayDateSub'),
    jumpTodayBtn: document.getElementById('jumpTodayBtn'),
    openDaySummaryBtn: document.getElementById('openDaySummaryBtn'),
    prevWeekBtn: document.getElementById('prevWeekBtn'),
    nextWeekBtn: document.getElementById('nextWeekBtn'),
    weekStrip: document.getElementById('weekStrip'),

    vyStreakPill: document.getElementById('vyStreakPill'),
    vyTodayKpis: document.getElementById('vyTodayKpis'),
    vyFeedDateLabel: document.getElementById('vyFeedDateLabel'),
    vyLogList: document.getElementById('vyLogList'),
    vyWaterText: document.getElementById('vyWaterText'),
    vyWaterFill: document.getElementById('vyWaterFill'),

    vyQuickLogDateLabel: document.getElementById('vyQuickLogDateLabel'),
    vyManualForm: document.getElementById('vyManualForm'),
    vyPullSelectedBtn: document.getElementById('vyPullSelectedBtn'),
    vyExNameInput: document.getElementById('vyExNameInput'),
    vyPrevSessionHint: document.getElementById('vyPrevSessionHint'),
    vySetsInput: document.getElementById('vySetsInput'),
    vyRepsInput: document.getElementById('vyRepsInput'),
    vyUnitSelect: document.getElementById('vyUnitSelect'),
    vyWeightInput: document.getElementById('vyWeightInput'),
    vyNotesInput: document.getElementById('vyNotesInput'),

    ahRemainingPill: document.getElementById('ahRemainingPill'),
    ahProgressPanel: document.getElementById('ahProgressPanel'),
    ahMacroPills: document.getElementById('ahMacroPills'),
    ahFeedDateLabel: document.getElementById('ahFeedDateLabel'),
    ahMealSlotsList: document.getElementById('ahMealSlotsList'),
    ahWaterText: document.getElementById('ahWaterText'),
    ahWaterFill: document.getElementById('ahWaterFill'),

    inspLogSlot: document.getElementById('inspLogSlot'),
    logInspFoodBtn: document.getElementById('logInspFoodBtn'),
    builderLogSlot: document.getElementById('builderLogSlot'),
    logBuilderToAharBtn: document.getElementById('logBuilderToAharBtn'),
    scanLogSlot: document.getElementById('scanLogSlot'),
    logScanToAharBtn: document.getElementById('logScanToAharBtn')
  };

  function getTargetsNow() {
    return getProfileTargets ? getProfileTargets() : readFallbackTargets();
  }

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

  function syncMealSlotSelects(slot) {
    activeMealSlot = slot;
    document.querySelectorAll('.meal-slot-select').forEach((sel) => {
      if (sel.id !== 'weightMetricSelect') sel.value = activeMealSlot;
    });
  }

  document.querySelectorAll('.meal-slot-select').forEach((sel) => {
    if (sel.id === 'weightMetricSelect') return;
    sel.addEventListener('change', () => syncMealSlotSelects(sel.value));
  });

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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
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
        <div class="sum-pane sum-pane-vyayam">
          <div class="sum-pane-head">
            <div>
              <span class="sum-pane-kicker">Vyayam • Training</span>
              <h4>Workout Summary</h4>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="sumLogWorkoutBtn">+ Log Here</button>
          </div>
          <div class="log-kpi-strip" id="sumVyKpis" style="margin-bottom:14px;"></div>
          <div id="sumVyList" class="log-entries-list"></div>
        </div>

        <div class="sum-pane sum-pane-ahar">
          <div class="sum-pane-head">
            <div>
              <span class="sum-pane-kicker">Ahar • Nourishment</span>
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
  function addWorkoutLogEntry({
    dateKey = selectedDate,
    exerciseName,
    akhadaName = '',
    sets,
    reps,
    unit = 'reps',
    weightKg = 0,
    source = 'manual',
    notes = '',
    silent = false
  }) {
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
    onDataChange?.();
    if (!silent) {
      showToast(`✓ Logged ${exerciseName} (${sets} × ${reps} ${unit})`);
    }
  }

  function logRoutineBatch(routine, dateKey = selectedDate) {
    if (!routine?.items?.length) return;
    const day = ensureDay(dateKey);
    const nowTime = formatTimeNow();
    [...routine.items].reverse().forEach((item) => {
      day.workouts.unshift({
        id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        exerciseName: item.englishName,
        akhadaName: item.akhadaName || '',
        sets: Math.max(1, Number(item.sets) || 1),
        reps: Math.max(1, Number(item.reps) || 1),
        unit: item.mode === 'hold' ? 'sec' : 'reps',
        weightKg: Math.max(0, Number(item.weightKg) || 0),
        source: 'routine',
        notes: `Routine: ${routine.name}`,
        time: nowTime
      });
    });
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
    showToast(`✓ Logged full workout "${routine.name}" (${routine.items.length} exercises)`);
  }

  function addFoodLogEntry({ dateKey = selectedDate, mealSlot, name, grams, label, nutrients }) {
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
    onDataChange?.();
    showToast(`✓ Logged ${name} (${Math.round(nutrients.kcal)} kcal) to ${mealSlot}`);
  }

  function deleteWorkout(dateKey, id) {
    const day = logs[dateKey];
    if (!day) return;
    day.workouts = day.workouts.filter((w) => w.id !== id);
    cleanupDay(dateKey);
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
  }

  function deleteFood(dateKey, id) {
    const day = logs[dateKey];
    if (!day) return;
    day.foods = day.foods.filter((f) => f.id !== id);
    cleanupDay(dateKey);
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
  }

  // ==================== SHARED RENDER HELPERS ====================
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
    const targets = getTargetsNow();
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
    if (!container) return;
    container.innerHTML = '';
    if (!workouts.length) {
      container.innerHTML = `<div class="log-empty-state">No workouts logged for ${dateKey === todayKey ? 'today' : formatReadableDate(dateKey)} yet. Start a saved workout above or tap <strong>+ Quick Log</strong>.</div>`;
      return;
    }
    workouts.forEach((w) => {
      const row = document.createElement('div');
      row.className = 'log-entry-row';
      const volText = w.weightKg > 0 ? ` • ${w.weightKg} kg` : '';
      const srcTag = w.source === 'camera'
        ? '<span class="log-tag tag-ai">AI Camera</span>'
        : w.source === 'routine'
          ? '<span class="log-tag tag-food">Routine</span>'
          : '<span class="log-tag">Manual</span>';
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

  function renderMealSlotsBoard(container, dateKey, foods) {
    if (!container) return;
    container.innerHTML = '';

    const grouped = new Map();
    MEAL_SLOTS.forEach((slot) => grouped.set(slot, []));
    foods.forEach((f) => {
      const slot = grouped.has(f.mealSlot) ? f.mealSlot : 'Lunch';
      grouped.get(slot).push(f);
    });

    for (const [slot, items] of grouped.entries()) {
      const totals = sumLoggedFoods(items);
      const card = document.createElement('div');
      card.className = 'meal-slot-card';
      card.innerHTML = `
        <div class="meal-slot-card-head">
          <div>
            <strong>${slot}</strong>
            <small>${items.length ? `${Math.round(totals.kcal)} kcal • P ${totals.protein.toFixed(1)}g` : 'Not logged yet'}</small>
          </div>
          <button type="button" class="meal-slot-add-btn" aria-label="Log food to ${slot}" title="Log food to ${slot}">+</button>
        </div>
      `;

      card.querySelector('.meal-slot-add-btn').addEventListener('click', () => {
        syncMealSlotSelects(slot);
        openSheet?.('foodExplorerSheet');
      });

      if (!items.length) {
        const empty = document.createElement('div');
        empty.className = 'meal-slot-empty';
        empty.textContent = 'Tap + to log food';
        card.appendChild(empty);
      } else {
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
                ${escapeHtml(f.label)} • P: ${(nu.protein || 0).toFixed(1)}g • C: ${(nu.carbs || 0).toFixed(1)}g • F: ${(nu.fat || 0).toFixed(1)}g
              </div>
            </div>
            <button type="button" class="log-del-btn" aria-label="Delete food">✕</button>
          `;
          row.querySelector('.log-del-btn').addEventListener('click', () => deleteFood(dateKey, f.id));
          card.appendChild(row);
        });
      }

      container.appendChild(card);
    }
  }

  function renderFoodEntriesList(container, dateKey, foods) {
    if (!container) return;
    container.innerHTML = '';
    if (!foods.length) {
      container.innerHTML = `<div class="log-empty-state">No foods logged for ${dateKey === todayKey ? 'today' : formatReadableDate(dateKey)} yet.</div>`;
      return;
    }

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

  function syncWaterBars() {
    const info = getWaterForDate ? getWaterForDate(selectedDate) : { ml: 0, targetMl: 3000 };
    const pct = Math.min(100, Math.round((info.ml / info.targetMl) * 100));
    const txt = `${info.ml} / ${info.targetMl} ml`;

    if (els.vyWaterText) els.vyWaterText.textContent = txt;
    if (els.vyWaterFill) els.vyWaterFill.style.width = `${pct}%`;
    if (els.ahWaterText) els.ahWaterText.textContent = txt;
    if (els.ahWaterFill) els.ahWaterFill.style.width = `${pct}%`;
  }

  document.querySelectorAll('[data-quick-water]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ml = Number(btn.dataset.quickWater) || 250;
      onQuickWater?.(ml, selectedDate);
      syncWaterBars();
      showToast(`💧 +${ml} ml Jal logged`);
    });
  });

  // ==================== 7-DAY WEEK STRIP ====================
  function renderWeekStrip() {
    if (!els.weekStrip) return;
    const anchor = parseDateKey(weekAnchorKey);
    const sunday = new Date(anchor);
    sunday.setDate(anchor.getDate() - anchor.getDay());
    const todayDate = parseDateKey(todayKey);

    els.weekStrip.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const key = toDateKey(d);
      const entry = getDay(key);
      const hasVy = entry.workouts.length > 0;
      const hasAh = entry.foods.length > 0;
      const isFuture = d > todayDate;

      const classes = ['week-day-pill'];
      if (key === todayKey) classes.push('is-today');
      if (key === selectedDate) classes.push('is-selected');
      if (hasVy && hasAh) classes.push('state-both');
      else if (hasVy) classes.push('state-vyayam');
      else if (hasAh) classes.push('state-ahar');
      else if (!isFuture) classes.push('state-unlogged');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = classes.join(' ');
      btn.title = `${formatReadableDate(key)} — tap to view, tap again for bifurcated summary`;
      btn.innerHTML = `
        <span class="wk-dow">${WEEKDAYS[d.getDay()]}</span>
        <span class="wk-num">${d.getDate()}</span>
        <span class="wk-dots">
          ${hasVy ? '<i class="dot-vy"></i>' : ''}
          ${hasAh ? '<i class="dot-ah"></i>' : ''}
        </span>
      `;

      btn.addEventListener('click', () => {
        if (selectedDate === key) {
          openDaySummary(key);
        } else {
          selectedDate = key;
          calYear = d.getFullYear();
          calMonth = d.getMonth();
          onDateChange?.(selectedDate);
          syncAllViews();
        }
      });

      els.weekStrip.appendChild(btn);
    }
  }

  // ==================== MONTHLY CALENDAR ====================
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
        <button type="button" class="${classes.join(' ')}" data-cal-date="${key}" title="${formatReadableDate(key)}">
          <span class="cal-num">${d}</span>
          <span class="cal-dots">
            ${hasVy ? '<i class="dot-vy"></i>' : ''}
            ${hasAh ? '<i class="dot-ah"></i>' : ''}
          </span>
        </button>
      `);
    }

    const streak = computeStreak();
    hostEl.innerHTML = `
      <div class="cal-header">
        <div>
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
      weekAnchorKey = todayKey;
      onDateChange?.(selectedDate);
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
        weekAnchorKey = selectedDate;
        onDateChange?.(selectedDate);
        syncAllViews();
        closeSheet?.('calendarSheet');
        openDaySummary(selectedDate);
      });
    });
  }

  function renderAllCalendars(slideDir = '') {
    document.querySelectorAll('[data-calendar-host]').forEach((host) => {
      renderCalendar(host, slideDir);
    });
  }

  // ==================== BIFURCATED DAY SUMMARY RENDERER ====================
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

    modalBackdrop.querySelector('#sumVyKpis').innerHTML = renderWorkoutKpisHtml(day.workouts);
    renderWorkoutEntries(modalBackdrop.querySelector('#sumVyList'), modalDate, day.workouts);

    const foodTotals = sumLoggedFoods(day.foods);
    modalBackdrop.querySelector('#sumAhProgress').innerHTML = renderProgressBarsHtml(foodTotals);
    modalBackdrop.querySelector('#sumAhMacros').innerHTML = renderMacroGridHtml(foodTotals);
    renderFoodEntriesList(modalBackdrop.querySelector('#sumAhList'), modalDate, day.foods);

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

  // ==================== MASTER SYNC ====================
  function syncAllViews() {
    const day = getDay(selectedDate);
    const isToday = selectedDate === todayKey;
    const readable = formatReadableDate(selectedDate);
    const shortLbl = formatShortDate(selectedDate);
    const streak = computeStreak();

    if (els.todayDateSub) {
      els.todayDateSub.textContent = isToday ? `Today • ${readable}` : `Viewing • ${readable}`;
    }
    if (els.jumpTodayBtn) {
      els.jumpTodayBtn.hidden = isToday;
    }

    // Vyayam Dashboard
    if (els.vyStreakPill) els.vyStreakPill.textContent = `${streak}d Streak`;
    if (els.vyTodayKpis) els.vyTodayKpis.innerHTML = renderWorkoutKpisHtml(day.workouts);
    if (els.vyFeedDateLabel) els.vyFeedDateLabel.textContent = isToday ? 'Logged Today' : `Logged • ${shortLbl}`;
    if (els.vyQuickLogDateLabel) els.vyQuickLogDateLabel.textContent = isToday ? 'Logging for Today' : `Logging for ${shortLbl}`;
    renderWorkoutEntries(els.vyLogList, selectedDate, day.workouts);

    // Ahar Dashboard
    const foodTotals = sumLoggedFoods(day.foods);
    const targets = getTargetsNow();
    const remaining = Math.round(targets.calories - foodTotals.kcal);
    if (els.ahRemainingPill) {
      els.ahRemainingPill.textContent =
        remaining >= 0 ? `${remaining} kcal left` : `${Math.abs(remaining)} kcal over`;
    }
    if (els.ahProgressPanel) els.ahProgressPanel.innerHTML = renderProgressBarsHtml(foodTotals);
    if (els.ahMacroPills) {
      els.ahMacroPills.innerHTML = `
        <span class="macro-mini-pill">Carbs <strong>${foodTotals.carbs.toFixed(1)}g</strong></span>
        <span class="macro-mini-pill">Fats <strong>${foodTotals.fat.toFixed(1)}g</strong></span>
        <span class="macro-mini-pill">Fiber <strong>${foodTotals.fiber.toFixed(1)}g</strong></span>
        <span class="macro-mini-pill">Sugar <strong>${foodTotals.sugar.toFixed(1)}g</strong></span>
      `;
    }
    if (els.ahFeedDateLabel) els.ahFeedDateLabel.textContent = isToday ? "Today's Meals" : `Meals • ${shortLbl}`;
    renderMealSlotsBoard(els.ahMealSlotsList, selectedDate, day.foods);

    syncWaterBars();
    renderWeekStrip();
    renderAllCalendars();
    if (modalOpen) renderDaySummaryModal();
  }

  // ==================== EVENT BINDINGS ====================
  els.prevWeekBtn?.addEventListener('click', () => {
    weekAnchorKey = shiftDateKey(weekAnchorKey, -7);
    renderWeekStrip();
  });

  els.nextWeekBtn?.addEventListener('click', () => {
    weekAnchorKey = shiftDateKey(weekAnchorKey, 7);
    renderWeekStrip();
  });

  els.jumpTodayBtn?.addEventListener('click', () => {
    selectedDate = todayKey;
    weekAnchorKey = todayKey;
    const now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
    onDateChange?.(selectedDate);
    syncAllViews();
  });

  els.openDaySummaryBtn?.addEventListener('click', () => openDaySummary(selectedDate));

  function findLastWorkoutLog(rawName) {
    const clean = String(rawName || '').replace(/\(.+?\)/g, '').trim().toLowerCase();
    if (clean.length < 2) return null;
    const sortedDates = Object.keys(logs).sort().reverse();
    for (const dKey of sortedDates) {
      const list = logs[dKey]?.workouts || [];
      const found = list.find((w) => String(w.exerciseName || '').trim().toLowerCase() === clean);
      if (found) return { ...found, dateKey: dKey };
    }
    return null;
  }

  function applyPreviousSessionPrefill(rawName) {
    const prev = findLastWorkoutLog(rawName);
    if (!prev) {
      if (els.vyPrevSessionHint) els.vyPrevSessionHint.textContent = '';
      return;
    }
    els.vySetsInput.value = prev.sets;
    els.vyRepsInput.value = prev.reps;
    els.vyUnitSelect.value = prev.unit || 'reps';
    els.vyWeightInput.value = prev.weightKg > 0 ? prev.weightKg : '';
    if (els.vyPrevSessionHint) {
      const wt = prev.weightKg > 0 ? ` @ ${prev.weightKg} kg` : ' (Bodyweight)';
      els.vyPrevSessionHint.textContent = `Last session (${formatShortDate(prev.dateKey)}): ${prev.sets} × ${prev.reps} ${prev.unit}${wt}`;
    }
  }

  els.vyExNameInput?.addEventListener('change', () => applyPreviousSessionPrefill(els.vyExNameInput.value));
  els.vyExNameInput?.addEventListener('input', () => applyPreviousSessionPrefill(els.vyExNameInput.value));

  // Quick Log Workout Form
  els.vyPullSelectedBtn?.addEventListener('click', () => {
    const st = getState?.();
    const tgt = getTargets?.();
    if (!st?.selected) return;
    els.vyExNameInput.value = `${st.selected.englishName} (${st.selected.akhadaName})`;
    if (tgt) {
      els.vySetsInput.value = tgt.sets;
      els.vyRepsInput.value = tgt.reps;
    }
    els.vyUnitSelect.value = st.selected.mode === 'hold' ? 'sec' : 'reps';
    applyPreviousSessionPrefill(els.vyExNameInput.value);
  });

  els.vyManualForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const rawName = els.vyExNameInput.value.trim();
    if (!rawName) return;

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
      sets: els.vySetsInput.value,
      reps: els.vyRepsInput.value,
      unit: els.vyUnitSelect.value,
      weightKg: els.vyWeightInput.value || 0,
      source: 'manual',
      notes: els.vyNotesInput.value
    });

    els.vyNotesInput.value = '';
    closeSheet?.('quickLogSheet');
  });

  // Food Logging Buttons inside Focus Sheets
  els.logInspFoodBtn?.addEventListener('click', () => {
    const st = getState?.();
    if (!st?.selectedFood) return;
    const food = st.selectedFood;
    const grams = Math.max(1, Number(st.selectedGrams) || 100);
    const baseNutrients = scaleNutrients(food.per100g, grams);
    const extraFat = Math.max(0, Number(st.tadkaFat) || 0);
    const nutrients = extraFat > 0
      ? { ...baseNutrients, fat: baseNutrients.fat + extraFat, kcal: baseNutrients.kcal + extraFat * 9 }
      : baseNutrients;
    let label = `${grams}g`;
    if (st.unitMode === 'count') {
      const portion = getPortionConfig(food);
      const u = st.selectedCount === 1 ? portion.unit : portion.plural;
      label = `${st.selectedCount} × ${st.selectedSize} ${u} (${grams}g)`;
    }
    if (extraFat > 0) {
      label += ` • ${st.tadkaLabel}`;
    }
    addFoodLogEntry({
      dateKey: selectedDate,
      mealSlot: els.inspLogSlot?.value || activeMealSlot,
      name: food.name,
      grams,
      label,
      nutrients
    });
  });

  els.logBuilderToAharBtn?.addEventListener('click', () => {
    const st = getState?.();
    if (!st?.builderItems?.length) {
      showToast('Add at least one ingredient to the builder first.');
      return;
    }
    const nameInput = document.getElementById('customFoodNameInput');
    const dishName = nameInput?.value.trim() || `Custom Dish (${st.builderItems.length} items)`;
    const totalGrams = Math.round(st.builderItems.reduce((a, b) => a + b.grams, 0));
    const nutrients = sumNutrients(st.builderItems);
    addFoodLogEntry({
      dateKey: selectedDate,
      mealSlot: els.builderLogSlot?.value || activeMealSlot,
      name: dishName,
      grams: totalGrams,
      label: `${totalGrams}g combined meal`,
      nutrients
    });
    closeSheet?.('mealBuilderSheet');
  });

  els.logScanToAharBtn?.addEventListener('click', () => {
    const st = getState?.();
    const scan = st?.lastScan;
    if (!scan?.items?.length) return;
    const totalGrams = Math.round(scan.items.reduce((a, b) => a + b.grams, 0));
    const nutrients = sumNutrients(scan.items);
    addFoodLogEntry({
      dateKey: selectedDate,
      mealSlot: els.scanLogSlot?.value || activeMealSlot,
      name: scan.dishTitle || 'AI Scanned Plate',
      grams: totalGrams,
      label: `${scan.items.length} scanned items (${totalGrams}g)`,
      nutrients
    });
    closeSheet?.('foodScannerSheet');
  });

  // Bifurcated Modal Controls
  modalBackdrop.querySelector('#sumCloseBtn').addEventListener('click', closeDaySummary);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeDaySummary();
  });

  modalBackdrop.querySelector('#sumPrevDayBtn').addEventListener('click', () => {
    modalDate = shiftDateKey(modalDate, -1);
    selectedDate = modalDate;
    weekAnchorKey = modalDate;
    const d = parseDateKey(modalDate);
    calYear = d.getFullYear();
    calMonth = d.getMonth();
    onDateChange?.(selectedDate);
    syncAllViews();
  });

  modalBackdrop.querySelector('#sumNextDayBtn').addEventListener('click', () => {
    modalDate = shiftDateKey(modalDate, 1);
    selectedDate = modalDate;
    weekAnchorKey = modalDate;
    const d = parseDateKey(modalDate);
    calYear = d.getFullYear();
    calMonth = d.getMonth();
    onDateChange?.(selectedDate);
    syncAllViews();
  });

  modalBackdrop.querySelector('#sumLogWorkoutBtn').addEventListener('click', () => {
    selectedDate = modalDate;
    weekAnchorKey = modalDate;
    onDateChange?.(selectedDate);
    closeDaySummary();
    syncAllViews();
    const needSwitch = getState?.()?.realm !== 'vyayam';
    if (needSwitch) onSwitchRealm?.('vyayam');
    setTimeout(() => {
      openSheet?.('quickLogSheet');
      setTimeout(() => els.vyExNameInput?.focus(), 180);
    }, needSwitch ? 1450 : 120);
  });

  modalBackdrop.querySelector('#sumLogFoodBtn').addEventListener('click', () => {
    selectedDate = modalDate;
    weekAnchorKey = modalDate;
    onDateChange?.(selectedDate);
    closeDaySummary();
    syncAllViews();
    const needSwitch = getState?.()?.realm !== 'ahar';
    if (needSwitch) onSwitchRealm?.('ahar');
    setTimeout(() => {
      openSheet?.('foodExplorerSheet');
    }, needSwitch ? 1450 : 120);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOpen) closeDaySummary();
  });

  // Auto-log completed Vyayam AI camera workouts (supports routine weight/context)
  const completeOverlay = document.getElementById('completeOverlay');
  if (completeOverlay) {
    let wasHidden = completeOverlay.hidden;
    const obs = new MutationObserver(() => {
      if (wasHidden && !completeOverlay.hidden) {
        const st = getState?.();
        const tgt = getTargets?.();
        if (st?.selected && tgt) {
          const activeRunner = st.activeRoutineRunner;
          const runnerItem = activeRunner
            ? activeRunner.routine.items[activeRunner.index]
            : null;

          addWorkoutLogEntry({
            dateKey: selectedDate,
            exerciseName: st.selected.englishName,
            akhadaName: st.selected.akhadaName,
            sets: tgt.sets,
            reps: tgt.reps,
            unit: st.selected.mode === 'hold' ? 'sec' : 'reps',
            weightKg: runnerItem ? Number(runnerItem.weightKg) || 0 : 0,
            source: 'camera',
            notes: activeRunner
              ? `Routine: ${activeRunner.routine.name} (AI Posture)`
              : 'Tracked live with AI Posture Coach'
          });
        }
      }
      wasHidden = completeOverlay.hidden;
    });
    obs.observe(completeOverlay, { attributes: true, attributeFilter: ['hidden'] });
  }

  syncAllViews();

  return {
    refresh: syncAllViews,
    syncWaterBars,
    getLogs: () => logs,
    getSelectedDate: () => selectedDate,
    addWorkoutLogEntry,
    addFoodLogEntry,
    logRoutineBatch,
    showToast
  };
}