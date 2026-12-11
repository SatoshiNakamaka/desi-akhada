import {
  EXERCISE_CATEGORIES,
  TRACKING_PROFILES,
  getAllExercises,
  validateAndSaveCustomExercise,
  deleteCustomExercise
} from './exercises.js';
import { PoseTracker } from './pose.js';
import {
  FOOD_DB_CATEGORIES,
  DAILY_VALUES,
  MICRO_META,
  getAllLocalFoods,
  validateAndSaveCustomDbFood,
  deleteCustomDbFood,
  getPortionConfig,
  scaleNutrients,
  sumNutrients,
  normalizeScannedItem,
  searchRemoteFoods
} from './ahar.js';
import {
  FoodScanner,
  fileToBase64,
  analyzeFoodFrames
} from './food-scanner.js';
import { initSidebar } from './sidebar.js';
import { initLogs } from './logs.js';
import { initAnalytics } from './analytics.js';
import { initAuth } from './auth.js';
import { initHomeShell } from './home-shell.js';
import { initPhysique3D } from './physique-3d.js';

const SAVED_FOODS_KEY = 'desi_akhada_saved_foods_v1';
const SAVED_ROUTINES_KEY = 'swasthya_saved_routines_v1';
const GEMINI_KEY_STORAGE = 'desi_akhada_gemini_key_v1';
const THEME_STORAGE_KEY = 'swasthya_theme_v1';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const els = {
  // Theme & Realm Switcher
  metaThemeColor: document.getElementById('metaThemeColor'),
  themeSwitch: document.getElementById('themeSwitch'),
  modeCurtain: document.getElementById('modeCurtain'),
  curtainKicker: document.getElementById('curtainKicker'),
  curtainLabel: document.getElementById('curtainLabel'),
  modeVyayamBtn: document.getElementById('modeVyayamBtn'),
  modeAharBtn: document.getElementById('modeAharBtn'),
  vyayamView: document.getElementById('vyayamView'),
  aharView: document.getElementById('aharView'),

  // Dashboard Trigger Buttons
  openExercisePickerBtn: document.getElementById('openExercisePickerBtn'),
  openWorkoutBuilderBtn: document.getElementById('openWorkoutBuilderBtn'),
  browseAllExBtn: document.getElementById('browseAllExBtn'),
  openQuickLogBtn: document.getElementById('openQuickLogBtn'),
  vySavedRoutinesRow: document.getElementById('vySavedRoutinesRow'),
  openFoodScannerBtn: document.getElementById('openFoodScannerBtn'),
  openFoodExplorerBtn: document.getElementById('openFoodExplorerBtn'),
  openMealBuilderBtn: document.getElementById('openMealBuilderBtn'),
  openSavedDishesBtn: document.getElementById('openSavedDishesBtn'),
  openCalendarBtn: document.getElementById('openCalendarBtn'),
  openAnalyticsBtn: document.getElementById('openAnalyticsBtn'),
  switchExInStudioBtn: document.getElementById('switchExInStudioBtn'),
  builderAddMoreBtn: document.getElementById('builderAddMoreBtn'),

  // Custom Workout Routine Builder & Runner
  routineNameInput: document.getElementById('routineNameInput'),
  saveRoutineBtn: document.getElementById('saveRoutineBtn'),
  clearRoutineBtn: document.getElementById('clearRoutineBtn'),
  rtExerciseSelect: document.getElementById('rtExerciseSelect'),
  rtSetsInput: document.getElementById('rtSetsInput'),
  rtRepsInput: document.getElementById('rtRepsInput'),
  rtWeightInput: document.getElementById('rtWeightInput'),
  rtRestInput: document.getElementById('rtRestInput'),
  rtAddExBtn: document.getElementById('rtAddExBtn'),
  routineDraftList: document.getElementById('routineDraftList'),
  savedRoutinesGrid: document.getElementById('savedRoutinesGrid'),
  routineRunnerBar: document.getElementById('routineRunnerBar'),
  runnerProgressPill: document.getElementById('runnerProgressPill'),
  runnerRoutineTitle: document.getElementById('runnerRoutineTitle'),
  runnerTargetHint: document.getElementById('runnerTargetHint'),
  runnerLogNextBtn: document.getElementById('runnerLogNextBtn'),
  runnerExitBtn: document.getElementById('runnerExitBtn'),
  completeNextRoutineBtn: document.getElementById('completeNextRoutineBtn'),

  // Database Manager Sheet
  dbTabEx: document.getElementById('dbTabEx'),
  dbTabFood: document.getElementById('dbTabFood'),
  dbPanelExercise: document.getElementById('dbPanelExercise'),
  dbPanelFood: document.getElementById('dbPanelFood'),
  customExForm: document.getElementById('customExForm'),
  cxEnglishName: document.getElementById('cxEnglishName'),
  cxAkhadaName: document.getElementById('cxAkhadaName'),
  cxCategory: document.getElementById('cxCategory'),
  cxAngle: document.getElementById('cxAngle'),
  cxMode: document.getElementById('cxMode'),
  cxDefaultReps: document.getElementById('cxDefaultReps'),
  cxTrackingType: document.getElementById('cxTrackingType'),
  cxCue: document.getElementById('cxCue'),
  customExMsg: document.getElementById('customExMsg'),
  customFoodDbForm: document.getElementById('customFoodDbForm'),
  cfName: document.getElementById('cfName'),
  cfLocalName: document.getElementById('cfLocalName'),
  cfCategory: document.getElementById('cfCategory'),
  cfKcal: document.getElementById('cfKcal'),
  cfProtein: document.getElementById('cfProtein'),
  cfCarbs: document.getElementById('cfCarbs'),
  cfFat: document.getElementById('cfFat'),
  cfFiber: document.getElementById('cfFiber'),
  cfSugar: document.getElementById('cfSugar'),
  cfUnitName: document.getElementById('cfUnitName'),
  cfMediumGrams: document.getElementById('cfMediumGrams'),
  cfCalcium: document.getElementById('cfCalcium'),
  cfIron: document.getElementById('cfIron'),
  cfPotassium: document.getElementById('cfPotassium'),
  cfSodium: document.getElementById('cfSodium'),
  customFoodDbMsg: document.getElementById('customFoodDbMsg'),

  // Vyayam Picker & Studio
  search: document.getElementById('searchInput'),
  filterRow: document.getElementById('filterRow'),
  grid: document.getElementById('exerciseGrid'),
  angleBadge: document.getElementById('selectedAngleBadge'),
  title: document.getElementById('selectedTitle'),
  akhada: document.getElementById('selectedAkhada'),
  cue: document.getElementById('selectedCue'),
  setsInput: document.getElementById('setsInput'),
  repsInput: document.getElementById('repsInput'),
  repsLabel: document.getElementById('repsLabel'),
  restInput: document.getElementById('restInput'),
  voiceToggle: document.getElementById('voiceToggle'),
  startBtn: document.getElementById('startCamBtn'),
  stopBtn: document.getElementById('stopCamBtn'),
  resetBtn: document.getElementById('resetBtn'),
  statSet: document.getElementById('statSet'),
  statRep: document.getElementById('statRep'),
  statRepLabel: document.getElementById('statRepLabel'),
  statAngle: document.getElementById('statAngle'),
  formBanner: document.getElementById('formBanner'),
  formText: document.getElementById('formText'),
  cameraStage: document.getElementById('cameraStage'),
  webcam: document.getElementById('webcam'),
  overlay: document.getElementById('overlay'),
  idleOverlay: document.getElementById('idleOverlay'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),
  restOverlay: document.getElementById('restOverlay'),
  restCountdown: document.getElementById('restCountdown'),
  skipRestBtn: document.getElementById('skipRestBtn'),
  completeOverlay: document.getElementById('completeOverlay'),
  completeSummary: document.getElementById('completeSummary'),
  restartBtn: document.getElementById('restartBtn'),

  // Ahar Explorer & Builder
  foodSearchInput: document.getElementById('foodSearchInput'),
  aharSearchStatus: document.getElementById('aharSearchStatus'),
  foodFilterRow: document.getElementById('foodFilterRow'),
  foodResultsList: document.getElementById('foodResultsList'),
  inspSourceBadge: document.getElementById('inspSourceBadge'),
  inspName: document.getElementById('inspName'),
  inspLocal: document.getElementById('inspLocal'),
  unitGramsBtn: document.getElementById('unitGramsBtn'),
  unitCountBtn: document.getElementById('unitCountBtn'),
  gramsPanel: document.getElementById('gramsPanel'),
  countPanel: document.getElementById('countPanel'),
  inspGramsInput: document.getElementById('inspGramsInput'),
  quickGramsRow: document.getElementById('quickGramsRow'),
  inspUnitLabel: document.getElementById('inspUnitLabel'),
  inspCountInput: document.getElementById('inspCountInput'),
  countDecBtn: document.getElementById('countDecBtn'),
  countIncBtn: document.getElementById('countIncBtn'),
  sizeChipsRow: document.getElementById('sizeChipsRow'),
  portionEquivText: document.getElementById('portionEquivText'),
  tadkaStatusText: document.getElementById('tadkaStatusText'),
  tadkaChipsRow: document.getElementById('tadkaChipsRow'),
  inspMacroGrid: document.getElementById('inspMacroGrid'),
  inspMicroGrid: document.getElementById('inspMicroGrid'),
  addToBuilderBtn: document.getElementById('addToBuilderBtn'),
  customFoodNameInput: document.getElementById('customFoodNameInput'),
  saveCustomFoodBtn: document.getElementById('saveCustomFoodBtn'),
  clearBuilderBtn: document.getElementById('clearBuilderBtn'),
  builderItemsList: document.getElementById('builderItemsList'),
  builderTotalsPanel: document.getElementById('builderTotalsPanel'),
  builderTotalWeight: document.getElementById('builderTotalWeight'),
  builderMacroGrid: document.getElementById('builderMacroGrid'),
  builderMicroGrid: document.getElementById('builderMicroGrid'),
  savedFoodsGrid: document.getElementById('savedFoodsGrid'),

  // AI Food Scanner
  toggleKeyBarBtn: document.getElementById('toggleKeyBarBtn'),
  apiKeyBar: document.getElementById('apiKeyBar'),
  geminiKeyInput: document.getElementById('geminiKeyInput'),
  saveGeminiKeyBtn: document.getElementById('saveGeminiKeyBtn'),
  startFoodCamBtn: document.getElementById('startFoodCamBtn'),
  snapFoodBtn: document.getElementById('snapFoodBtn'),
  hoverScanBtn: document.getElementById('hoverScanBtn'),
  stopFoodCamBtn: document.getElementById('stopFoodCamBtn'),
  uploadFoodInput: document.getElementById('uploadFoodInput'),
  foodWebcam: document.getElementById('foodWebcam'),
  foodPreviewImg: document.getElementById('foodPreviewImg'),
  foodIdleOverlay: document.getElementById('foodIdleOverlay'),
  hoverHudOverlay: document.getElementById('hoverHudOverlay'),
  hoverRingFill: document.getElementById('hoverRingFill'),
  hoverRingPct: document.getElementById('hoverRingPct'),
  hoverHudTitle: document.getElementById('hoverHudTitle'),
  hoverHudSub: document.getElementById('hoverHudSub'),
  foodAnalyzeOverlay: document.getElementById('foodAnalyzeOverlay'),
  foodAnalyzeText: document.getElementById('foodAnalyzeText'),
  hoverUpgradeBanner: document.getElementById('hoverUpgradeBanner'),
  hoverUpgradeReason: document.getElementById('hoverUpgradeReason'),
  triggerUpgradeHoverBtn: document.getElementById('triggerUpgradeHoverBtn'),
  scanErrorMsg: document.getElementById('scanErrorMsg'),
  scanResultsBox: document.getElementById('scanResultsBox'),
  scanConfidenceBadge: document.getElementById('scanConfidenceBadge'),
  scanDishTitle: document.getElementById('scanDishTitle'),
  sendScanToBuilderBtn: document.getElementById('sendScanToBuilderBtn'),
  saveScanAsFoodBtn: document.getElementById('saveScanAsFoodBtn'),
  scanTotalMacros: document.getElementById('scanTotalMacros'),
  scanItemsList: document.getElementById('scanItemsList'),
  scanTotalMicros: document.getElementById('scanTotalMicros')
};

