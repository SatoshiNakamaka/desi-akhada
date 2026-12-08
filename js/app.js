import { EXERCISES } from './exercises.js';
import { PoseTracker } from './pose.js';
import {
  LOCAL_FOODS,
  DAILY_VALUES,
  MICRO_META,
  scaleNutrients,
  sumNutrients,
  searchRemoteFoods
} from './ahar.js';

const SAVED_FOODS_KEY = 'desi_akhada_saved_foods_v1';

const els = {
  // Realm Switcher
  modeCurtain: document.getElementById('modeCurtain'),
  curtainIcon: document.getElementById('curtainIcon'),
  curtainLabel: document.getElementById('curtainLabel'),
  modeVyayamBtn: document.getElementById('modeVyayamBtn'),
  modeAharBtn: document.getElementById('modeAharBtn'),
  vyayamNav: document.getElementById('vyayamNav'),
  aharNav: document.getElementById('aharNav'),
  vyayamView: document.getElementById('vyayamView'),
  aharView: document.getElementById('aharView'),

  // Vyayam Elements
  search: document.getElementById('searchInput'),
  filterRow: document.getElementById('filterRow'),
  grid: document.getElementById('exerciseGrid'),
  studio: document.getElementById('studio'),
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

  // Ahar (Food) Elements
  foodSearchInput: document.getElementById('foodSearchInput'),
  aharSearchStatus: document.getElementById('aharSearchStatus'),
  foodFilterRow: document.getElementById('foodFilterRow'),
  foodResultsList: document.getElementById('foodResultsList'),
  inspSourceBadge: document.getElementById('inspSourceBadge'),
  inspName: document.getElementById('inspName'),
  inspLocal: document.getElementById('inspLocal'),
  inspGramsInput: document.getElementById('inspGramsInput'),
  quickGramsRow: document.getElementById('quickGramsRow'),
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
  savedFoodsGrid: document.getElementById('savedFoodsGrid')
};

const state = {
  realm: 'vyayam',
  category: 'All',
  search: '',
  selected: EXERCISES[0],
  currentSet: 1,
  currentRep: 0,
  restTimerId: null,
  restRemaining: 0,
  inRest: false,
  completed: false,
  lastSpokenAt: 0,

  // Ahar State
  foodCategory: 'All',
  foodSearch: '',
  remoteFoods: [],
  selectedFood: LOCAL_FOODS[0],
  selectedGrams: 100,
  builderItems: [],
  savedFoods: loadSavedFoods()
};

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
    // Ignore storage quota errors
  }
}

// ==================== GYM <-> FOOD KINETIC MORPH SWITCH ====================
let isMorphing = false;

