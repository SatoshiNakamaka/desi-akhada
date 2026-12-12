// Swasthya Daily Vyayam & Ahar Logs — Complete Engine
// Includes Double Progression, Akhada/Sport Presets, Biomechanics Drawer,
// Protein-Density Tags, 1-Tap Repeat Yesterday, Saved Regular Thalis,
// Empirical Indian Nutrition Notes, Week Strip, Hydration Bars, Calendar & Day Summary

import {
  DAILY_VALUES,
  MICRO_META,
  AHAR_NUTRITION_NOTES,
  getProteinDensity,
  getPortionConfig,
  scaleNutrients,
  sumNutrients
} from './ahar.js';
import { matchPrimaryMuscleForExercise } from './muscle-data.js';

const LOGS_STORAGE_KEY = 'desi_akhada_daily_logs_v1';
const PROFILE_KEY = 'desi_akhada_profile_v1';
const THALIS_STORAGE_KEY = 'swasthya_saved_thalis_v1';
const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Pre/Post-Workout', 'Dinner'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const QUICK_ACTIVITY_PRESETS = [
  { label: 'Sadharan Dand', akhada: 'Akhada Push', sets: 3, reps: 15, unit: 'reps', weightKg: 0, kind: 'akhada' },
  { label: 'Sadharan Baithak', akhada: 'Akhada Squat', sets: 3, reps: 25, unit: 'reps', weightKg: 0, kind: 'akhada' },
  { label: 'Mugdar Swings', akhada: 'Club Conditioning', sets: 3, reps: 20, unit: 'reps', weightKg: 6, kind: 'akhada' },
  { label: 'Gada 360°', akhada: 'Mace Flow', sets: 3, reps: 12, unit: 'reps', weightKg: 8, kind: 'akhada' },
  { label: 'Surya Namaskar', akhada: 'Prana Flow', sets: 1, reps: 12, unit: 'reps', weightKg: 0, kind: 'akhada' },
  { label: 'Badminton', akhada: 'Court Sport', sets: 1, reps: 45, unit: 'min', weightKg: 0, kind: 'sport' },
  { label: 'Cycling', akhada: 'Cardio', sets: 1, reps: 30, unit: 'min', weightKg: 0, kind: 'sport' },
  { label: 'Skipping', akhada: 'Footwork Cardio', sets: 3, reps: 5, unit: 'min', weightKg: 0, kind: 'sport' },
  { label: 'Running', akhada: 'Endurance', sets: 1, reps: 20, unit: 'min', weightKg: 0, kind: 'sport' }
];

const AKHADA_KEYWORDS = ['dand', 'baithak', 'mugdar', 'gada', 'surya namaskar', 'sapate', 'mallakhamb', 'akhada'];
const SPORT_KEYWORDS = ['badminton', 'cycling', 'running', 'skipping', 'jump rope', 'swimming', 'football', 'cricket', 'walk', 'trek', 'cardio'];