const state = {
  realm: 'vyayam',
  category: 'All',
  search: '',
  selected: getAllExercises()[0],
  currentSet: 1,
  currentRep: 0,
  restTimerId: null,
  restRemaining: 0,
  inRest: false,
  completed: false,
  lastSpokenAt: 0,

  // Custom Workout Routines State
  routineDraft: [],
  savedRoutines: loadSavedRoutines(),
  activeRoutineRunner: null,

  // Ahar State
  foodCategory: 'All',
  foodSearch: '',
  remoteFoods: [],
  selectedFood: getAllLocalFoods()[0],
  unitMode: 'grams',
  selectedGrams: 100,
  selectedCount: 1,
  selectedSize: 'Medium',
  tadkaFat: 0,
  tadkaLabel: 'Low Oil',
  builderItems: [],
  savedFoods: loadSavedFoods(),
  lastScan: null
};

// ==================== STORAGE HELPERS ====================
function buildStarterRoutines() {
  const all = getAllExercises();
  const find = (id) => all.find((e) => e.id === id);
  const mk = (id, sets, reps, weightKg, rest) => {
    const e = find(id);
    if (!e) return null;
    return {
      exerciseId: e.id,
      englishName: e.englishName,
      akhadaName: e.akhadaName,
      mode: e.mode,
      sets,
      reps,
      weightKg,
      rest
    };
  };

  return [
    {
      id: 'starter-akhada-flow',
      name: 'Morning Akhada Flow',
      items: [
        mk('baithak', 3, 20, 0, 45),
        mk('sadharan-dand', 3, 15, 0, 45),
        mk('plank', 2, 45, 0, 30)
      ].filter(Boolean)
    },
    {
      id: 'starter-upper-strength',
      name: 'Upper Body Strength',
      items: [
        mk('flat-db-press', 2, 10, 20, 90),
        mk('one-arm-db-row', 2, 10, 20, 90),
        mk('db-shoulder-press', 2, 10, 15, 75),
        mk('bicep-curl', 2, 12, 10, 60)
      ].filter(Boolean)
    }
  ];
}

function loadSavedRoutines() {
  try {
    const raw = localStorage.getItem(SAVED_ROUTINES_KEY);
    if (raw === null) {
      const starters = buildStarterRoutines();
      localStorage.setItem(SAVED_ROUTINES_KEY, JSON.stringify(starters));
      return starters;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return buildStarterRoutines();
  }
}

function persistSavedRoutines() {
  try {
    localStorage.setItem(SAVED_ROUTINES_KEY, JSON.stringify(state.savedRoutines));
  } catch {
    // ignore
  }
}

function loadSavedFoods() {
  try {
    const raw = localStorage.getItem(SAVED_FOODS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistSavedFoods() {
  try {
    localStorage.setItem(SAVED_FOODS_KEY, JSON.stringify(state.savedFoods));
  } catch {
    // ignore
  }
}

function loadGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

function showFormFeedback(el, text, isError = false) {
  if (!el) return;
  el.textContent = text;
  el.hidden = !text;
  el.classList.toggle('is-error', isError);
  el.classList.toggle('is-success', !isError && Boolean(text));
}

function syncExerciseDatalist() {
  const datalist = document.getElementById('vyExDatalist');
  if (!datalist) return;
  datalist.innerHTML = '';
  for (const ex of getAllExercises()) {
    const opt = document.createElement('option');
    opt.value = `${ex.englishName} (${ex.akhadaName})`;
    datalist.appendChild(opt);
  }
}

// ==================== LIGHT / SYSTEM / DARK THEME CONTROLLER ====================
function initThemeController() {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let currentPref = 'system';
  try {
    currentPref = localStorage.getItem(THEME_STORAGE_KEY) || 'system';
  } catch {
    currentPref = 'system';
  }

  function applyTheme(pref, animate = false) {
    currentPref = pref;
    const resolved = pref === 'dark' || (pref === 'system' && mq.matches) ? 'dark' : 'light';

    if (animate) {
      document.documentElement.classList.add('theme-transitioning');
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 360);
    }

    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePref = pref;
    if (els.metaThemeColor) {
      els.metaThemeColor.setAttribute('content', resolved === 'dark' ? '#110905' : '#fff8f0');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, pref);
    } catch {
      // ignore
    }

    els.themeSwitch?.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === pref);
    });
  }

  els.themeSwitch?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-choice]');
    if (!btn) return;
    applyTheme(btn.dataset.themeChoice, true);
  });

  mq.addEventListener?.('change', () => {
    if (currentPref === 'system') applyTheme('system', true);
  });

  applyTheme(currentPref, false);
}

// ==================== FOCUS SHEET MANAGER ====================
let activeSheetId = null;
let logsApi = null;
let analyticsApi = null;

function openSheet(sheetId) {
  if (activeSheetId && activeSheetId !== sheetId) {
    closeSheet(activeSheetId, true);
  }
  const sheet = document.getElementById(sheetId);
  if (!sheet) return;
  activeSheetId = sheetId;
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');

  if (sheetId === 'analyticsSheet') {
    analyticsApi?.refresh();
  }
}

function closeSheet(sheetId = activeSheetId, keepBodyLock = false) {
  if (!sheetId) return;
  const sheet = document.getElementById(sheetId);
  if (!sheet) return;

  if (sheetId === 'poseStudioSheet' && tracker.running) {
    stopCameraSession();
  }
  if (sheetId === 'foodScannerSheet' && foodScanner.running) {
    closeFoodCamera();
  }

  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
  if (activeSheetId === sheetId) activeSheetId = null;
  if (!keepBodyLock && !activeSheetId) {
    document.body.classList.remove('sheet-open');
  }
}

function closeAllSheets() {
  document.querySelectorAll('.sheet-backdrop.open').forEach((el) => {
    closeSheet(el.id);
  });
}

document.querySelectorAll('.sheet-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeSheet(backdrop.id);
  });
  backdrop.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => closeSheet(backdrop.id));
  });
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeSheetId) {
    const summaryOpen = document.body.classList.contains('summary-open');
    if (!summaryOpen) closeSheet(activeSheetId);
  }
});