function switchRealm(target, clickEvent = null) {
  if (state.realm === target || isMorphing) return;
  isMorphing = true;

  const outgoingView = state.realm === 'vyayam' ? els.vyayamView : els.aharView;
  const incomingView = target === 'vyayam' ? els.vyayamView : els.aharView;
  const isVyayam = target === 'vyayam';
  state.realm = target;

  // Automatically stop webcam if active when switching to Ahar
  if (!isVyayam && tracker.running) {
    stopCameraSession();
  }

  // Originate the radial liquid wave directly from the clicked switcher button
  const triggerBtn = clickEvent?.currentTarget || (isVyayam ? els.modeVyayamBtn : els.modeAharBtn);
  const rect = triggerBtn.getBoundingClientRect();
  els.modeCurtain.style.setProperty('--tx', `${Math.round(rect.left + rect.width / 2)}px`);
  els.modeCurtain.style.setProperty('--ty', `${Math.round(rect.top + rect.height / 2)}px`);

  // Update morph text & direction classes
  const kickerEl = document.getElementById('curtainKicker');
  if (kickerEl) kickerEl.textContent = isVyayam ? 'Entering Training Ground' : 'Entering Nutrition Lab';
  els.curtainLabel.textContent = isVyayam ? 'Vyayam • Akhada' : 'Ahar • Food Lab';

  // Reset classes & force reflow so SVG animations replay cleanly every time
  els.modeCurtain.classList.remove('expanding', 'revealing', 'to-ahar', 'to-vyayam');
  void els.modeCurtain.offsetWidth;

  document.body.classList.add('is-morphing');
  document.body.dataset.mode = target;
  outgoingView.classList.add('view-morph-out');

  els.modeVyayamBtn.classList.toggle('active', isVyayam);
  els.modeAharBtn.classList.toggle('active', !isVyayam);
  els.modeVyayamBtn.setAttribute('aria-selected', String(isVyayam));
  els.modeAharBtn.setAttribute('aria-selected', String(!isVyayam));

  // Phase 1: Expand radial wave + morph SVG barbell <-> steaming bowl
  els.modeCurtain.classList.add('expanding', isVyayam ? 'to-vyayam' : 'to-ahar');

  // Phase 2: Swap underlying views right behind the morph apex
  setTimeout(() => {
    outgoingView.hidden = true;
    outgoingView.classList.remove('view-morph-out');

    els.vyayamNav.hidden = !isVyayam;
    els.aharNav.hidden = isVyayam;

    incomingView.hidden = false;
    incomingView.classList.remove('view-enter');
    void incomingView.offsetWidth;
    incomingView.classList.add('view-enter');

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 680);

  // Phase 3: Zoom-through reveal into the new view
  setTimeout(() => {
    els.modeCurtain.classList.remove('expanding');
    els.modeCurtain.classList.add('revealing');
    document.body.classList.remove('is-morphing');
  }, 1280);

  // Phase 4: Clean up after reveal finishes
  setTimeout(() => {
    els.modeCurtain.classList.remove('revealing', 'to-ahar', 'to-vyayam');
    incomingView.classList.remove('view-enter');
    isMorphing = false;
  }, 1800);
}

els.modeVyayamBtn.addEventListener('click', (e) => switchRealm('vyayam', e));
els.modeAharBtn.addEventListener('click', (e) => switchRealm('ahar', e));
// ==================== VYAYAM (WORKOUT & POSE) ====================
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

function selectExercise(ex, shouldScroll = false) {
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

  if (shouldScroll) {
    els.studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    if (state.restRemaining <= 0) {
      finishRest();
    }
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

  if (!isGoodForm && angle !== null) {
    speak(feedback, false);
  }

  const { sets, reps } = getTargets();

  if (state.selected.mode === 'hold') {
    const prevSec = Math.floor(state.currentRep);
    state.currentRep = holdSeconds;
    if (Math.floor(state.currentRep) !== prevSec) {
      updateHUD();
    }
  } else if (repIncrement) {
    state.currentRep += 1;
    updateHUD();
    speak(`${state.currentRep}`, true);
  }

  if (state.currentRep >= reps) {
    if (state.currentSet < sets) {
      startRestTimer();
    } else {
      finishWorkout();
    }
  }
}

function renderFilters() {
  const categories = ['All', ...new Set(EXERCISES.map((e) => e.category))];
  els.filterRow.innerHTML = '';
  for (const cat of categories) {
    const btn = document.createElement('button');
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
  const filtered = EXERCISES.filter((ex) => {
    const matchesCat = state.category === 'All' || ex.category === state.category;
    const matchesSearch =
      !q ||
      ex.englishName.toLowerCase().includes(q) ||
      ex.akhadaName.toLowerCase().includes(q) ||
      ex.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  els.grid.innerHTML = '';
  for (const ex of filtered) {
    const card = document.createElement('button');
    card.className = `ex-card ${state.selected.id === ex.id ? 'selected' : ''}`;
    card.innerHTML = `
      <div class="ex-meta">
        <span class="ex-cat">${ex.category}</span>
        <span class="ex-view">${ex.cameraAngle} view</span>
      </div>
      <h3>${ex.englishName}</h3>
      <p class="ex-akhada">${ex.akhadaName}</p>
      <p class="ex-desc">${ex.cue}</p>
    `;
    card.addEventListener('click', () => selectExercise(ex, true));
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

[els.setsInput, els.repsInput].forEach((input) =>
  input.addEventListener('change', updateHUD)
);

els.search.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderCatalog();
});

// ==================== AHAR (FOOD, MICROS/MACROS & CUSTOM BUILDER) ====================
const FOOD_CATEGORIES = [
  'All',
  'Indian Staples',
  'Protein',
  'Grains & Millets',
  'Dairy & Fats',
  'Fruits & Veg',
  'Global / Live API',
  'Saved Foods'
];

function getAllCatalogFoods() {
  return [...state.savedFoods, ...LOCAL_FOODS, ...state.remoteFoods];
}

function renderFoodFilters() {
  els.foodFilterRow.innerHTML = '';
  for (const cat of FOOD_CATEGORIES) {
    const btn = document.createElement('button');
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
    els.foodResultsList.innerHTML = `<p class="muted" style="padding:12px;">No matching foods yet. Try another keyword or switch category to <strong>All</strong>.</p>`;
    return;
  }

  for (const food of filtered) {
    const p = food.per100g;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `food-item-btn ${state.selectedFood?.id === food.id ? 'selected' : ''}`;
    btn.innerHTML = `
      <div class="food-item-top">
        <span>${food.source}</span>
        <span>${Math.round(p.kcal)} kcal / 100g</span>
      </div>
      <strong>${food.name}</strong>
      <div class="food-item-macros">
        P: ${p.protein.toFixed(1)}g • C: ${p.carbs.toFixed(1)}g • F: ${p.fat.toFixed(1)}g • Fiber: ${p.fiber.toFixed(1)}g
      </div>
    `;
    btn.addEventListener('click', () => {
      state.selectedFood = food;
      renderFoodResults();
      renderFoodInspector();
    });
    els.foodResultsList.appendChild(btn);
  }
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

  els.inspSourceBadge.textContent = `${food.source} • ${food.category}`;
  els.inspName.textContent = food.name;
  els.inspLocal.textContent = food.localName || '';
  els.inspGramsInput.value = state.selectedGrams;

  els.quickGramsRow.querySelectorAll('.gram-chip').forEach((chip) => {
    chip.classList.toggle('active', Number(chip.dataset.g) === state.selectedGrams);
  });

  const scaled = scaleNutrients(food.per100g, state.selectedGrams);
  renderMacroCards(els.inspMacroGrid, scaled);
  renderMicroCards(els.inspMicroGrid, scaled);
}

// Debounced live search across USDA Global + Open Food Facts
let searchDebounceId = null;
let activeSearchController = null;

els.foodSearchInput.addEventListener('input', (e) => {
  state.foodSearch = e.target.value;
  renderFoodResults();

  clearTimeout(searchDebounceId);
  const q = state.foodSearch.trim();
  if (q.length < 2) {
    els.aharSearchStatus.textContent =
      'Showing Indian (IFCT) & Global staples — type to search live worldwide databases.';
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
        ? `Loaded ${liveResults.length} live global/Indian matches alongside local staples.`
        : 'Showing matching local Indian & global staples.';
    } catch (err) {
      if (err.name !== 'AbortError') {
        els.aharSearchStatus.textContent = 'Showing local Indian & global staples.';
      }
    }
  }, 360);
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

// Multi-Ingredient Custom Food Builder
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
  renderBuilder();
  document.getElementById('mealBuilderSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

els.clearBuilderBtn.addEventListener('click', () => {
  state.builderItems = [];
  els.customFoodNameInput.value = '';
  renderBuilder();
});

function renderBuilder() {
  if (!state.builderItems.length) {
    els.builderItemsList.innerHTML = `<p class="muted">No ingredients added yet. Pick any ingredient above and click <strong>+ Add to Custom Food Builder</strong>.</p>`;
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
        <strong>${entry.food.name}</strong>
        <div class="muted" style="font-size:0.84rem;">
          ${Math.round(scaled.kcal)} kcal • P: ${scaled.protein.toFixed(1)}g • C: ${scaled.carbs.toFixed(1)}g • F: ${scaled.fat.toFixed(1)}g
        </div>
      </div>
      <div class="builder-row-controls">
        <input type="number" min="1" max="5000" value="${entry.grams}" aria-label="Grams for ${entry.food.name}" />
        <span class="muted">g</span>
        <button type="button" class="btn btn-ghost btn-sm">Remove</button>
      </div>
    `;

    const qtyInput = row.querySelector('input');
    qtyInput.addEventListener('change', (e) => {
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

els.saveCustomFoodBtn.addEventListener('click', () => {
  if (!state.builderItems.length) {
    alert('Add at least one ingredient before saving.');
    return;
  }
  const dishName =
    els.customFoodNameInput.value.trim() ||
    `Custom Akhada Meal (${state.builderItems.length} items)`;

  const totalGrams = state.builderItems.reduce((acc, i) => acc + i.grams, 0);
  const batchTotals = sumNutrients(state.builderItems);

  // Normalize saved dish to per-100g so it works seamlessly with the gram scaler
  const per100g = {};
  for (const key of Object.keys(DAILY_VALUES)) {
    per100g[key] = totalGrams > 0 ? (batchTotals[key] / totalGrams) * 100 : 0;
  }

  const ingredientSummary = state.builderItems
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
  els.customFoodNameInput.value = '';
  renderSavedFoods();
  renderFoodResults();

  // Select newly saved food in the inspector at its full batch weight
  state.selectedFood = savedEntry;
  state.selectedGrams = savedEntry.defaultBatchGrams;
  renderFoodInspector();
});

function renderSavedFoods() {
  els.savedFoodsGrid.innerHTML = '';
  if (!state.savedFoods.length) {
    els.savedFoodsGrid.innerHTML = `<p class="muted">No saved custom foods yet. Combine ingredients above and click <strong>Save as Food</strong>.</p>`;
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
      <h3>${food.name}</h3>
      <p class="ex-akhada">${Math.round(scaled.kcal)} kcal • P: ${scaled.protein.toFixed(1)}g • C: ${scaled.carbs.toFixed(1)}g • F: ${scaled.fat.toFixed(1)}g</p>
      <p class="ex-desc">${food.localName}</p>
      <div class="saved-card-actions">
        <button type="button" class="btn btn-primary btn-sm inspect-saved-btn">View Micros &amp; Macros</button>
        <button type="button" class="btn btn-ghost btn-sm delete-saved-btn">Delete</button>
      </div>
    `;

    card.querySelector('.inspect-saved-btn').addEventListener('click', () => {
      state.selectedFood = food;
      state.selectedGrams = batchG;
      renderFoodInspector();
      document.getElementById('aharSearchSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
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

// ==================== SUBTLE PARALLAX ====================
const root = document.documentElement;
window.addEventListener(
  'pointermove',
  (e) => {
    if (document.body.classList.contains('camera-active')) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 26;
    const y = (e.clientY / window.innerHeight - 0.5) * 26;
    root.style.setProperty('--mx', `${x.toFixed(1)}px`);
    root.style.setProperty('--my', `${y.toFixed(1)}px`);
  },
  { passive: true }
);

window.addEventListener(
  'scroll',
  () => {
    if (document.body.classList.contains('camera-active')) return;
    root.style.setProperty('--sy', `${window.scrollY.toFixed(0)}px`);
  },
  { passive: true }
);

// Init both Vyayam & Ahar
renderFilters();
selectExercise(EXERCISES[0], false);
renderFoodFilters();
renderFoodResults();
renderFoodInspector();
renderBuilder();
renderSavedFoods();