function injectLogsUpgradeStyles() {
  const existing = document.getElementById('swasthya-logs-v4-styles');
  if (existing) return;
  document.getElementById('swasthya-logs-v3-styles')?.remove();

  const style = document.createElement('style');
  style.id = 'swasthya-logs-v4-styles';
  style.textContent = `
    .vy-preset-strip,
    .ah-thali-bar {
      margin: 0 0 14px;
      padding: 11px 13px;
      border-radius: 14px;
      background: var(--bg, #f8f5f0);
      border: 1px solid var(--border, rgba(23,20,18,0.085));
    }
    .ah-thali-bar[hidden] { display: none !important; }
    .vy-preset-head,
    .ah-thali-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 8px;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted, #6f6861);
    }
    .vy-preset-chips,
    .ah-thali-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }
    .vy-preset-chip,
    .ah-repeat-btn {
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, rgba(23,20,18,0.16));
      background: var(--surface-solid, #fff);
      color: var(--ink, #171412);
      font: inherit;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
    }
    .vy-preset-chip:hover,
    .ah-repeat-btn:hover {
      border-color: var(--mitti, #c84b18);
      color: var(--mitti, #c84b18);
    }
    .vy-preset-chip[data-kind="sport"] { border-style: dashed; }
    .ah-thali-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px 4px 11px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, rgba(23,20,18,0.16));
      background: var(--surface-solid, #fff);
      font-size: 0.75rem;
    }
    .ah-thali-log-btn {
      border: 0;
      background: transparent;
      color: var(--ink, #171412);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      padding: 2px 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ah-thali-log-btn small {
      color: var(--muted, #6f6861);
      font-weight: 600;
    }
    .ah-thali-log-btn:hover { color: var(--mitti, #c84b18); }
    .ah-thali-del-btn {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 0;
      background: var(--surface-soft, #f1ece4);
      color: var(--muted, #6f6861);
      font-size: 0.68rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ah-thali-del-btn:hover { color: var(--red, #dc2626); }

    .meal-slot-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .meal-save-thali-btn {
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, rgba(23,20,18,0.16));
      background: var(--bg, #f8f5f0);
      color: var(--muted, #6f6861);
      font: inherit;
      font-size: 0.7rem;
      font-weight: 700;
      cursor: pointer;
    }
    .meal-save-thali-btn:hover {
      border-color: var(--mitti, #c84b18);
      color: var(--mitti, #c84b18);
    }
    .thali-save-inline {
      display: flex;
      gap: 6px;
      margin: 8px 0 6px;
    }
    .thali-save-inline input {
      flex: 1;
      min-width: 0;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--border-strong, rgba(23,20,18,0.16));
      background: var(--surface-solid, #fff);
      color: var(--ink, #171412);
      font: inherit;
      font-size: 0.78rem;
    }
    .slot-repeat-btn {
      margin-top: 6px;
      padding: 6px 11px;
      border-radius: 10px;
      border: 1px dashed var(--border-strong, rgba(23,20,18,0.2));
      background: transparent;
      color: var(--mitti, #c84b18);
      font: inherit;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      width: 100%;
      text-align: left;
    }
    .slot-repeat-btn:hover {
      background: color-mix(in srgb, var(--mitti, #c84b18) 8%, transparent);
    }

    /* Protein-Density Tags */
    .pd-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.01em;
      white-space: nowrap;
    }
    .pd-high {
      background: var(--green-soft, rgba(21,128,61,0.12));
      color: var(--green-ink, #166534);
    }
    .pd-moderate {
      background: var(--haldi-soft, rgba(199,119,16,0.12));
      color: var(--haldi-ink, #854d0e);
    }
    .pd-carb, .pd-fat, .pd-neutral {
      background: var(--surface-soft, #f1ece4);
      color: var(--muted, #6f6861);
    }

    .ahar-insp-density {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin: 0 0 10px;
      padding: 8px 11px;
      border-radius: 12px;
      background: var(--bg, #f8f5f0);
      border: 1px solid var(--border, rgba(23,20,18,0.085));
      font-size: 0.76rem;
      color: var(--muted, #6f6861);
    }
    .ahar-insp-density[hidden] { display: none !important; }

    /* Progressive-Disclosure Indian Nutrition Notes */
    .ah-notes-drawer {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 16px;
      background: var(--bg, #f8f5f0);
      border: 1px solid var(--border, rgba(23,20,18,0.085));
    }
    .ah-notes-drawer summary {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 0.82rem;
      font-weight: 800;
      color: var(--ink, #171412);
      list-style: none;
    }
    .ah-notes-drawer summary::-webkit-details-marker { display: none; }
    .ah-notes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px dashed var(--border-strong, rgba(23,20,18,0.16));
    }
    .ah-note-card {
      padding: 11px 12px;
      border-radius: 12px;
      background: var(--surface-solid, #fff);
      border: 1px solid var(--border, rgba(23,20,18,0.085));
    }
    .ah-note-card span {
      display: inline-block;
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--mitti, #c84b18);
      margin-bottom: 3px;
    }
    .ah-note-card h5 {
      margin: 0 0 5px;
      font-size: 0.84rem;
      font-weight: 800;
      color: var(--ink, #171412);
    }
    .ah-note-card p {
      margin: 0;
      font-size: 0.77rem;
      line-height: 1.5;
      color: var(--muted, #6f6861);
    }

    /* Vyayam Double Progression & Biomechanics */
    .vy-dp-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 8px;
      padding: 9px 12px;
      border-radius: 12px;
      background: color-mix(in srgb, var(--mitti, #c84b18) 10%, transparent);
      border: 1px solid color-mix(in srgb, var(--mitti, #c84b18) 28%, transparent);
      font-size: 0.78rem;
      line-height: 1.4;
      color: var(--ink, #171412);
    }
    .vy-dp-banner[hidden] { display: none !important; }
    .vy-dp-text strong { color: var(--mitti, #c84b18); }
    .vy-dp-apply-btn {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--mitti, #c84b18);
      background: var(--mitti, #c84b18);
      color: #fff;
      font: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .vy-dp-apply-btn:hover { background: var(--mitti-deep, #a93b0f); }
    .vy-bio-drawer {
      margin: 10px 0 12px;
      padding: 9px 12px;
      border-radius: 12px;
      background: var(--bg, #f8f5f0);
      border: 1px solid var(--border, rgba(23,20,18,0.085));
      font-size: 0.8rem;
    }
    .vy-bio-drawer[hidden] { display: none !important; }
    .vy-bio-drawer summary {
      cursor: pointer;
      font-weight: 700;
      color: var(--ink, #171412);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      list-style: none;
    }
    .vy-bio-drawer summary::-webkit-details-marker { display: none; }
    .vy-bio-pill {
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-soft, #f1ece4);
      color: var(--mitti, #c84b18);
      font-size: 0.7rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .vy-bio-body {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed var(--border-strong, rgba(23,20,18,0.16));
      color: var(--muted, #6f6861);
      line-height: 1.5;
    }
    .vy-bio-body p {
      margin: 0 0 4px;
      color: var(--ink, #171412);
    }
    .log-tag.tag-pr {
      background: var(--green-soft, rgba(21,128,61,0.12)) !important;
      color: var(--green-ink, #166534) !important;
      border: 1px solid color-mix(in srgb, var(--green, #15803d) 30%, transparent);
    }
    .log-tag.tag-akhada {
      background: var(--haldi-soft, rgba(199,119,16,0.12)) !important;
      color: var(--haldi-ink, #854d0e) !important;
    }
    .log-tag.tag-sport {
      background: color-mix(in srgb, var(--blue, #0284c7) 12%, transparent) !important;
      color: var(--blue, #0284c7) !important;
    }
  `;
  document.head.appendChild(style);
}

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
  window.dispatchEvent(new CustomEvent('swasthya:logs-updated'));
}