// Dashboard Sheet Launchers
els.openExercisePickerBtn?.addEventListener('click', () => openSheet('exercisePickerSheet'));
els.openWorkoutBuilderBtn?.addEventListener('click', () => openSheet('workoutBuilderSheet'));
els.browseAllExBtn?.addEventListener('click', () => openSheet('exercisePickerSheet'));
els.openQuickLogBtn?.addEventListener('click', () => {
  openSheet('quickLogSheet');
  setTimeout(() => document.getElementById('vyExNameInput')?.focus(), 180);
});
els.openFoodScannerBtn?.addEventListener('click', () => openSheet('foodScannerSheet'));
els.openFoodExplorerBtn?.addEventListener('click', () => openSheet('foodExplorerSheet'));
els.openMealBuilderBtn?.addEventListener('click', () => openSheet('mealBuilderSheet'));
els.openSavedDishesBtn?.addEventListener('click', () => {
  openSheet('mealBuilderSheet');
  setTimeout(() => {
    document.getElementById('savedFoodsAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 180);
});
els.openCalendarBtn?.addEventListener('click', () => openSheet('calendarSheet'));
els.openAnalyticsBtn?.addEventListener('click', () => openSheet('analyticsSheet'));
els.switchExInStudioBtn?.addEventListener('click', () => openSheet('exercisePickerSheet'));
els.builderAddMoreBtn?.addEventListener('click', () => openSheet('foodExplorerSheet'));

// ==================== MUGDAR <-> THALI KINETIC MORPH SWITCH ====================
let isMorphing = false;

function switchRealm(target, clickEvent = null) {
  if (state.realm === target || isMorphing) return;
  isMorphing = true;
  closeAllSheets();

  const outgoingView = state.realm === 'vyayam' ? els.vyayamView : els.aharView;
  const incomingView = target === 'vyayam' ? els.vyayamView : els.aharView;
  const isVyayam = target === 'vyayam';
  state.realm = target;

  if (!isVyayam && tracker.running) stopCameraSession();
  if (isVyayam && foodScanner.running) closeFoodCamera();

  const triggerBtn = clickEvent?.currentTarget || (isVyayam ? els.modeVyayamBtn : els.modeAharBtn);
  const rect = triggerBtn.getBoundingClientRect();
  els.modeCurtain.style.setProperty('--tx', `${Math.round(rect.left + rect.width / 2)}px`);
  els.modeCurtain.style.setProperty('--ty', `${Math.round(rect.top + rect.height / 2)}px`);

  if (els.curtainKicker) {
    els.curtainKicker.textContent = isVyayam ? 'Swasthya • Strength' : 'Swasthya • Nourishment';
  }
  els.curtainLabel.textContent = isVyayam ? 'Vyayam • Training' : 'Ahar • Nutrition';

  els.modeCurtain.classList.remove('expanding', 'revealing', 'to-ahar', 'to-vyayam');
  void els.modeCurtain.offsetWidth;

  document.body.classList.add('is-morphing');
  document.body.dataset.mode = target;
  outgoingView.classList.add('view-morph-out');

  els.modeVyayamBtn.classList.toggle('active', isVyayam);
  els.modeAharBtn.classList.toggle('active', !isVyayam);
  els.modeVyayamBtn.setAttribute('aria-selected', String(isVyayam));
  els.modeAharBtn.setAttribute('aria-selected', String(!isVyayam));

  els.modeCurtain.classList.add('expanding', isVyayam ? 'to-vyayam' : 'to-ahar');

  setTimeout(() => {
    outgoingView.hidden = true;
    outgoingView.classList.remove('view-morph-out');

    incomingView.hidden = false;
    incomingView.classList.remove('view-enter');
    void incomingView.offsetWidth;
    incomingView.classList.add('view-enter');

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 640);

  setTimeout(() => {
    els.modeCurtain.classList.remove('expanding');
    els.modeCurtain.classList.add('revealing');
    document.body.classList.remove('is-morphing');
  }, 1180);

  setTimeout(() => {
    els.modeCurtain.classList.remove('revealing', 'to-ahar', 'to-vyayam');
    incomingView.classList.remove('view-enter');
    isMorphing = false;
  }, 1650);
}

els.modeVyayamBtn.addEventListener('click', (e) => switchRealm('vyayam', e));
els.modeAharBtn.addEventListener('click', (e) => switchRealm('ahar', e));

// ==================== DATABASE MANAGER (SIDEBAR-LAUNCHED) ====================
function initDatabaseManager() {
  const switchDbTab = (tab) => {
    const isEx = tab === 'exercise';
    els.dbTabEx?.classList.toggle('active', isEx);
    els.dbTabFood?.classList.toggle('active', !isEx);
    if (els.dbPanelExercise) els.dbPanelExercise.hidden = !isEx;
    if (els.dbPanelFood) els.dbPanelFood.hidden = isEx;
  };

  els.dbTabEx?.addEventListener('click', () => switchDbTab('exercise'));
  els.dbTabFood?.addEventListener('click', () => switchDbTab('food'));

  if (els.cxCategory) {
    els.cxCategory.innerHTML = EXERCISE_CATEGORIES
      .map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`)
      .join('');
  }
  if (els.cxTrackingType) {
    els.cxTrackingType.innerHTML = Object.entries(TRACKING_PROFILES)
      .map(([key, cfg]) => `<option value="${esc(key)}">${esc(cfg.label)}</option>`)
      .join('');
  }
  if (els.cfCategory) {
    els.cfCategory.innerHTML = FOOD_DB_CATEGORIES
      .map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`)
      .join('');
  }

  els.customExForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = validateAndSaveCustomExercise({
      englishName: els.cxEnglishName.value,
      akhadaName: els.cxAkhadaName.value,
      category: els.cxCategory.value,
      cameraAngle: els.cxAngle.value,
      mode: els.cxMode.value,
      defaultReps: els.cxDefaultReps.value,
      trackingType: els.cxTrackingType.value,
      cue: els.cxCue.value
    });

    if (!res.ok) {
      showFormFeedback(els.customExMsg, res.error, true);
      return;
    }

    showFormFeedback(
      els.customExMsg,
      `✓ Added "${res.exercise.englishName}" (${res.exercise.akhadaName}) to the Vyayam database.`,
      false
    );
    els.customExForm.reset();
    els.cxDefaultReps.value = '10';

    syncExerciseDatalist();
    populateRoutineExerciseSelect();
    renderFilters();
    renderCatalog();
  });

  els.customFoodDbForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = validateAndSaveCustomDbFood({
      name: els.cfName.value,
      localName: els.cfLocalName.value,
      category: els.cfCategory.value,
      kcal: els.cfKcal.value,
      protein: els.cfProtein.value,
      carbs: els.cfCarbs.value,
      fat: els.cfFat.value,
      fiber: els.cfFiber.value,
      sugar: els.cfSugar.value,
      unitName: els.cfUnitName.value,
      mediumGrams: els.cfMediumGrams.value,
      calcium: els.cfCalcium.value,
      iron: els.cfIron.value,
      potassium: els.cfPotassium.value,
      sodium: els.cfSodium.value
    });

    if (!res.ok) {
      showFormFeedback(els.customFoodDbMsg, res.error, true);
      return;
    }

    showFormFeedback(
      els.customFoodDbMsg,
      `✓ Validated & added "${res.food.name}" to the Ahar database.`,
      false
    );
    els.customFoodDbForm.reset();
    els.cfUnitName.value = 'serving';
    els.cfMediumGrams.value = '100';

    state.selectedFood = res.food;
    state.unitMode = 'grams';
    state.selectedGrams = 100;
    renderFoodFilters();
    renderFoodResults();
    renderFoodInspector();
  });
}

// ==================== CUSTOM WORKOUT ROUTINE BUILDER & RUNNER ====================
function populateRoutineExerciseSelect() {
  if (!els.rtExerciseSelect) return;
  const all = getAllExercises();
  const prevVal = els.rtExerciseSelect.value;

  const grouped = new Map();
  for (const ex of all) {
    if (!grouped.has(ex.category)) grouped.set(ex.category, []);
    grouped.get(ex.category).push(ex);
  }

  els.rtExerciseSelect.innerHTML = '';
  for (const [cat, list] of grouped.entries()) {
    const og = document.createElement('optgroup');
    og.label = cat;
    for (const ex of list) {
      const opt = document.createElement('option');
      opt.value = ex.id;
      opt.textContent = `${ex.englishName} (${ex.akhadaName})`;
      og.appendChild(opt);
    }
    els.rtExerciseSelect.appendChild(og);
  }

  if (prevVal && all.some((e) => e.id === prevVal)) {
    els.rtExerciseSelect.value = prevVal;
  }
}

function renderRoutineDraft() {
  if (!els.routineDraftList) return;
  if (!state.routineDraft.length) {
    els.routineDraftList.innerHTML = `<p class="muted">No exercises in this draft yet. Pick an exercise above, set sets/reps/weight, and click <strong>+ Add Exercise to Workout</strong>.</p>`;
    return;
  }

  els.routineDraftList.innerHTML = '';
  state.routineDraft.forEach((item, idx) => {
    const unit = item.mode === 'hold' ? 'sec' : 'reps';
    const kgStr = item.weightKg > 0 ? ` • ${item.weightKg} kg` : ' • BW';
    const row = document.createElement('div');
    row.className = 'builder-row';
    row.innerHTML = `
      <div>
        <strong>${idx + 1}. ${esc(item.englishName)}</strong>
        <div class="muted" style="font-size:0.82rem;">
          ${esc(item.akhadaName)} • ${item.sets} sets × ${item.reps} ${unit}${kgStr} • ${item.rest}s rest
        </div>
      </div>
      <div class="builder-row-controls">
        <button type="button" class="btn btn-ghost btn-sm" data-move-up ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn btn-ghost btn-sm" data-move-dn ${idx === state.routineDraft.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="btn btn-ghost btn-sm" data-rm-draft>Remove</button>
      </div>
    `;

    row.querySelector('[data-move-up]')?.addEventListener('click', () => {
      if (idx <= 0) return;
      [state.routineDraft[idx - 1], state.routineDraft[idx]] = [state.routineDraft[idx], state.routineDraft[idx - 1]];
      renderRoutineDraft();
    });

    row.querySelector('[data-move-dn]')?.addEventListener('click', () => {
      if (idx >= state.routineDraft.length - 1) return;
      [state.routineDraft[idx + 1], state.routineDraft[idx]] = [state.routineDraft[idx], state.routineDraft[idx + 1]];
      renderRoutineDraft();
    });

    row.querySelector('[data-rm-draft]')?.addEventListener('click', () => {
      state.routineDraft.splice(idx, 1);
      renderRoutineDraft();
    });

    els.routineDraftList.appendChild(row);
  });
}

