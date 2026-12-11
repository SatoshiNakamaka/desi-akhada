// Swasthya Minimalist Home Shell
// Powers the 3-tab navigation (Home / Vyayam / Ahar), live daily rings,
// collapsible week strip, quick-log shortcuts, and 3D stage gender sync.

const RING_CIRCUMFERENCE = 226.2; // 2 * PI * 36 (matches minimal.css)
const PROFILE_KEY = 'desi_akhada_profile_v1';
const LOGS_KEY = 'desi_akhada_daily_logs_v1';

function parseNum(str) {
  const n = Number(String(str || '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function setRingProgress(circleEl, current, target) {
  if (!circleEl) return;
  const ratio = target > 0 ? Math.min(1, Math.max(0, current / target)) : 0;
  const offset = RING_CIRCUMFERENCE * (1 - ratio);
  circleEl.style.strokeDashoffset = offset.toFixed(2);
}

function getSelectedDateKey() {
  const activeDay = document.querySelector('#weekStrip .active[data-date], #weekStrip [aria-pressed="true"][data-date]');
  if (activeDay?.dataset?.date) return activeDay.dataset.date;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function initHomeShell() {
  const homeView = document.getElementById('homeView');
  const vyayamView = document.getElementById('vyayamView');
  const aharView = document.getElementById('aharView');

  const modeHomeBtn = document.getElementById('modeHomeBtn');
  const modeVyayamBtn = document.getElementById('modeVyayamBtn');
  const modeAharBtn = document.getElementById('modeAharBtn');
  const brandHome = document.getElementById('brandHome');

  const toggleWeekStripBtn = document.getElementById('toggleWeekStripBtn');
  const weekStripWrap = document.getElementById('weekStripWrap');

  const homeGenderBadge = document.getElementById('homeGenderBadge');
  const physiqueStageHost = document.getElementById('physiqueStageHost');
  const homeStreakMirror = document.getElementById('homeStreakMirror');

  const homeKcalArc = document.getElementById('homeKcalArc');
  const homeKcalVal = document.getElementById('homeKcalVal');
  const homeKcalSub = document.getElementById('homeKcalSub');

  const homeProArc = document.getElementById('homeProArc');
  const homeProVal = document.getElementById('homeProVal');
  const homeProSub = document.getElementById('homeProSub');

  const homeWaterArc = document.getElementById('homeWaterArc');
  const homeWaterVal = document.getElementById('homeWaterVal');
  const homeWaterSub = document.getElementById('homeWaterSub');
  const homeWaterQuickSub = document.getElementById('homeWaterQuickSub');

  const homeSetsCount = document.getElementById('homeSetsCount');
  const homeMealsCount = document.getElementById('homeMealsCount');
  const homeKcalLeft = document.getElementById('homeKcalLeft');

  const homeQuickWorkoutBtn = document.getElementById('homeQuickWorkoutBtn');
  const homeQuickMealBtn = document.getElementById('homeQuickMealBtn');
  const homeOpenVyayamBtn = document.getElementById('homeOpenVyayamBtn');
  const homeOpenAharBtn = document.getElementById('homeOpenAharBtn');

  if (!homeView || !modeHomeBtn) return;

  // ==================== 1. CLEAN 3-TAB VIEW MANAGER ====================
  let currentView = 'home';

  function applyView(viewName) {
    currentView = viewName;
    document.body.dataset.view = viewName;

    homeView.hidden = viewName !== 'home';
    if (vyayamView) vyayamView.hidden = viewName !== 'vyayam';
    if (aharView) aharView.hidden = viewName !== 'ahar';

    homeView.classList.toggle('active-view', viewName === 'home');
    vyayamView?.classList.toggle('active-view', viewName === 'vyayam');
    aharView?.classList.toggle('active-view', viewName === 'ahar');

    const tabs = [
      { btn: modeHomeBtn, name: 'home' },
      { btn: modeVyayamBtn, name: 'vyayam' },
      { btn: modeAharBtn, name: 'ahar' }
    ];
    for (const t of tabs) {
      if (!t.btn) continue;
      const isActive = t.name === viewName;
      t.btn.classList.toggle('active', isActive);
      t.btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    }

    if (viewName === 'home') {
      refreshHomeMetrics();
    }
  }

  modeHomeBtn.addEventListener('click', () => applyView('home'));

  modeVyayamBtn?.addEventListener('click', () => {
    applyView('vyayam');
    // Re-confirm after any legacy transition timer inside app.js
    setTimeout(() => {
      if (currentView === 'vyayam') applyView('vyayam');
    }, 350);
  });

  modeAharBtn?.addEventListener('click', () => {
    applyView('ahar');
    setTimeout(() => {
      if (currentView === 'ahar') applyView('ahar');
    }, 350);
  });

  brandHome?.addEventListener('click', (e) => {
    e.preventDefault();
    applyView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Prevent legacy timers in app.js from accidentally unhiding Vyayam/Ahar while on Home
  const viewGuard = new MutationObserver(() => {
    if (currentView === 'home') {
      if (vyayamView && !vyayamView.hidden) vyayamView.hidden = true;
      if (aharView && !aharView.hidden) aharView.hidden = true;
    }
  });
  if (vyayamView) viewGuard.observe(vyayamView, { attributes: true, attributeFilter: ['hidden'] });
  if (aharView) viewGuard.observe(aharView, { attributes: true, attributeFilter: ['hidden'] });

  // ==================== 2. COLLAPSIBLE WEEK STRIP ====================
  toggleWeekStripBtn?.addEventListener('click', () => {
    if (!weekStripWrap) return;
    const willOpen = weekStripWrap.hidden;
    weekStripWrap.hidden = !willOpen;
    toggleWeekStripBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });

  // ==================== 3. HOME QUICK-ACTION SHORTCUTS ====================
  homeQuickWorkoutBtn?.addEventListener('click', () => {
    document.getElementById('openQuickLogBtn')?.click();
  });

  homeQuickMealBtn?.addEventListener('click', () => {
    document.getElementById('openFoodExplorerBtn')?.click();
  });

  homeOpenVyayamBtn?.addEventListener('click', () => {
    modeVyayamBtn?.click();
  });

  homeOpenAharBtn?.addEventListener('click', () => {
    modeAharBtn?.click();
  });

  // ==================== 4. GENDER MODEL BADGE (FOR PHASE 2 3D STAGE) ====================
  let genderOverride = null;

  function resolveGender() {
    if (genderOverride) return genderOverride;
    const profile = readJsonStorage(PROFILE_KEY, {});
    const raw = String(profile?.gender || profile?.sex || 'male').toLowerCase();
    return raw.startsWith('f') ? 'female' : 'male';
  }

  function renderGenderBadge() {
    const gender = resolveGender();
    if (homeGenderBadge) {
      homeGenderBadge.textContent = gender === 'female' ? 'Female Model' : 'Male Model';
    }
    if (physiqueStageHost) {
      physiqueStageHost.dataset.gender = gender;
    }
  }

  // Clicking the badge lets you preview Male / Female models directly on the Home stage
  if (homeGenderBadge) {
    homeGenderBadge.style.cursor = 'pointer';
    homeGenderBadge.title = 'Click to switch Male / Female 3D preview';
    homeGenderBadge.addEventListener('click', () => {
      const next = resolveGender() === 'female' ? 'male' : 'female';
      genderOverride = next;
      renderGenderBadge();
      window.dispatchEvent(new CustomEvent('swasthya:gender-preview', { detail: { gender: next } }));
    });
  }

  // ==================== 5. LIVE DAILY RINGS & PULSE MIRROR ====================
  function extractCaloriesAndProtein() {
    const profile = readJsonStorage(PROFILE_KEY, {});
    const allLogs = readJsonStorage(LOGS_KEY, {});
    const dateKey = getSelectedDateKey();
    const dayLog = allLogs?.[dateKey] || {};

    let kcal = 0;
    let kcalTarget = Number(profile?.targetCalories || profile?.calorieTarget || profile?.kcalTarget || 2400);
    let protein = 0;
    let proteinTarget = Number(profile?.targetProtein || profile?.proteinTarget || profile?.proteinGoal || 150);
    let mealsCount = 0;
    let setsCount = 0;

    // 1. Read structured day log if present
    const mealsList = Array.isArray(dayLog.meals)
      ? dayLog.meals
      : Array.isArray(dayLog.ahar)
        ? dayLog.ahar
        : [];

    if (mealsList.length) {
      mealsCount = mealsList.length;
      for (const m of mealsList) {
        kcal += Number(m?.kcal ?? m?.calories ?? 0);
        protein += Number(m?.protein ?? 0);
      }
    }

    const workoutsList = Array.isArray(dayLog.workouts)
      ? dayLog.workouts
      : Array.isArray(dayLog.vyayam)
        ? dayLog.vyayam
        : [];

    if (workoutsList.length) {
      for (const w of workoutsList) {
        setsCount += Number(w?.sets ?? 1);
      }
    }

    // 2. Cross-check against live DOM calculated by app.js (always respects TDEE formulas)
    const ahProgressText = document.getElementById('ahProgressPanel')?.textContent || '';
    const kcalPair = ahProgressText.match(/([\d,]+)\s*\/\s*([\d,]+)\s*kcal/i);
    if (kcalPair) {
      kcal = parseNum(kcalPair[1]);
      kcalTarget = parseNum(kcalPair[2]) || kcalTarget;
    }

    const ahMacroText = document.getElementById('ahMacroPills')?.textContent || '';
    const proPair = ahMacroText.match(/protein[^0-9]*([\d.]+)\s*g?\s*\/\s*([\d.]+)\s*g/i);
    if (proPair) {
      protein = Math.round(parseNum(proPair[1]));
      proteinTarget = Math.round(parseNum(proPair[2])) || proteinTarget;
    } else {
      const proSingle = ahMacroText.match(/protein[^0-9]*([\d.]+)\s*g/i);
      if (proSingle && protein === 0) {
        protein = Math.round(parseNum(proSingle[1]));
      }
    }

    // Sets fallback from Vyayam KPIs
    if (setsCount === 0) {
      const vyKpiText = document.getElementById('vyTodayKpis')?.textContent || '';
      const setsMatch = vyKpiText.match(/([\d,]+)\s*(?:total\s*)?sets/i);
      if (setsMatch) setsCount = parseNum(setsMatch[1]);
    }

    // Water from live hydration readout
    const waterText = document.getElementById('vyWaterText')?.textContent || '0 / 3000 ml';
    const waterPair = waterText.match(/([\d,]+)\s*\/\s*([\d,]+)\s*ml/i);
    const waterMl = waterPair ? parseNum(waterPair[1]) : 0;
    const waterTargetMl = waterPair ? parseNum(waterPair[2]) || 3000 : 3000;

    // Remaining calories
    const remainingText = document.getElementById('ahRemainingPill')?.textContent || '';
    let kcalLeft = Math.max(0, Math.round(kcalTarget - kcal));
    const remMatch = remainingText.match(/([\d,]+)\s*kcal\s*left/i);
    if (remMatch) kcalLeft = parseNum(remMatch[1]);

    return {
      kcal: Math.round(kcal),
      kcalTarget: Math.round(kcalTarget),
      protein: Math.round(protein),
      proteinTarget: Math.round(proteinTarget),
      waterMl,
      waterTargetMl,
      mealsCount,
      setsCount,
      kcalLeft
    };
  }

  function refreshHomeMetrics() {
    renderGenderBadge();

    const streakSrc = document.getElementById('vyStreakPill');
    if (streakSrc && homeStreakMirror) {
      homeStreakMirror.textContent = streakSrc.textContent.trim() || '0d Streak';
    }

    const m = extractCaloriesAndProtein();

    if (homeKcalVal) homeKcalVal.textContent = m.kcal.toLocaleString('en-IN');
    if (homeKcalSub) homeKcalSub.textContent = `/ ${m.kcalTarget.toLocaleString('en-IN')} kcal`;
    setRingProgress(homeKcalArc, m.kcal, m.kcalTarget);

    if (homeProVal) homeProVal.textContent = `${m.protein}g`;
    if (homeProSub) homeProSub.textContent = `/ ${m.proteinTarget}g`;
    setRingProgress(homeProArc, m.protein, m.proteinTarget);

    const waterLiters = (m.waterMl / 1000).toFixed(1).replace(/\.0$/, '');
    const targetLiters = (m.waterTargetMl / 1000).toFixed(1);
    if (homeWaterVal) homeWaterVal.textContent = `${waterLiters}L`;
    if (homeWaterSub) homeWaterSub.textContent = `/ ${targetLiters}L`;
    if (homeWaterQuickSub) homeWaterQuickSub.textContent = `${m.waterMl} / ${m.waterTargetMl} ml today`;
    setRingProgress(homeWaterArc, m.waterMl, m.waterTargetMl);

    if (homeSetsCount) homeSetsCount.textContent = String(m.setsCount);
    if (homeMealsCount) homeMealsCount.textContent = String(m.mealsCount);
    if (homeKcalLeft) homeKcalLeft.textContent = m.kcalLeft.toLocaleString('en-IN');
  }

  // Watch Swasthya's existing dashboard elements so Home stays synced automatically
  let refreshTimer = null;
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(refreshHomeMetrics, 60);
  }

  const syncObserver = new MutationObserver(scheduleRefresh);
  const watchIds = [
    'vyStreakPill',
    'vyTodayKpis',
    'vyWaterText',
    'vyLogList',
    'ahProgressPanel',
    'ahMacroPills',
    'ahRemainingPill',
    'ahMealSlotsList',
    'todayDateSub'
  ];

  for (const id of watchIds) {
    const el = document.getElementById(id);
    if (el) {
      syncObserver.observe(el, { childList: true, subtree: true, characterData: true });
    }
  }

  // Start cleanly on the Home tab after app.js finishes initial render
  requestAnimationFrame(() => {
    applyView('home');
    refreshHomeMetrics();
  });

  return {
    goToView: applyView,
    refreshHomeMetrics
  };
}