function readSavedThalis() {
  try {
    const raw = localStorage.getItem(THALIS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedThalis(list) {
  try {
    localStorage.setItem(THALIS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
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
  let activeMin = 0;
  let volumeKg = 0;
  for (const w of workouts) {
    const s = Number(w.sets) || 0;
    const r = Number(w.reps) || 0;
    const kg = Number(w.weightKg) || 0;
    sets += s;
    if (w.unit === 'sec') {
      holdSec += s * r;
    } else if (w.unit === 'min') {
      activeMin += s * r;
    } else {
      reps += s * r;
      volumeKg += s * r * kg;
    }
  }
  return { count: workouts.length, sets, reps, holdSec, activeMin, volumeKg: Math.round(volumeKg) };
}

function classifyWorkoutKind(w) {
  const text = `${w.exerciseName || ''} ${w.akhadaName || ''} ${w.notes || ''}`.toLowerCase();
  if (w.unit === 'min' || SPORT_KEYWORDS.some((k) => text.includes(k))) return 'sport';
  if (AKHADA_KEYWORDS.some((k) => text.includes(k))) return 'akhada';
  return 'strength';
}

function renderProteinDensityBadge(nu, showRatio = false) {
  const pd = getProteinDensity(nu);
  const text = showRatio ? `${pd.label} • ${pd.shortLabel}` : pd.label;
  return `<span class="pd-tag pd-${pd.tier}" title="${escapeHtml(pd.shortLabel)}">${escapeHtml(text)}</span>`;
}

function computeDoubleProgressionAdvice(prev) {
  if (!prev) return null;
  const unit = prev.unit || 'reps';
  const sets = Math.max(1, Number(prev.sets) || 1);
  const reps = Math.max(1, Number(prev.reps) || 1);
  const kg = Math.max(0, Number(prev.weightKg) || 0);

  if (unit === 'min') {
    const nextMin = reps + 5;
    return {
      headline: 'Conditioning Progression',
      detail: `Beat last session (${reps} min) — aim for ${nextMin} min or higher intensity.`,
      btnLabel: `Set ${nextMin} min`,
      apply: { sets, reps: nextMin, unit: 'min', weightKg: kg }
    };
  }

  if (unit === 'sec') {
    const nextSec = reps + 5;
    return {
      headline: 'Isometric Progression',
      detail: `Add +5s per set (${nextSec}s hold) while keeping bracing clean.`,
      btnLabel: `Set ${nextSec}s`,
      apply: { sets, reps: nextSec, unit: 'sec', weightKg: kg }
    };
  }

  if (kg > 0) {
    if (reps >= 12) {
      const nextKg = Number((kg + 2.5).toFixed(1));
      const resetReps = Math.max(6, reps - 4);
      return {
        headline: 'Double Progression Ready',
        detail: `You cleared ${reps} reps @ ${kg} kg. Bump load to ${nextKg} kg × ${resetReps}–${reps} reps.`,
        btnLabel: `Apply ${nextKg} kg`,
        apply: { sets, reps: resetReps, unit: 'reps', weightKg: nextKg }
      };
    }
    const nextReps = reps + 1;
    return {
      headline: 'Double Progression',
      detail: `Hold ${kg} kg and aim for ${nextReps} reps (+1 rep at 3-1-X tempo).`,
      btnLabel: `Set ${nextReps} reps`,
      apply: { sets, reps: nextReps, unit: 'reps', weightKg: kg }
    };
  }

  const nextBwReps = reps + 2;
  return {
    headline: 'Bodyweight Progression',
    detail: `Aim for ${reps + 1}–${nextBwReps} clean reps or slow the lowering phase to 3s.`,
    btnLabel: `Set ${nextBwReps} reps`,
    apply: { sets, reps: nextBwReps, unit: 'reps', weightKg: 0 }
  };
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
  injectLogsUpgradeStyles();

  let logs = readLogs();
  let savedThalis = readSavedThalis();
  const todayKey = toDateKey();
  let selectedDate = todayKey;
  let weekAnchorKey = todayKey;
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let calFilter = 'all';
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

  // Ensure "min" option exists in #vyUnitSelect for Badminton, Cycling, Skipping & Conditioning
  if (els.vyUnitSelect && !els.vyUnitSelect.querySelector('option[value="min"]')) {
    const minOpt = document.createElement('option');
    minOpt.value = 'min';
    minOpt.textContent = 'min';
    els.vyUnitSelect.appendChild(minOpt);
  }

  // Inject Akhada/Sport Quick Presets + Double-Progression Banner + Biomechanics Drawer
  let dpBannerEl = null;
  let bioDrawerEl = null;

  if (els.vyManualForm && !els.vyManualForm.querySelector('#vyPresetStrip')) {
    const presetStrip = document.createElement('div');
    presetStrip.id = 'vyPresetStrip';
    presetStrip.className = 'vy-preset-strip';
    presetStrip.innerHTML = `
      <div class="vy-preset-head">
        <span>Akhada &amp; Sport Quick Fill</span>
        <span>1-Tap</span>
      </div>
      <div class="vy-preset-chips"></div>
    `;
    const chipsHost = presetStrip.querySelector('.vy-preset-chips');
    for (const preset of QUICK_ACTIVITY_PRESETS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'vy-preset-chip';
      chip.dataset.kind = preset.kind;
      chip.textContent = preset.label;
      chip.addEventListener('click', () => {
        if (!els.vyExNameInput) return;
        els.vyExNameInput.value = `${preset.label} (${preset.akhada})`;
        els.vySetsInput.value = preset.sets;
        els.vyRepsInput.value = preset.reps;
        els.vyUnitSelect.value = preset.unit;
        els.vyWeightInput.value = preset.weightKg > 0 ? preset.weightKg : '';
        applyPreviousSessionPrefill(els.vyExNameInput.value);
      });
      chipsHost.appendChild(chip);
    }
    els.vyManualForm.prepend(presetStrip);

    dpBannerEl = document.createElement('div');
    dpBannerEl.id = 'vyDoubleProgBanner';
    dpBannerEl.className = 'vy-dp-banner';
    dpBannerEl.hidden = true;

    bioDrawerEl = document.createElement('details');
    bioDrawerEl.id = 'vyBiomechanicsDrawer';
    bioDrawerEl.className = 'vy-bio-drawer';
    bioDrawerEl.hidden = true;

    if (els.vyPrevSessionHint && els.vyPrevSessionHint.parentElement) {
      els.vyPrevSessionHint.insertAdjacentElement('afterend', bioDrawerEl);
      els.vyPrevSessionHint.insertAdjacentElement('afterend', dpBannerEl);
    } else {
      els.vyManualForm.append(dpBannerEl, bioDrawerEl);
    }
  } else {
    dpBannerEl = document.getElementById('vyDoubleProgBanner');
    bioDrawerEl = document.getElementById('vyBiomechanicsDrawer');
  }

  // Inject Ahar Saved Thalis / Repeat Bar (before #ahMealSlotsList) & Nutrition Field Notes (after)
  let thaliBarEl = document.getElementById('ahQuickThaliBar');
  if (!thaliBarEl && els.ahMealSlotsList) {
    thaliBarEl = document.createElement('div');
    thaliBarEl.id = 'ahQuickThaliBar';
    thaliBarEl.className = 'ah-thali-bar';
    thaliBarEl.hidden = true;
    els.ahMealSlotsList.insertAdjacentElement('beforebegin', thaliBarEl);
  }

  if (els.ahMealSlotsList && !document.getElementById('ahNutritionNotesDrawer')) {
    const notesEl = document.createElement('details');
    notesEl.id = 'ahNutritionNotesDrawer';
    notesEl.className = 'ah-notes-drawer';
    notesEl.innerHTML = `
      <summary>
        <span>Indian Nutrition Field Notes (${AHAR_NUTRITION_NOTES.length} Empirical Guides)</span>
        <span class="vy-bio-pill">Tap to expand</span>
      </summary>
      <div class="ah-notes-grid">
        ${AHAR_NUTRITION_NOTES.map(
          (n) => `
          <article class="ah-note-card">
            <span>${escapeHtml(n.tag)}</span>
            <h5>${escapeHtml(n.title)}</h5>
            <p>${escapeHtml(n.body)}</p>
          </article>`
        ).join('')}
      </div>
    `;
    els.ahMealSlotsList.insertAdjacentElement('afterend', notesEl);
  }

  // Live Protein-Density Badge inside Food Inspector Sheet (tracks selectedFood + Tadka oil live)
  let inspDensityEl = document.getElementById('aharInspDensityNote');
  if (!inspDensityEl && els.logInspFoodBtn?.parentElement) {
    inspDensityEl = document.createElement('div');
    inspDensityEl.id = 'aharInspDensityNote';
    inspDensityEl.className = 'ahar-insp-density';
    inspDensityEl.hidden = true;
    els.logInspFoodBtn.parentElement.insertAdjacentElement('beforebegin', inspDensityEl);

    let lastInspSig = '';
    const updateInspectorDensity = () => {
      const st = getState?.();
      if (!st?.selectedFood) {
        if (lastInspSig !== '') {
          lastInspSig = '';
          inspDensityEl.hidden = true;
        }
        return;
      }
      const grams = Math.max(1, Number(st.selectedGrams) || 100);
      const extraFat = Math.max(0, Number(st.tadkaFat) || 0);
      const sig = `${st.selectedFood.id}|${grams}|${extraFat}`;
      if (sig === lastInspSig) return;
      lastInspSig = sig;

      const base = scaleNutrients(st.selectedFood.per100g, grams);
      const effective = extraFat > 0
        ? { ...base, fat: base.fat + extraFat, kcal: base.kcal + extraFat * 9 }
        : base;
      const pd = getProteinDensity(effective);
      inspDensityEl.hidden = false;
      inspDensityEl.innerHTML = `
        <span>Protein Density${extraFat > 0 ? ' (with Tadka)' : ''}</span>
        <span class="pd-tag pd-${pd.tier}">${escapeHtml(pd.label)} • ${escapeHtml(pd.shortLabel)}</span>
      `;
    };

    const explorerSheet = document.getElementById('foodExplorerSheet');
    if (explorerSheet) {
      const inspObs = new MutationObserver(() => queueMicrotask(updateInspectorDensity));
      inspObs.observe(explorerSheet, { childList: true, subtree: true, attributes: true });
      explorerSheet.addEventListener('click', () => setTimeout(updateInspectorDensity, 20));
      explorerSheet.addEventListener('input', () => setTimeout(updateInspectorDensity, 20));
      explorerSheet.addEventListener('change', () => setTimeout(updateInspectorDensity, 20));
    }
  }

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

  // ==================== HISTORY LOOKUP & PROGRESSION CHECK ====================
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

  function didBeatPrevious(prev, { sets, reps, unit, weightKg }) {
    if (!prev || (prev.unit || 'reps') !== unit) return false;
    const prevVol = (Number(prev.sets) || 1) * (Number(prev.reps) || 1);
    const nextVol = sets * reps;
    if (unit === 'reps' && (weightKg > 0 || prev.weightKg > 0)) {
      if (weightKg > (Number(prev.weightKg) || 0)) return true;
      if (weightKg === (Number(prev.weightKg) || 0) && nextVol > prevVol) return true;
      return false;
    }
    return nextVol > prevVol;
  }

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
    const cleanSets = Math.max(1, Number(sets) || 1);
    const cleanReps = Math.max(1, Number(reps) || 1);
    const cleanKg = Math.max(0, Number(weightKg) || 0);
    const prev = findLastWorkoutLog(exerciseName);
    const progressed = didBeatPrevious(prev, {
      sets: cleanSets,
      reps: cleanReps,
      unit,
      weightKg: cleanKg
    });

    const day = ensureDay(dateKey);
    day.workouts.unshift({
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseName,
      akhadaName,
      sets: cleanSets,
      reps: cleanReps,
      unit,
      weightKg: cleanKg,
      source,
      progressed,
      notes: (notes || '').trim(),
      time: formatTimeNow()
    });
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
    if (!silent) {
      const unitDesc = unit === 'min' && cleanSets === 1 ? `${cleanReps} min` : `${cleanSets} × ${cleanReps} ${unit}`;
      const prNote = progressed ? ' • ↑ Progress' : '';
      showToast(`✓ Logged ${exerciseName} (${unitDesc})${prNote}`);
    }
  }

  function logRoutineBatch(routine, dateKey = selectedDate) {
    if (!routine?.items?.length) return;
    const day = ensureDay(dateKey);
    const nowTime = formatTimeNow();
    [...routine.items].reverse().forEach((item) => {
      const cleanSets = Math.max(1, Number(item.sets) || 1);
      const cleanReps = Math.max(1, Number(item.reps) || 1);
      const unit = item.mode === 'hold' ? 'sec' : item.mode === 'time' ? 'min' : 'reps';
      const cleanKg = Math.max(0, Number(item.weightKg) || 0);
      const prev = findLastWorkoutLog(item.englishName);
      const progressed = didBeatPrevious(prev, { sets: cleanSets, reps: cleanReps, unit, weightKg: cleanKg });

      day.workouts.unshift({
        id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        exerciseName: item.englishName,
        akhadaName: item.akhadaName || '',
        sets: cleanSets,
        reps: cleanReps,
        unit,
        weightKg: cleanKg,
        source: 'routine',
        progressed,
        notes: `Routine: ${routine.name}`,
        time: nowTime
      });
    });
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
    showToast(`✓ Logged full workout "${routine.name}" (${routine.items.length} exercises)`);
  }

  function addFoodLogEntry({ dateKey = selectedDate, mealSlot, name, grams, label, nutrients, silent = false }) {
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
    if (!silent) {
      showToast(`✓ Logged ${name} (${Math.round(nutrients.kcal)} kcal) to ${mealSlot}`);
    }
  }

  function addFoodBatch(items, targetSlot, dateKey = selectedDate, toastTitle = 'Meal') {
    if (!items?.length) return;
    const day = ensureDay(dateKey);
    const nowTime = formatTimeNow();
    [...items].reverse().forEach((item) => {
      day.foods.unshift({
        id: `fd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mealSlot: targetSlot || item.mealSlot || 'Lunch',
        name: item.name,
        grams: Math.round(item.grams || 100),
        label: item.label || `${Math.round(item.grams || 100)}g`,
        nutrients: { ...(item.nutrients || {}) },
        time: nowTime
      });
    });
    writeLogs(logs);
    syncAllViews();
    onDataChange?.();
    const totals = sumLoggedFoods(items);
    showToast(`✓ Logged ${toastTitle} (${items.length} items • ${Math.round(totals.kcal)} kcal)`);
  }

  function saveMealSlotAsThali(name, slot, items) {
    if (!items?.length) return;
    const totals = sumLoggedFoods(items);
    const thali = {
      id: `thali-${Date.now()}`,
      name: String(name || `Regular ${slot}`).trim().slice(0, 42),
      mealSlot: slot,
      totalKcal: Math.round(totals.kcal),
      totalProtein: Number(totals.protein.toFixed(1)),
      items: items.map((f) => ({
        name: f.name,
        grams: f.grams,
        label: f.label,
        nutrients: { ...(f.nutrients || {}) }
      }))
    };
    savedThalis.unshift(thali);
    writeSavedThalis(savedThalis);
    syncAllViews();
    showToast(`✓ Saved Thali "${thali.name}" for 1-tap logging`);
  }

  function deleteSavedThali(id) {
    savedThalis = savedThalis.filter((t) => t.id !== id);
    writeSavedThalis(savedThalis);
    syncAllViews();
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
    const workParts = [];
    if (s.reps) workParts.push(`${s.reps} reps`);
    if (s.holdSec) workParts.push(`${s.holdSec}s`);
    if (s.activeMin) workParts.push(`${s.activeMin}m`);
    const workLabel = workParts.length ? workParts.join(' + ') : '0';

    const volLabel = s.volumeKg
      ? `${s.volumeKg} kg`
      : s.activeMin && !s.reps
        ? 'Conditioning'
        : 'Bodyweight';

    return `
      <div class="log-kpi"><span>Sessions</span><strong>${s.count}</strong></div>
      <div class="log-kpi"><span>Total Sets</span><strong>${s.sets}</strong></div>
      <div class="log-kpi"><span>Reps / Time</span><strong>${workLabel}</strong></div>
      <div class="log-kpi"><span>Volume</span><strong>${volLabel}</strong></div>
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
      const kind = classifyWorkoutKind(w);
      const volText = w.weightKg > 0 ? ` • ${w.weightKg} kg` : '';

      let srcTag = '<span class="log-tag">Strength</span>';
      if (w.source === 'camera') srcTag = '<span class="log-tag tag-ai">AI Camera</span>';
      else if (w.source === 'routine') srcTag = '<span class="log-tag tag-food">Routine</span>';
      else if (kind === 'akhada') srcTag = '<span class="log-tag tag-akhada">Akhada</span>';
      else if (kind === 'sport') srcTag = '<span class="log-tag tag-sport">Sport / Cardio</span>';

      const prTag = w.progressed ? '<span class="log-tag tag-pr">↑ Progress</span>' : '';

      const workText =
        w.unit === 'min' && Number(w.sets) === 1
          ? `${w.reps} min`
          : w.unit === 'min'
            ? `${w.sets} × ${w.reps} min`
            : `${w.sets} sets × ${w.reps} ${escapeHtml(w.unit)}`;

      row.innerHTML = `
        <div class="log-entry-main">
          <div class="log-entry-top">
            <strong>${escapeHtml(w.exerciseName)}</strong>
            ${srcTag}
            ${prTag}
          </div>
          <div class="log-entry-meta">
            ${w.akhadaName ? `<span class="log-akhada-chip">${escapeHtml(w.akhadaName)}</span> • ` : ''}
            <strong>${workText}</strong>${volText} • ${escapeHtml(w.time)}
          </div>
          ${w.notes ? `<div class="log-entry-note">${escapeHtml(w.notes)}</div>` : ''}
        </div>
        <button type="button" class="log-del-btn" aria-label="Delete workout">✕</button>
      `;
      row.querySelector('.log-del-btn').addEventListener('click', () => deleteWorkout(dateKey, w.id));
      container.appendChild(row);
    });
  }

  function renderQuickThaliBar(dateKey, currentFoods) {
    if (!thaliBarEl) return;
    const prevKey = shiftDateKey(dateKey, -1);
    const prevFoods = getDay(prevKey).foods || [];

    // Identify slots from yesterday that are still empty on selectedDate
    const filledSlots = new Set(currentFoods.map((f) => f.mealSlot || 'Lunch'));
    const copyableFromYesterday = prevFoods.filter((f) => !filledSlots.has(f.mealSlot || 'Lunch'));

    if (!savedThalis.length && !copyableFromYesterday.length) {
      thaliBarEl.hidden = true;
      thaliBarEl.innerHTML = '';
      return;
    }

    thaliBarEl.hidden = false;
    thaliBarEl.innerHTML = `
      <div class="ah-thali-head">
        <span>1-Tap Regular Thalis &amp; Repeat</span>
        <span>${savedThalis.length} saved</span>
      </div>
      <div class="ah-thali-chips" id="ahThaliChipsHost"></div>
    `;
    const host = thaliBarEl.querySelector('#ahThaliChipsHost');

    if (copyableFromYesterday.length) {
      const yTot = sumLoggedFoods(copyableFromYesterday);
      const repBtn = document.createElement('button');
      repBtn.type = 'button';
      repBtn.className = 'ah-repeat-btn';
      repBtn.textContent = currentFoods.length
        ? `↺ Fill Empty Slots from Yesterday (${copyableFromYesterday.length} items)`
        : `↺ Repeat Yesterday (${copyableFromYesterday.length} items • ${Math.round(yTot.kcal)} kcal)`;
      repBtn.addEventListener('click', () => {
        addFoodBatch(copyableFromYesterday, null, dateKey, "Yesterday's Meals");
      });
      host.appendChild(repBtn);
    }

    for (const thali of savedThalis) {
      const pill = document.createElement('div');
      pill.className = 'ah-thali-chip';
      pill.innerHTML = `
        <button type="button" class="ah-thali-log-btn" title="Tap to log into ${escapeHtml(thali.mealSlot)}">
          <span>${escapeHtml(thali.name)}</span>
          <small>${thali.totalKcal} kcal · ${thali.totalProtein}g P</small>
        </button>
        <button type="button" class="ah-thali-del-btn" aria-label="Remove saved Thali">✕</button>
      `;
      pill.querySelector('.ah-thali-log-btn').addEventListener('click', () => {
        addFoodBatch(thali.items, thali.mealSlot, dateKey, thali.name);
      });
      pill.querySelector('.ah-thali-del-btn').addEventListener('click', () => {
        deleteSavedThali(thali.id);
      });
      host.appendChild(pill);
    }
  }

  function renderMealSlotsBoard(container, dateKey, foods) {
    if (!container) return;
    container.innerHTML = '';

    renderQuickThaliBar(dateKey, foods);

    const grouped = new Map();
    MEAL_SLOTS.forEach((slot) => grouped.set(slot, []));
    foods.forEach((f) => {
      const slot = grouped.has(f.mealSlot) ? f.mealSlot : 'Lunch';
      grouped.get(slot).push(f);
    });

    const prevKey = shiftDateKey(dateKey, -1);
    const prevGrouped = new Map();
    MEAL_SLOTS.forEach((slot) => prevGrouped.set(slot, []));
    (getDay(prevKey).foods || []).forEach((f) => {
      const slot = prevGrouped.has(f.mealSlot) ? f.mealSlot : 'Lunch';
      prevGrouped.get(slot).push(f);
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
          <div class="meal-slot-actions">
            ${items.length ? '<button type="button" class="meal-save-thali-btn" title="Save this slot as a 1-tap Regular Thali">Save Thali</button>' : ''}
            <button type="button" class="meal-slot-add-btn" aria-label="Log food to ${slot}" title="Log food to ${slot}">+</button>
          </div>
        </div>
      `;

      card.querySelector('.meal-slot-add-btn').addEventListener('click', () => {
        syncMealSlotSelects(slot);
        openSheet?.('foodExplorerSheet');
      });

      const saveBtn = card.querySelector('.meal-save-thali-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          const existingInline = card.querySelector('.thali-save-inline');
          if (existingInline) {
            existingInline.remove();
            return;
          }
          const inlineForm = document.createElement('form');
          inlineForm.className = 'thali-save-inline';
          inlineForm.innerHTML = `
            <input type="text" maxlength="42" value="Regular ${escapeHtml(slot)}" aria-label="Thali name" />
            <button type="submit" class="vy-dp-apply-btn">Save</button>
          `;
          inlineForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = inlineForm.querySelector('input').value.trim();
            saveMealSlotAsThali(val || `Regular ${slot}`, slot, items);
          });
          card.querySelector('.meal-slot-card-head').insertAdjacentElement('afterend', inlineForm);
          inlineForm.querySelector('input').select();
        });
      }

      if (!items.length) {
        const prevItems = prevGrouped.get(slot) || [];
        if (prevItems.length) {
          const prevTot = sumLoggedFoods(prevItems);
          const repSlotBtn = document.createElement('button');
          repSlotBtn.type = 'button';
          repSlotBtn.className = 'slot-repeat-btn';
          repSlotBtn.textContent = `↺ Repeat yesterday's ${slot} (${prevItems.length} items • ${Math.round(prevTot.kcal)} kcal)`;
          repSlotBtn.addEventListener('click', () => {
            addFoodBatch(prevItems, slot, dateKey, `Yesterday's ${slot}`);
          });
          card.appendChild(repSlotBtn);
        } else {
          const empty = document.createElement('div');
          empty.className = 'meal-slot-empty';
          empty.textContent = 'Tap + to log food';
          card.appendChild(empty);
        }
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
                ${renderProteinDensityBadge(nu, false)}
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
              ${renderProteinDensityBadge(nu, false)}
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
    const dayPd = getProteinDensity(foodTotals);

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
        ${foodTotals.kcal > 0 ? `<span class="macro-mini-pill">Density <strong>${dayPd.per100Kcal.toFixed(1)}g P/100kcal</strong></span>` : ''}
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

  function updateBiomechanicsDrawer(rawName) {
    if (!bioDrawerEl) return;
    const muscle = matchPrimaryMuscleForExercise(rawName);
    if (!muscle) {
      bioDrawerEl.hidden = true;
      bioDrawerEl.open = false;
      return;
    }
    bioDrawerEl.hidden = false;
    bioDrawerEl.innerHTML = `
      <summary>
        <span>Biomechanics • ${escapeHtml(muscle.name)}</span>
        <span class="vy-bio-pill">Tempo ${escapeHtml(muscle.tempo || '3-1-X')}</span>
      </summary>
      <div class="vy-bio-body">
        <p>${escapeHtml(muscle.cue)}</p>
        <div><strong>Avoid:</strong> ${escapeHtml(muscle.commonFault)}</div>
      </div>
    `;
  }

  function applyPreviousSessionPrefill(rawName) {
    updateBiomechanicsDrawer(rawName);

    const prev = findLastWorkoutLog(rawName);
    if (!prev) {
      if (els.vyPrevSessionHint) els.vyPrevSessionHint.textContent = '';
      if (dpBannerEl) dpBannerEl.hidden = true;
      return;
    }

    els.vySetsInput.value = prev.sets;
    els.vyRepsInput.value = prev.reps;
    els.vyUnitSelect.value = prev.unit || 'reps';
    els.vyWeightInput.value = prev.weightKg > 0 ? prev.weightKg : '';

    if (els.vyPrevSessionHint) {
      const wt =
        prev.unit === 'min'
          ? ''
          : prev.weightKg > 0
            ? ` @ ${prev.weightKg} kg`
            : ' (Bodyweight)';
      const volStr =
        prev.unit === 'min' && Number(prev.sets) === 1
          ? `${prev.reps} min`
          : `${prev.sets} × ${prev.reps} ${prev.unit}`;
      els.vyPrevSessionHint.textContent = `Last session (${formatShortDate(prev.dateKey)}): ${volStr}${wt}`;
    }

    if (dpBannerEl) {
      const advice = computeDoubleProgressionAdvice(prev);
      if (!advice) {
        dpBannerEl.hidden = true;
      } else {
        dpBannerEl.hidden = false;
        dpBannerEl.innerHTML = `
          <div class="vy-dp-text">
            <strong>${escapeHtml(advice.headline)}:</strong> ${escapeHtml(advice.detail)}
          </div>
          <button type="button" class="vy-dp-apply-btn">${escapeHtml(advice.btnLabel)}</button>
        `;
        dpBannerEl.querySelector('.vy-dp-apply-btn').addEventListener('click', () => {
          els.vySetsInput.value = advice.apply.sets;
          els.vyRepsInput.value = advice.apply.reps;
          els.vyUnitSelect.value = advice.apply.unit;
          els.vyWeightInput.value = advice.apply.weightKg > 0 ? advice.apply.weightKg : '';
          showToast(`Target applied: ${advice.btnLabel}`);
        });
      }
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
    if (dpBannerEl) dpBannerEl.hidden = true;
    if (bioDrawerEl) {
      bioDrawerEl.hidden = true;
      bioDrawerEl.open = false;
    }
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

  // Auto-log completed Vyayam AI camera workouts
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