function renderSavedRoutines() {
  if (els.vySavedRoutinesRow) {
    els.vySavedRoutinesRow.innerHTML = '';

    for (const routine of state.savedRoutines) {
      const preview = routine.items
        .slice(0, 3)
        .map((it) => `${it.englishName} (${it.sets}×${it.reps})`)
        .join(' • ');
      const extra = routine.items.length > 3 ? ` +${routine.items.length - 3} more` : '';

      const card = document.createElement('div');
      card.className = 'routine-card';
      card.innerHTML = `
        <div class="routine-card-top">
          <span>Saved Routine</span>
          <span>${routine.items.length} ${routine.items.length === 1 ? 'exercise' : 'exercises'}</span>
        </div>
        <h4>${esc(routine.name)}</h4>
        <p class="routine-card-list">${esc(preview + extra)}</p>
        <div class="routine-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-start-rt>Start</button>
          <button type="button" class="btn btn-ghost btn-sm" data-log-rt>Log All</button>
        </div>
      `;

      card.querySelector('[data-start-rt]').addEventListener('click', () => startRoutineSession(routine));
      card.querySelector('[data-log-rt]').addEventListener('click', () => logsApi?.logRoutineBatch(routine));
      els.vySavedRoutinesRow.appendChild(card);
    }

    const addCard = document.createElement('button');
    addCard.type = 'button';
    addCard.className = 'routine-card';
    addCard.style.cssText = 'text-align:left;cursor:pointer;border-style:dashed;justify-content:center;';
    addCard.innerHTML = `
      <div class="routine-card-top"><span>Custom Builder</span></div>
      <h4>+ Create Custom Workout</h4>
      <p class="routine-card-list">Save your exact exercises, sets, reps &amp; weights to launch in 1 tap.</p>
    `;
    addCard.addEventListener('click', () => openSheet('workoutBuilderSheet'));
    els.vySavedRoutinesRow.appendChild(addCard);
  }

  if (els.savedRoutinesGrid) {
    els.savedRoutinesGrid.innerHTML = '';
    if (!state.savedRoutines.length) {
      els.savedRoutinesGrid.innerHTML = `<p class="muted" style="grid-column:1 / -1;">No saved workouts yet. Add exercises above and click <strong>Save Workout</strong>.</p>`;
      return;
    }

    for (const routine of state.savedRoutines) {
      const summary = routine.items
        .map((it) => `${it.englishName} (${it.sets}×${it.reps}${it.weightKg ? ` @ ${it.weightKg}kg` : ''})`)
        .join(' • ');

      const card = document.createElement('div');
      card.className = 'ex-card';
      card.innerHTML = `
        <div class="ex-meta">
          <span class="ex-cat">Saved Workout</span>
          <span class="ex-view">${routine.items.length} moves</span>
        </div>
        <h3>${esc(routine.name)}</h3>
        <p class="ex-desc">${esc(summary)}</p>
        <div class="saved-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-run-rt>Start</button>
          <button type="button" class="btn btn-haldi btn-sm" data-batch-rt>Log All</button>
          <button type="button" class="btn btn-ghost btn-sm" data-del-rt>Delete</button>
        </div>
      `;

      card.querySelector('[data-run-rt]').addEventListener('click', () => startRoutineSession(routine));
      card.querySelector('[data-batch-rt]').addEventListener('click', () => {
        logsApi?.logRoutineBatch(routine);
        closeSheet('workoutBuilderSheet');
      });
      card.querySelector('[data-del-rt]').addEventListener('click', () => {
        state.savedRoutines = state.savedRoutines.filter((r) => r.id !== routine.id);
        persistSavedRoutines();
        renderSavedRoutines();
      });

      els.savedRoutinesGrid.appendChild(card);
    }
  }
}

function loadRoutineStep(index) {
  const runner = state.activeRoutineRunner;
  if (!runner) return;

  const { routine } = runner;
  if (index >= routine.items.length) {
    exitRoutineRunner();
    logsApi?.showToast(`✓ Workout "${routine.name}" complete!`);
    closeSheet('poseStudioSheet');
    return;
  }

  runner.index = index;
  const item = routine.items[index];
  const allEx = getAllExercises();
  const matched =
    allEx.find((e) => e.id === item.exerciseId) ||
    allEx.find((e) => e.englishName.toLowerCase() === item.englishName.toLowerCase()) ||
    allEx[0];

  els.setsInput.value = item.sets;
  els.repsInput.value = item.reps;
  els.restInput.value = item.rest || 60;

  selectExercise(matched, false);
  els.setsInput.value = item.sets;
  els.repsInput.value = item.reps;
  els.restInput.value = item.rest || 60;
  updateHUD();

  const unit = item.mode === 'hold' ? 'sec' : 'reps';
  const kgStr = item.weightKg > 0 ? ` • ${item.weightKg} kg` : ' • Bodyweight';
  const isLast = index === routine.items.length - 1;

  if (els.routineRunnerBar) els.routineRunnerBar.hidden = false;
  if (els.runnerProgressPill) els.runnerProgressPill.textContent = `Exercise ${index + 1} / ${routine.items.length}`;
  if (els.runnerRoutineTitle) els.runnerRoutineTitle.textContent = routine.name;
  if (els.runnerTargetHint) els.runnerTargetHint.textContent = `Target: ${item.sets} sets × ${item.reps} ${unit}${kgStr}`;
  if (els.runnerLogNextBtn) els.runnerLogNextBtn.textContent = isLast ? 'Log & Finish ✓' : 'Log & Next ›';
  if (els.completeNextRoutineBtn) {
    els.completeNextRoutineBtn.hidden = false;
    els.completeNextRoutineBtn.textContent = isLast ? 'Finish Workout ✓' : 'Next Exercise ›';
  }
}

function startRoutineSession(routine) {
  if (!routine?.items?.length) return;
  state.activeRoutineRunner = { routine, index: 0 };
  loadRoutineStep(0);
  openSheet('poseStudioSheet');
}

function exitRoutineRunner() {
  state.activeRoutineRunner = null;
  if (els.routineRunnerBar) els.routineRunnerBar.hidden = true;
  if (els.completeNextRoutineBtn) els.completeNextRoutineBtn.hidden = true;
}

els.rtAddExBtn?.addEventListener('click', () => {
  const exId = els.rtExerciseSelect?.value;
  const ex = getAllExercises().find((e) => e.id === exId);
  if (!ex) return;

  state.routineDraft.push({
    exerciseId: ex.id,
    englishName: ex.englishName,
    akhadaName: ex.akhadaName,
    mode: ex.mode,
    sets: Math.max(1, parseInt(els.rtSetsInput.value, 10) || 2),
    reps: Math.max(1, parseInt(els.rtRepsInput.value, 10) || ex.defaultReps || 10),
    weightKg: Math.max(0, Number(els.rtWeightInput.value) || 0),
    rest: Math.max(5, parseInt(els.rtRestInput.value, 10) || 60)
  });
  renderRoutineDraft();
});

els.clearRoutineBtn?.addEventListener('click', () => {
  state.routineDraft = [];
  if (els.routineNameInput) els.routineNameInput.value = '';
  renderRoutineDraft();
});

els.saveRoutineBtn?.addEventListener('click', () => {
  if (!state.routineDraft.length) {
    logsApi?.showToast('Add at least one exercise to save a workout.');
    return;
  }
  const name = (els.routineNameInput?.value || '').trim() || `Custom Workout (${state.routineDraft.length} moves)`;
  state.savedRoutines.unshift({
    id: `rt-${Date.now()}`,
    name,
    items: state.routineDraft.map((i) => ({ ...i }))
  });
  persistSavedRoutines();
  state.routineDraft = [];
  if (els.routineNameInput) els.routineNameInput.value = '';
  renderRoutineDraft();
  renderSavedRoutines();
  logsApi?.showToast(`✓ Saved workout "${name}"`);
});

els.runnerLogNextBtn?.addEventListener('click', () => {
  const runner = state.activeRoutineRunner;
  if (!runner) return;
  const item = runner.routine.items[runner.index];
  logsApi?.addWorkoutLogEntry({
    exerciseName: item.englishName,
    akhadaName: item.akhadaName,
    sets: Math.max(1, parseInt(els.setsInput.value, 10) || item.sets),
    reps: Math.max(1, parseInt(els.repsInput.value, 10) || item.reps),
    unit: item.mode === 'hold' ? 'sec' : 'reps',
    weightKg: item.weightKg || 0,
    source: 'routine',
    notes: `Routine: ${runner.routine.name}`
  });
  loadRoutineStep(runner.index + 1);
});

els.completeNextRoutineBtn?.addEventListener('click', () => {
  const runner = state.activeRoutineRunner;
  if (!runner) return;
  loadRoutineStep(runner.index + 1);
});

