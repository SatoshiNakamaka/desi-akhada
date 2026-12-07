import { EXERCISES } from './exercises.js';
import { PoseTracker } from './pose.js';

const els = {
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
  restartBtn: document.getElementById('restartBtn')
};

const state = {
  category: 'All',
  search: '',
  selected: EXERCISES[0],
  currentSet: 1,
  currentRep: 0,
  restTimerId: null,
  restRemaining: 0,
  inRest: false,
  completed: false,
  lastSpokenAt: 0
};

// Voice Coach Helper (with cooldown to prevent spam)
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

// Pose Tracker Instance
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

// Render Filters & Exercise Cards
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

// Camera Controls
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

els.stopBtn.addEventListener('click', () => {
  tracker.stop();
  document.body.classList.remove('camera-active');
  clearInterval(state.restTimerId);
  els.stopBtn.hidden = true;
  els.startBtn.hidden = false;
  els.idleOverlay.hidden = false;
  els.restOverlay.hidden = true;
  els.completeOverlay.hidden = true;
  els.formText.textContent = 'Camera stopped';
});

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

// Subtle Parallax for Desi Akhada Background (disabled while camera runs)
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

// Init
renderFilters();
selectExercise(EXERCISES[0], false);