els.runnerExitBtn?.addEventListener('click', exitRoutineRunner);

// ==================== VYAYAM (WORKOUT & POSE STUDIO) ====================
function speak(text, force = false) {
  if (!els.voiceToggle.checked || !('speechSynthesis' in window)) return;
  const now = Date.now();
  if (!force && now - state.lastSpokenAt < 3500) return;
  state.lastSpokenAt = now;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.05;
  window.speechSynthesis.speak(utter);
}

const tracker = new PoseTracker(
  els.webcam,
  els.overlay,
  els.cameraStage,
  { onUpdate: handlePoseFrame }
);

function getTargets() {
  return {
    sets: Math.max(1, parseInt(els.setsInput.value, 10) || 3),
    reps: Math.max(1, parseInt(els.repsInput.value, 10) || 10),
    rest: Math.max(5, parseInt(els.restInput.value, 10) || 30)
  };
}

function updateHUD() {
  const { sets, reps } = getTargets();
  const isHold = state.selected.mode === 'hold';
  els.statSet.textContent = `${state.currentSet} / ${sets}`;
  els.statRepLabel.textContent = isHold ? 'Hold (sec)' : 'Reps';
  els.statRep.textContent = isHold
    ? `${Math.floor(state.currentRep)}s / ${reps}s`
    : `${state.currentRep} / ${reps}`;
}

function selectExercise(ex, openStudio = false, clearRunner = false) {
  if (!ex) return;
  if (clearRunner) exitRoutineRunner();

  state.selected = ex;
  els.angleBadge.textContent =
    ex.cameraAngle === 'side' ? 'Side Camera View' : 'Front Camera View';
  els.title.textContent = ex.englishName;
  els.akhada.textContent = `Akhada Name: ${ex.akhadaName}`;
  els.cue.textContent = ex.cue;
  els.repsLabel.textContent =
    ex.mode === 'hold' ? 'Hold Time (sec)' : 'Reps per Set';
  els.repsInput.value = ex.defaultReps;

  tracker.setExercise(ex);
  resetSession();
  renderCatalog();

  if (openStudio) {
    openSheet('poseStudioSheet');
  }
}

function resetSession() {
  clearInterval(state.restTimerId);
  state.currentSet = 1;
  state.currentRep = 0;
  state.inRest = false;
  state.completed = false;
  tracker.resetTrackingState();
  tracker.setPaused(false);
  els.restOverlay.hidden = true;
  els.completeOverlay.hidden = true;
  els.statAngle.textContent = '--°';
  els.formBanner.classList.remove('good', 'warn');
  els.formText.textContent = tracker.running ? 'Tracking active' : 'Ready to begin';
  updateHUD();
}

function startRestTimer() {
  const { rest } = getTargets();
  state.inRest = true;
  state.restRemaining = rest;
  tracker.setPaused(true);
  els.restCountdown.textContent = state.restRemaining;
  els.restOverlay.hidden = false;
  speak(`Set ${state.currentSet} complete. Rest for ${rest} seconds.`, true);

  clearInterval(state.restTimerId);
  state.restTimerId = setInterval(() => {
    state.restRemaining -= 1;
    els.restCountdown.textContent = Math.max(0, state.restRemaining);
    if (state.restRemaining <= 3 && state.restRemaining > 0) {
      speak(`${state.restRemaining}`, true);
    }
    if (state.restRemaining <= 0) finishRest();
  }, 1000);
}

function finishRest() {
  clearInterval(state.restTimerId);
  state.inRest = false;
  state.currentSet += 1;
  state.currentRep = 0;
  tracker.resetTrackingState();
  tracker.setPaused(false);
  els.restOverlay.hidden = true;
  updateHUD();
  speak(`Start set ${state.currentSet}`, true);
}

function finishWorkout() {
  const { sets, reps } = getTargets();
  state.completed = true;
  tracker.setPaused(true);
  const unit = state.selected.mode === 'hold' ? 'sec' : 'reps';
  els.completeSummary.textContent = `${state.selected.englishName} (${state.selected.akhadaName}) — ${sets} sets × ${reps} ${unit} completed.`;
  els.completeOverlay.hidden = false;
  speak('Workout complete. Shaabaash!', true);
}

function handlePoseFrame({ angle, isGoodForm, feedback, repIncrement, holdSeconds }) {
  if (state.inRest || state.completed) return;

  els.statAngle.textContent = angle !== null ? `${angle}°` : '--°';
  els.formText.textContent = feedback;
  els.formBanner.classList.toggle('good', isGoodForm && angle !== null);
  els.formBanner.classList.toggle('warn', !isGoodForm && angle !== null);

  if (!isGoodForm && angle !== null) speak(feedback, false);

  const { sets, reps } = getTargets();

  if (state.selected.mode === 'hold') {
    const prevSec = Math.floor(state.currentRep);
    state.currentRep = holdSeconds;
    if (Math.floor(state.currentRep) !== prevSec) updateHUD();
  } else if (repIncrement) {
    state.currentRep += 1;
    updateHUD();
    speak(`${state.currentRep}`, true);
  }

  if (state.currentRep >= reps) {
    if (state.currentSet < sets) startRestTimer();
    else finishWorkout();
  }
}

function renderFilters() {
  const categories = ['All', ...EXERCISE_CATEGORIES, 'Custom DB'];
  els.filterRow.innerHTML = '';
  for (const cat of categories) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip ${state.category === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.category = cat;
      renderFilters();
      renderCatalog();
    });
    els.filterRow.appendChild(btn);
  }
}

function renderCatalog() {
  const q = state.search.trim().toLowerCase();
  const pool = getAllExercises();

  const filtered = pool.filter((ex) => {
    const matchesCat =
      state.category === 'All' ||
      (state.category === 'Custom DB' && ex.source === 'Custom DB') ||
      ex.category === state.category;

    const matchesSearch =
      !q ||
      ex.englishName.toLowerCase().includes(q) ||
      ex.akhadaName.toLowerCase().includes(q) ||
      ex.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  els.grid.innerHTML = '';
  if (!filtered.length) {
    els.grid.innerHTML = `<p class="muted" style="grid-column:1 / -1;">No matching exercises found. Add new ones via <strong>Menu → Add to Database</strong>.</p>`;
    return;
  }

  for (const ex of filtered) {
    const isCustom = ex.source === 'Custom DB';
    const card = document.createElement('div');
    card.className = `ex-card ${state.selected?.id === ex.id ? 'selected' : ''}`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.innerHTML = `
      <div class="ex-meta">
        <span class="ex-cat">${esc(ex.category)}</span>
        <span class="ex-view">${esc(ex.cameraAngle)} view</span>
      </div>
      <h3>${esc(ex.englishName)}</h3>
      <p class="ex-akhada">${esc(ex.akhadaName)}</p>
      <p class="ex-desc">${esc(ex.cue)}</p>
      ${
        isCustom
          ? `<div class="ex-card-foot">
              <span class="custom-db-badge">Custom DB</span>
              <button type="button" class="custom-del-link" data-del-ex="${esc(ex.id)}">Delete</button>
            </div>`
          : ''
      }
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-ex]')) return;
      selectExercise(ex, true, true);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectExercise(ex, true, true);
      }
    });

    const delBtn = card.querySelector('[data-del-ex]');
    if (delBtn) {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomExercise(ex.id);
        if (state.selected?.id === ex.id) {
          state.selected = getAllExercises()[0];
        }
        syncExerciseDatalist();
        populateRoutineExerciseSelect();
        renderCatalog();
      });
    }

    els.grid.appendChild(card);
  }
}

function stopCameraSession() {
  tracker.stop();
  document.body.classList.remove('camera-active');
  clearInterval(state.restTimerId);
  els.stopBtn.hidden = true;
  els.startBtn.hidden = false;
  els.idleOverlay.hidden = false;
  els.restOverlay.hidden = true;
  els.completeOverlay.hidden = true;
  els.formText.textContent = 'Camera stopped';
}

els.startBtn.addEventListener('click', async () => {
  els.idleOverlay.hidden = true;
  els.loadingOverlay.hidden = false;
  els.loadingText.textContent = 'Loading AI Posture Model & Camera...';
  els.startBtn.disabled = true;

  try {
    document.body.classList.add('camera-active');
    await tracker.start();
    els.loadingOverlay.hidden = true;
    els.startBtn.hidden = true;
    els.stopBtn.hidden = false;
    resetSession();
    speak(`${state.selected.akhadaName} ready. Begin when in frame.`, true);
  } catch (err) {
    document.body.classList.remove('camera-active');
    els.loadingOverlay.hidden = true;
    els.idleOverlay.hidden = false;
    els.formText.textContent = `Camera error: ${err.message}`;
  } finally {
    els.startBtn.disabled = false;
  }
});

els.stopBtn.addEventListener('click', stopCameraSession);
els.resetBtn.addEventListener('click', resetSession);
els.skipRestBtn.addEventListener('click', finishRest);
els.restartBtn.addEventListener('click', resetSession);
[els.setsInput, els.repsInput].forEach((input) => input.addEventListener('change', updateHUD));
els.search.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderCatalog();
});

// ==================== AHAR AI FOOD CAMERA & 2S 3D HOVER SCANNER ====================
const foodScanner = new FoodScanner(els.foodWebcam);
// API key is now stored securely on Cloudflare — hide the old manual key UI
if (els.apiKeyBar) els.apiKeyBar.hidden = true;
if (els.toggleKeyBarBtn) els.toggleKeyBarBtn.hidden = true;

function showScanError(msg) {
  els.scanErrorMsg.textContent = msg;
  els.scanErrorMsg.hidden = !msg;
}

async function openFoodCamera() {
  showScanError('');
  els.foodPreviewImg.hidden = true;
  els.foodIdleOverlay.hidden = true;
  try {
    document.body.classList.add('camera-active');
    await foodScanner.start();
    els.startFoodCamBtn.hidden = true;
    els.snapFoodBtn.hidden = false;
    els.hoverScanBtn.hidden = false;
    els.stopFoodCamBtn.hidden = false;
  } catch (err) {
    document.body.classList.remove('camera-active');
    els.foodIdleOverlay.hidden = false;
    showScanError(`Camera error: ${err.message}`);
  }
}

function closeFoodCamera() {
  foodScanner.stop();
  document.body.classList.remove('camera-active');
  els.startFoodCamBtn.hidden = false;
  els.snapFoodBtn.hidden = true;
  els.hoverScanBtn.hidden = true;
  els.stopFoodCamBtn.hidden = true;
  els.hoverHudOverlay.hidden = true;
  els.foodIdleOverlay.hidden = !els.foodPreviewImg.hidden;
}

async function runAiFoodAnalysis(base64Frames, isMultiAngle) {
  showScanError('');
  els.hoverUpgradeBanner.hidden = true;
  els.foodAnalyzeOverlay.hidden = false;
  els.foodAnalyzeText.textContent = isMultiAngle
    ? 'Triangulating 3D portion depth across hover angles...'
    : 'Detecting foods & estimating portion calories...';

  try {
    const raw = await analyzeFoodFrames(base64Frames, { isMultiAngle });
    const items = (raw.items || []).map((it, i) => normalizeScannedItem(it, i));

    if (!items.length) {
      showScanError('No food items were clearly detected. Try better lighting or move slightly closer.');
      return;
    }

    state.lastScan = {
      dishTitle: raw.dishTitle || 'Scanned Meal',
      portionConfidence: raw.portionConfidence || 'medium',
      needsHoverScan: Boolean(raw.needsHoverScan),
      confidenceReason: raw.confidenceReason || '',
      isMultiAngle,
      items
    };

    renderScanResults();

    if (!isMultiAngle && (state.lastScan.needsHoverScan || state.lastScan.portionConfidence === 'low')) {
      els.hoverUpgradeReason.textContent =
        state.lastScan.confidenceReason ||
        'Hovering over the dish for 2 seconds captures height and bowl depth for better gram accuracy.';
      els.hoverUpgradeBanner.hidden = false;
    }
  } catch (err) {
    showScanError(err.message);
  } finally {
    els.foodAnalyzeOverlay.hidden = true;
  }
}

async function startHover3DScan() {
  showScanError('');
  if (!foodScanner.running) {
    await openFoodCamera();
    if (!foodScanner.running) return;
  }

  els.foodPreviewImg.hidden = true;
  els.hoverUpgradeBanner.hidden = true;
  els.hoverHudOverlay.hidden = false;
  els.hoverRingFill.classList.remove('captured');
  els.hoverRingFill.style.strokeDashoffset = '327';
  els.hoverRingPct.textContent = '0%';
  els.hoverHudTitle.textContent = 'Hover smoothly over the food...';
  els.hoverHudSub.textContent = 'Move slowly from top view to slight side angle.';

  try {
    const frames = await foodScanner.captureHoverSequence({
      onProgress: (pct) => {
        const offset = 327 - (327 * pct) / 100;
        els.hoverRingFill.style.strokeDashoffset = String(offset.toFixed(1));
        els.hoverRingPct.textContent = `${pct}%`;
      }
    });

    els.hoverRingFill.classList.add('captured');
    els.hoverHudTitle.textContent = 'Food details captured!';
    els.hoverHudSub.textContent = '3D multi-angle data locked — calculating portions...';

    await new Promise((r) => setTimeout(r, 450));
    els.hoverHudOverlay.hidden = true;
    await runAiFoodAnalysis(frames, true);
  } catch (err) {
    els.hoverHudOverlay.hidden = true;
    showScanError(err.message);
  }
}

function renderScanResults() {
  const scan = state.lastScan;
  if (!scan || !scan.items.length) {
    els.scanResultsBox.hidden = true;
    return;
  }

  els.scanResultsBox.hidden = false;
  els.scanDishTitle.textContent = scan.dishTitle;
  els.scanConfidenceBadge.textContent = scan.isMultiAngle
    ? `3D Hover Multi-Angle • ${scan.portionConfidence} confidence`
    : `Single Photo • ${scan.portionConfidence} confidence`;

  const totals = sumNutrients(scan.items);
  renderMacroCards(els.scanTotalMacros, totals);
  renderMicroCards(els.scanTotalMicros, totals);

  els.scanItemsList.innerHTML = '';
  scan.items.forEach((entry, idx) => {
    const scaled = scaleNutrients(entry.food.per100g, entry.grams);
    const row = document.createElement('div');
    row.className = 'builder-row';
    row.innerHTML = `
      <div>
        <strong>${esc(entry.food.name)}</strong>
        <div class="muted" style="font-size:0.84rem;">
          Est: ${esc(entry.estimatedCount)} • ${Math.round(scaled.kcal)} kcal • P: ${scaled.protein.toFixed(1)}g • C: ${scaled.carbs.toFixed(1)}g • F: ${scaled.fat.toFixed(1)}g
        </div>
      </div>
      <div class="builder-row-controls">
        <input type="number" min="1" max="5000" value="${entry.grams}" aria-label="Edit grams for ${esc(entry.food.name)}" />
        <span class="muted">g</span>
        <button type="button" class="btn btn-ghost btn-sm">Remove</button>
      </div>
    `;

    row.querySelector('input').addEventListener('change', (e) => {
      entry.grams = Math.max(1, Number(e.target.value) || 1);
      renderScanResults();
    });

    row.querySelector('button').addEventListener('click', () => {
      scan.items.splice(idx, 1);
      renderScanResults();
    });

    els.scanItemsList.appendChild(row);
  });
}

els.startFoodCamBtn.addEventListener('click', openFoodCamera);
els.stopFoodCamBtn.addEventListener('click', closeFoodCamera);

els.snapFoodBtn.addEventListener('click', async () => {
  if (!foodScanner.running) return;
  const b64 = foodScanner.grabFrameBase64(960, 0.84);
  els.foodPreviewImg.src = `data:image/jpeg;base64,${b64}`;
  els.foodPreviewImg.hidden = false;
  await runAiFoodAnalysis([b64], false);
});

els.hoverScanBtn.addEventListener('click', startHover3DScan);
els.triggerUpgradeHoverBtn.addEventListener('click', startHover3DScan);

els.uploadFoodInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    if (foodScanner.running) closeFoodCamera();
    const b64 = await fileToBase64(file, 960);
    els.foodPreviewImg.src = `data:image/jpeg;base64,${b64}`;
    els.foodPreviewImg.hidden = false;
    els.foodIdleOverlay.hidden = true;
    await runAiFoodAnalysis([b64], false);
  } catch (err) {
    showScanError(err.message);
  } finally {
    els.uploadFoodInput.value = '';
  }
});

els.sendScanToBuilderBtn.addEventListener('click', () => {
  if (!state.lastScan?.items?.length) return;
  for (const item of state.lastScan.items) {
    state.builderItems.push({ food: item.food, grams: item.grams });
  }
  if (!els.customFoodNameInput.value.trim()) {
    els.customFoodNameInput.value = state.lastScan.dishTitle;
  }
  renderBuilder();
  openSheet('mealBuilderSheet');
});

els.saveScanAsFoodBtn.addEventListener('click', () => {
  if (!state.lastScan?.items?.length) return;
  saveItemsAsCustomFood(state.lastScan.items, state.lastScan.dishTitle);
  openSheet('mealBuilderSheet');
});

// ==================== AHAR INGREDIENT EXPLORER ====================
const FOOD_CATEGORIES = [
  'All',
  'Indian Staples',
  ...FOOD_DB_CATEGORIES,
  'Global / Live API',
  'Custom DB',
  'Saved Foods'
];

function getAllCatalogFoods() {
  return [...state.savedFoods, ...getAllLocalFoods(), ...state.remoteFoods];
}

function renderFoodFilters() {
  els.foodFilterRow.innerHTML = '';
  for (const cat of FOOD_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip ${state.foodCategory === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.foodCategory = cat;
      renderFoodFilters();
      renderFoodResults();
    });
    els.foodFilterRow.appendChild(btn);
  }
}

function renderFoodResults() {
  const q = state.foodSearch.trim().toLowerCase();
  const pool = getAllCatalogFoods();

  const filtered = pool.filter((item) => {
    const matchesCat =
      state.foodCategory === 'All' ||
      (state.foodCategory === 'Indian Staples' && item.origin === 'India') ||
      (state.foodCategory === 'Custom DB' && item.source === 'Custom DB') ||
      (state.foodCategory === 'Saved Foods' && item.source === 'Custom Saved') ||
      item.category === state.foodCategory;

    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.localName && item.localName.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q);

    return matchesCat && matchesQuery;
  });

  els.foodResultsList.innerHTML = '';
  if (!filtered.length) {
    els.foodResultsList.innerHTML = `<p class="muted" style="padding:12px;">No matching foods found. Add new foods via <strong>Menu → Add to Database</strong>.</p>`;
    return;
  }

  for (const food of filtered) {
    const p = food.per100g;
    const portion = getPortionConfig(food);
    const isCustomDb = food.source === 'Custom DB';

    const itemEl = document.createElement('div');
    itemEl.className = `food-item-btn ${state.selectedFood?.id === food.id ? 'selected' : ''}`;
    itemEl.setAttribute('role', 'button');
    itemEl.setAttribute('tabindex', '0');
    itemEl.innerHTML = `
      <div class="food-item-top">
        <span>${esc(food.source)}</span>
        <span>${Math.round(p.kcal)} kcal / 100g</span>
      </div>
      <strong>${esc(food.name)}</strong>
      <div class="food-item-macros">
        P: ${p.protein.toFixed(1)}g • C: ${p.carbs.toFixed(1)}g • F: ${p.fat.toFixed(1)}g • 1 med ${esc(portion.unit)} ≈ ${portion.sizes.Medium}g
      </div>
      ${
        isCustomDb
          ? `<div class="food-item-foot">
              <span class="custom-db-badge">Custom DB</span>
              <button type="button" class="custom-del-link" data-del-food="${esc(food.id)}">Delete</button>
            </div>`
          : ''
      }
    `;

    const selectThis = () => {
      state.selectedFood = food;
      state.tadkaFat = 0;
      state.tadkaLabel = 'Low Oil';
      if (state.unitMode === 'count') {
        state.selectedCount = 1;
        state.selectedSize = 'Medium';
        syncGramsFromCount();
      }
      renderFoodResults();
      renderFoodInspector();
    };

    itemEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-food]')) return;
      selectThis();
    });
    itemEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectThis();
      }
    });

    const delBtn = itemEl.querySelector('[data-del-food]');
    if (delBtn) {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomDbFood(food.id);
        if (state.selectedFood?.id === food.id) {
          state.selectedFood = getAllLocalFoods()[0];
        }
        renderFoodResults();
        renderFoodInspector();
      });
    }

    els.foodResultsList.appendChild(itemEl);
  }
}

function syncGramsFromCount() {
  const portion = getPortionConfig(state.selectedFood);
  const unitG = portion.sizes[state.selectedSize] || portion.sizes.Medium || 100;
  state.selectedGrams = Math.max(1, Math.round(state.selectedCount * unitG));
}

function renderMacroCards(container, nutrients) {
  const macros = [
    { label: 'Calories', val: `${Math.round(nutrients.kcal)} kcal`, highlight: true },
    { label: 'Protein', val: `${nutrients.protein.toFixed(1)} g` },
    { label: 'Carbs', val: `${nutrients.carbs.toFixed(1)} g` },
    { label: 'Fats', val: `${nutrients.fat.toFixed(1)} g` },
    { label: 'Fiber', val: `${nutrients.fiber.toFixed(1)} g` },
    { label: 'Sugar', val: `${nutrients.sugar.toFixed(1)} g` }
  ];
  container.innerHTML = macros
    .map(
      (m) => `
      <div class="macro-tile ${m.highlight ? 'highlight' : ''}">
        <span>${m.label}</span>
        <strong>${m.val}</strong>
      </div>
    `
    )
    .join('');
}

function renderMicroCards(container, nutrients) {
  container.innerHTML = MICRO_META.map((m) => {
    const val = nutrients[m.key] || 0;
    const dv = DAILY_VALUES[m.key] || 100;
    const pct = Math.min(100, Math.round((val / dv) * 100));
    const displayVal = val >= 10 ? val.toFixed(0) : val.toFixed(1);
    return `
      <div class="micro-tile">
        <div class="micro-row">
          <span>${m.label}</span>
          <span>${displayVal}${m.unit} (${pct}%)</span>
        </div>
        <div class="micro-bar"><i style="width:${pct}%"></i></div>
      </div>
    `;
  }).join('');
}

function renderFoodInspector() {
  const food = state.selectedFood;
  if (!food) return;

  const portion = getPortionConfig(food);
  const isCount = state.unitMode === 'count';

  els.inspSourceBadge.textContent = `${food.source} • ${food.category}`;
  els.inspName.textContent = food.name;
  els.inspLocal.textContent = food.localName || '';

  els.unitGramsBtn.classList.toggle('active', !isCount);
  els.unitCountBtn.classList.toggle('active', isCount);
  els.gramsPanel.hidden = isCount;
  els.countPanel.hidden = !isCount;

  if (isCount) {
    syncGramsFromCount();
    els.inspUnitLabel.textContent = `Count (${portion.plural})`;
    els.inspCountInput.value = state.selectedCount;

    els.sizeChipsRow.querySelectorAll('.gram-chip').forEach((chip) => {
      const sz = chip.dataset.size;
      const g = portion.sizes[sz];
      chip.textContent = `${sz} (${g}g)`;
      chip.classList.toggle('active', sz === state.selectedSize);
    });

    const unitWord = state.selectedCount === 1 ? portion.unit : portion.plural;
    els.portionEquivText.textContent = `${state.selectedCount} × ${state.selectedSize} ${unitWord} = ${state.selectedGrams}g`;
  } else {
    els.inspGramsInput.value = state.selectedGrams;
    els.quickGramsRow.querySelectorAll('.gram-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.g) === state.selectedGrams);
    });
  }

  if (els.tadkaStatusText) {
    const extraKcal = Math.round((state.tadkaFat || 0) * 9);
    els.tadkaStatusText.textContent = extraKcal > 0
      ? `${state.tadkaLabel} (+${extraKcal} kcal, +${state.tadkaFat}g fat)`
      : 'Low Oil (+0 kcal)';
  }
  els.tadkaChipsRow?.querySelectorAll('.gram-chip').forEach((chip) => {
    chip.classList.toggle('active', Number(chip.dataset.tadkaFat) === Number(state.tadkaFat || 0));
  });

  const baseScaled = scaleNutrients(food.per100g, state.selectedGrams);
  const extraFat = Math.max(0, Number(state.tadkaFat) || 0);
  const scaled = extraFat > 0
    ? { ...baseScaled, fat: baseScaled.fat + extraFat, kcal: baseScaled.kcal + extraFat * 9 }
    : baseScaled;

  renderMacroCards(els.inspMacroGrid, scaled);
  renderMicroCards(els.inspMicroGrid, scaled);
}

els.tadkaChipsRow?.addEventListener('click', (e) => {
  const chip = e.target.closest('.gram-chip');
  if (!chip) return;
  state.tadkaFat = Number(chip.dataset.tadkaFat) || 0;
  state.tadkaLabel = chip.dataset.tadkaLabel || 'Low Oil';
  renderFoodInspector();
});

els.unitGramsBtn.addEventListener('click', () => {
  state.unitMode = 'grams';
  renderFoodInspector();
});

els.unitCountBtn.addEventListener('click', () => {
  state.unitMode = 'count';
  syncGramsFromCount();
  renderFoodInspector();
});

els.inspGramsInput.addEventListener('input', (e) => {
  state.selectedGrams = Math.max(1, Number(e.target.value) || 100);
  renderFoodInspector();
});

els.quickGramsRow.addEventListener('click', (e) => {
  const chip = e.target.closest('.gram-chip');
  if (!chip) return;
  state.selectedGrams = Number(chip.dataset.g);
  renderFoodInspector();
});

els.inspCountInput.addEventListener('input', (e) => {
  state.selectedCount = Math.max(0.25, Number(e.target.value) || 1);
  renderFoodInspector();
});

els.countDecBtn.addEventListener('click', () => {
  state.selectedCount = Math.max(0.5, Number((state.selectedCount - 0.5).toFixed(2)));
  renderFoodInspector();
});

els.countIncBtn.addEventListener('click', () => {
  state.selectedCount = Math.min(50, Number((state.selectedCount + 0.5).toFixed(2)));
  renderFoodInspector();
});

els.sizeChipsRow.addEventListener('click', (e) => {
  const chip = e.target.closest('.gram-chip');
  if (!chip) return;
  state.selectedSize = chip.dataset.size;
  renderFoodInspector();
});

let searchDebounceId = null;
let activeSearchController = null;

els.foodSearchInput.addEventListener('input', (e) => {
  state.foodSearch = e.target.value;
  renderFoodResults();

  clearTimeout(searchDebounceId);
  const q = state.foodSearch.trim();
  if (q.length < 2) {
    els.aharSearchStatus.textContent =
      'Indian & global staples ready — type to search live worldwide databases.';
    return;
  }

  els.aharSearchStatus.textContent = `Searching Indian & global databases for "${q}"...`;
  searchDebounceId = setTimeout(async () => {
    if (activeSearchController) activeSearchController.abort();
    activeSearchController = new AbortController();

    try {
      const liveResults = await searchRemoteFoods(q, activeSearchController.signal);
      state.remoteFoods = liveResults;
      renderFoodResults();
      els.aharSearchStatus.textContent = liveResults.length
        ? 'Live global & Indian matches loaded alongside local staples.'
        : 'Showing matching local Indian & global staples.';
    } catch (err) {
      if (err.name !== 'AbortError') {
        els.aharSearchStatus.textContent = 'Showing local Indian & global staples.';
      }
    }
  }, 360);
});

// ==================== MULTI-INGREDIENT CUSTOM FOOD BUILDER ====================
els.addToBuilderBtn.addEventListener('click', () => {
  if (!state.selectedFood) return;
  const existing = state.builderItems.find((i) => i.food.id === state.selectedFood.id);
  if (existing) {
    existing.grams += state.selectedGrams;
  } else {
    state.builderItems.push({
      food: state.selectedFood,
      grams: state.selectedGrams
    });
  }
  const extraFat = Math.round(Number(state.tadkaFat) || 0);
  if (extraFat > 0) {
    const oilFood = getAllLocalFoods().find((f) => f.id === 'desi-ghee') || getAllLocalFoods()[0];
    state.builderItems.push({
      food: { ...oilFood, id: `tadka-${Date.now()}`, name: `Cooking Oil / Ghee (${state.tadkaLabel})` },
      grams: extraFat
    });
  }
  renderBuilder();
  openSheet('mealBuilderSheet');
});

els.clearBuilderBtn.addEventListener('click', () => {
  state.builderItems = [];
  els.customFoodNameInput.value = '';
  renderBuilder();
});

function renderBuilder() {
  if (!state.builderItems.length) {
    els.builderItemsList.innerHTML = `<p class="muted">No ingredients added yet. Pick ingredients from <strong>Log Food</strong> and click <strong>+ Add to Meal Builder</strong>.</p>`;
    els.builderTotalsPanel.hidden = true;
    return;
  }

  els.builderItemsList.innerHTML = '';
  state.builderItems.forEach((entry, idx) => {
    const scaled = scaleNutrients(entry.food.per100g, entry.grams);
    const row = document.createElement('div');
    row.className = 'builder-row';
    row.innerHTML = `
      <div>
        <strong>${esc(entry.food.name)}</strong>
        <div class="muted" style="font-size:0.84rem;">
          ${Math.round(scaled.kcal)} kcal • P: ${scaled.protein.toFixed(1)}g • C: ${scaled.carbs.toFixed(1)}g • F: ${scaled.fat.toFixed(1)}g
        </div>
      </div>
      <div class="builder-row-controls">
        <input type="number" min="1" max="5000" value="${entry.grams}" aria-label="Grams for ${esc(entry.food.name)}" />
        <span class="muted">g</span>
        <button type="button" class="btn btn-ghost btn-sm">Remove</button>
      </div>
    `;

    row.querySelector('input').addEventListener('change', (e) => {
      entry.grams = Math.max(1, Number(e.target.value) || 1);
      renderBuilder();
    });

    row.querySelector('button').addEventListener('click', () => {
      state.builderItems.splice(idx, 1);
      renderBuilder();
    });

    els.builderItemsList.appendChild(row);
  });

  const totalGrams = state.builderItems.reduce((acc, i) => acc + i.grams, 0);
  const totals = sumNutrients(state.builderItems);

  els.builderTotalsPanel.hidden = false;
  els.builderTotalWeight.textContent = `${Math.round(totalGrams)}g total batch`;
  renderMacroCards(els.builderMacroGrid, totals);
  renderMicroCards(els.builderMicroGrid, totals);
}

function saveItemsAsCustomFood(items, customName) {
  const dishName = (customName || '').trim() || 'Custom Swasthya Meal';
  const totalGrams = items.reduce((acc, i) => acc + i.grams, 0);
  const batchTotals = sumNutrients(items);

  const per100g = {};
  for (const key of Object.keys(DAILY_VALUES)) {
    per100g[key] = totalGrams > 0 ? (batchTotals[key] / totalGrams) * 100 : 0;
  }

  const ingredientSummary = items
    .map((i) => `${i.grams}g ${i.food.name.split('(')[0].trim()}`)
    .join(' + ');

  const savedEntry = {
    id: `custom-${Date.now()}`,
    name: dishName,
    localName: ingredientSummary,
    category: 'Saved Foods',
    origin: 'India',
    source: 'Custom Saved',
    defaultBatchGrams: Math.round(totalGrams),
    per100g
  };

  state.savedFoods.unshift(savedEntry);
  persistSavedFoods();
  renderSavedFoods();
  renderFoodResults();

  state.selectedFood = savedEntry;
  state.unitMode = 'grams';
  state.selectedGrams = savedEntry.defaultBatchGrams;
  renderFoodInspector();
}

els.saveCustomFoodBtn.addEventListener('click', () => {
  if (!state.builderItems.length) {
    logsApi?.showToast('Add at least one ingredient before saving.');
    return;
  }
  saveItemsAsCustomFood(state.builderItems, els.customFoodNameInput.value);
  els.customFoodNameInput.value = '';
});

function renderSavedFoods() {
  els.savedFoodsGrid.innerHTML = '';
  if (!state.savedFoods.length) {
    els.savedFoodsGrid.innerHTML = `<p class="muted">No saved custom dishes yet. Combine ingredients above or scan a plate to save it here.</p>`;
    return;
  }

  for (const food of state.savedFoods) {
    const batchG = food.defaultBatchGrams || 100;
    const scaled = scaleNutrients(food.per100g, batchG);
    const card = document.createElement('div');
    card.className = 'ex-card';
    card.innerHTML = `
      <div class="ex-meta">
        <span class="ex-cat">Saved Dish</span>
        <span class="ex-view">${batchG}g serving</span>
      </div>
      <h3>${esc(food.name)}</h3>
      <p class="ex-akhada">${Math.round(scaled.kcal)} kcal • P: ${scaled.protein.toFixed(1)}g • C: ${scaled.carbs.toFixed(1)}g • F: ${scaled.fat.toFixed(1)}g</p>
      <p class="ex-desc">${esc(food.localName)}</p>
      <div class="saved-card-actions">
        <button type="button" class="btn btn-primary btn-sm quick-log-thali-btn">+ Log Thali</button>
        <button type="button" class="btn btn-haldi btn-sm inspect-saved-btn">Adjust</button>
        <button type="button" class="btn btn-ghost btn-sm delete-saved-btn">Delete</button>
      </div>
    `;

    card.querySelector('.quick-log-thali-btn').addEventListener('click', () => {
      const slot = document.getElementById('builderLogSlot')?.value || 'Lunch';
      logsApi?.addFoodLogEntry({
        mealSlot: slot,
        name: food.name,
        grams: batchG,
        label: `${batchG}g Thali combo`,
        nutrients: scaled
      });
      closeSheet('mealBuilderSheet');
    });

    card.querySelector('.inspect-saved-btn').addEventListener('click', () => {
      state.selectedFood = food;
      state.unitMode = 'grams';
      state.selectedGrams = batchG;
      renderFoodInspector();
      openSheet('foodExplorerSheet');
    });

    card.querySelector('.delete-saved-btn').addEventListener('click', () => {
      state.savedFoods = state.savedFoods.filter((f) => f.id !== food.id);
      persistSavedFoods();
      renderSavedFoods();
      renderFoodResults();
    });

    els.savedFoodsGrid.appendChild(card);
  }
}

// ==================== GPU-SAFE PARALLAX (NO :ROOT THRASHING) ====================
const akhadaBgEl = document.getElementById('akhadaBg');
let bgRafId = null;
let targetBgX = 0;
let targetBgY = 0;

function flushBgParallax() {
  bgRafId = null;
  if (!akhadaBgEl) return;
  akhadaBgEl.style.transform = `translate3d(${targetBgX.toFixed(1)}px, ${targetBgY.toFixed(1)}px, 0)`;
}

window.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse' || !akhadaBgEl) return;
    const cl = document.body.classList;
    if (
      cl.contains('camera-active') ||
      cl.contains('eco-mode') ||
      cl.contains('sheet-open') ||
      cl.contains('sidebar-open') ||
      cl.contains('summary-open')
    ) return;

    targetBgX = (e.clientX / window.innerWidth - 0.5) * -16;
    targetBgY = (e.clientY / window.innerHeight - 0.5) * -14;
    if (!bgRafId) bgRafId = requestAnimationFrame(flushBgParallax);
  },
  { passive: true }
);

// ==================== BOOTSTRAP ====================
initThemeController();
initDatabaseManager();
populateRoutineExerciseSelect();
renderRoutineDraft();
renderSavedRoutines();
renderFilters();
selectExercise(state.selected, false);
renderFoodFilters();
renderFoodResults();
renderFoodInspector();
renderBuilder();
renderSavedFoods();
syncExerciseDatalist();

function refreshAnalyticsIfVisible() {
  if (activeSheetId === 'analyticsSheet') {
    analyticsApi?.refresh();
  }
}

const sidebarApi = initSidebar({
  onSwitchRealm: (target) => switchRealm(target),
  onOpenSheet: (sheetId) => openSheet(sheetId),
  onProfileChange: () => {
    logsApi?.refresh();
    refreshAnalyticsIfVisible();
  },
  onWaterChange: () => {
    logsApi?.syncWaterBars();
    refreshAnalyticsIfVisible();
  }
});

logsApi = initLogs({
  getState: () => state,
  getTargets,
  getProfileTargets: () => sidebarApi.getProfileTargets(),
  getWaterForDate: (dateKey) => sidebarApi.getWaterForDate(dateKey),
  onQuickWater: (ml, dateKey) => {
    sidebarApi.addWater(ml, dateKey);
    refreshAnalyticsIfVisible();
  },
  onDateChange: (dateKey) => {
    sidebarApi.setWaterDate(dateKey);
  },
  onDataChange: () => {
    refreshAnalyticsIfVisible();
  },
  onSwitchRealm: (target) => switchRealm(target),
  openSheet,
  closeSheet
});

analyticsApi = initAnalytics({
  getLogs: () => logsApi.getLogs(),
  getProfileTargets: () => sidebarApi.getProfileTargets()
});initAuth();
initHomeShell();
initPhysique3D();