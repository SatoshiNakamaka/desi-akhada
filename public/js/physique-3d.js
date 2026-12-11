// Swasthya Shareera — Interactive 3D Revolving Physique (Three.js)
// Auto-loads public/models/{male|female}-physique.glb if present; otherwise renders
// a sculpted minimalist athletic physique with 14 clickable muscle groups.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MUSCLE_ATLAS, resolveMuscleId, getWeeklyMuscleStats } from './muscle-data.js';

const PROFILE_KEY = 'desi_akhada_profile_v1';

function getProfileGender() {
  try {
    const prof = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
    const raw = String(prof?.gender || prof?.sex || 'male').toLowerCase();
    return raw.startsWith('f') ? 'female' : 'male';
  } catch {
    return 'male';
  }
}

function getThemePalette() {
  const dark = document.documentElement.dataset.theme === 'dark';
  if (dark) {
    return {
      baseColor: 0x2c2825,
      muscleColor: 0x3b3531,
      hoverColor: 0xf06529,
      selectColor: 0xfb923c,
      hoverEmissive: 0x7c2d12,
      selectEmissive: 0x9a3412,
      pedestalColor: 0xf06529,
      keyLight: 0xfff3e0,
      rimLight: 0xf06529,
      fillLight: 0x7c8aa6,
      ambientIntensity: 0.78
    };
  }
  return {
    baseColor: 0xe3dbd1,
    muscleColor: 0xd4c8ba,
    hoverColor: 0xd9531e,
    selectColor: 0xb83f12,
    hoverEmissive: 0x5c1d07,
    selectEmissive: 0x7c2d12,
    pedestalColor: 0xd9531e,
    keyLight: 0xfffaf0,
    rimLight: 0xea580c,
    fillLight: 0xbad0e6,
    ambientIntensity: 0.92
  };
}

// Sculpted procedural athletic physique (male & female proportions) with 14 clickable muscle groups
function buildSculptedPhysique(gender, palette) {
  const isFemale = gender === 'female';
  const root = new THREE.Group();
  const muscleMeshes = [];
  const allMaterials = [];

  const baseMat = new THREE.MeshStandardMaterial({
    color: palette.baseColor,
    roughness: 0.62,
    metalness: 0.06
  });
  allMaterials.push(baseMat);

  // Separate material per muscle group so hovering/selecting highlights both left & right sides cleanly
  const muscleMatMap = new Map();
  function getMuscleMaterial(muscleId) {
    if (!muscleMatMap.has(muscleId)) {
      const m = new THREE.MeshStandardMaterial({
        color: palette.muscleColor,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.52,
        metalness: 0.08
      });
      muscleMatMap.set(muscleId, m);
      allMaterials.push(m);
    }
    return muscleMatMap.get(muscleId);
  }

  function addPart(geom, { pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0], muscleId = null }) {
    const mat = muscleId ? getMuscleMaterial(muscleId) : baseMat;
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    if (muscleId) {
      mesh.userData.muscleId = muscleId;
      muscleMeshes.push(mesh);
    }
    root.add(mesh);
    return mesh;
  }

  function addMirror(geom, opts) {
    const [x, y, z] = opts.pos;
    const [rx, ry, rz] = opts.rot || [0, 0, 0];
    addPart(geom, { ...opts, pos: [x, y, z], rot: [rx, ry, rz] });
    addPart(geom, { ...opts, pos: [-x, y, z], rot: [rx, -ry, -rz] });
  }

  const sphere = new THREE.SphereGeometry(1, 28, 22);
  const capsule = new THREE.CapsuleGeometry(1, 1.2, 12, 22);

  // Proportion factors
  const shW = isFemale ? 0.25 : 0.305;   // Shoulder width
  const chestW = isFemale ? 0.175 : 0.21;
  const waistW = isFemale ? 0.145 : 0.175;
  const hipW = isFemale ? 0.195 : 0.165;
  const legX = isFemale ? 0.125 : 0.12;
  const armS = isFemale ? 0.82 : 1.0;

  // ==================== BASE STRUCTURAL CORE (NON-CLICKABLE) ====================
  // Head & Neck
  addPart(sphere, { pos: [0, 1.66, 0.01], scale: [0.115, 0.145, 0.125] });
  addPart(new THREE.CylinderGeometry(0.056, 0.068, 0.14, 20), { pos: [0, 1.49, -0.005] });

  // Inner ribcage & pelvis armature (gives seamless silhouette between muscle groups)
  addPart(sphere, { pos: [0, 1.22, -0.01], scale: [chestW * 0.98, 0.23, 0.135] });
  addPart(sphere, { pos: [0, 0.94, 0], scale: [waistW * 0.92, 0.16, 0.11] });
  addPart(sphere, { pos: [0, 0.78, -0.01], scale: [hipW * 0.98, 0.13, 0.125] });

  // Knees, Ankles, Feet & Hands
  addMirror(sphere, { pos: [legX, 0.35, 0.015], scale: [0.062, 0.065, 0.065] });
  addMirror(sphere, { pos: [legX, 0.04, 0.055], scale: [0.052, 0.036, 0.115] });
  addMirror(sphere, { pos: [shW + 0.105, 0.72, 0.03], scale: [0.038 * armS, 0.068 * armS, 0.045 * armS], rot: [0, 0, -0.06] });

  // ==================== 14 CLICKABLE MUSCLE GROUPS ====================
  // 1. Chest (Pectorals)
  addMirror(sphere, {
    muscleId: 'chest',
    pos: [isFemale ? 0.088 : 0.102, isFemale ? 1.255 : 1.275, isFemale ? 0.118 : 0.112],
    scale: isFemale ? [0.088, 0.078, 0.068] : [0.112, 0.086, 0.062],
    rot: [0.12, 0.24, -0.08]
  });

  // 2. Shoulders (Deltoids)
  addMirror(sphere, {
    muscleId: 'shoulders',
    pos: [shW, 1.335, 0.0],
    scale: [0.084 * armS, 0.095 * armS, 0.086 * armS],
    rot: [0, 0, -0.22]
  });

  // 3. Upper Back & Traps
  addMirror(capsule, {
    muscleId: 'traps',
    pos: [0.095, 1.41, -0.045],
    scale: [0.055, 0.085, 0.052],
    rot: [0.18, 0, 0.92]
  });
  addPart(sphere, {
    muscleId: 'traps',
    pos: [0, 1.34, -0.105],
    scale: [isFemale ? 0.11 : 0.14, 0.105, 0.055]
  });

  // 4. Lats (Back Width)
  addMirror(sphere, {
    muscleId: 'lats',
    pos: [isFemale ? 0.135 : 0.168, 1.18, -0.075],
    scale: [isFemale ? 0.085 : 0.108, 0.185, 0.075],
    rot: [0.08, -0.42, 0.22]
  });

  // 5. Lower Back (Erectors)
  addMirror(capsule, {
    muscleId: 'lower_back',
    pos: [0.056, 0.97, -0.092],
    scale: [0.048, 0.095, 0.044],
    rot: [-0.08, 0, -0.06]
  });

  // 6. Abs (Sculpted Core Segments)
  const abRows = [
    { y: 1.12, s: [0.054, 0.046, 0.036] },
    { y: 1.03, s: [0.052, 0.045, 0.036] },
    { y: 0.94, s: [0.048, 0.046, 0.034] }
  ];
  for (const row of abRows) {
    addMirror(sphere, {
      muscleId: 'abs',
      pos: [0.048, row.y, 0.108],
      scale: isFemale ? [row.s[0] * 0.86, row.s[1] * 0.92, row.s[2] * 0.85] : row.s
    });
  }
  // Lower abs
  addPart(sphere, {
    muscleId: 'abs',
    pos: [0, 0.855, 0.1],
    scale: [isFemale ? 0.072 : 0.082, 0.055, 0.038]
  });

  // 7. Obliques (Side Core)
  addMirror(capsule, {
    muscleId: 'obliques',
    pos: [waistW * 0.96, 0.985, 0.025],
    scale: [0.046, 0.095, 0.068],
    rot: [0, 0.25, isFemale ? 0.18 : 0.08]
  });

  // 8. Biceps (Anterior Upper Arm)
  addMirror(capsule, {
    muscleId: 'biceps',
    pos: [shW + 0.052, 1.135, 0.028],
    scale: [0.047 * armS, 0.095, 0.048 * armS],
    rot: [0.05, 0, -0.14]
  });

  // 9. Triceps (Posterior Upper Arm)
  addMirror(capsule, {
    muscleId: 'triceps',
    pos: [shW + 0.054, 1.14, -0.026],
    scale: [0.049 * armS, 0.105, 0.05 * armS],
    rot: [-0.04, 0, -0.14]
  });

  // 10. Forearms
  addMirror(capsule, {
    muscleId: 'forearms',
    pos: [shW + 0.088, 0.895, 0.015],
    scale: [0.042 * armS, 0.108, 0.044 * armS],
    rot: [0.1, 0, -0.11]
  });

  // 11. Glutes
  addMirror(sphere, {
    muscleId: 'glutes',
    pos: [isFemale ? 0.098 : 0.088, 0.74, isFemale ? -0.096 : -0.082],
    scale: isFemale ? [0.108, 0.118, 0.102] : [0.098, 0.105, 0.088],
    rot: [0.1, -0.15, 0]
  });

  // 12. Quads (Anterior Thigh)
  addMirror(capsule, {
    muscleId: 'quads',
    pos: [legX + 0.008, 0.545, 0.036],
    scale: isFemale ? [0.082, 0.155, 0.076] : [0.088, 0.158, 0.082],
    rot: [0.03, 0, 0.04]
  });

  // 13. Hamstrings (Posterior Thigh)
  addMirror(capsule, {
    muscleId: 'hamstrings',
    pos: [legX, 0.54, -0.038],
    scale: isFemale ? [0.076, 0.15, 0.07] : [0.08, 0.152, 0.074],
    rot: [-0.04, 0, 0.03]
  });

  // 14. Calves (Lower Leg)
  addMirror(capsule, {
    muscleId: 'calves',
    pos: [legX, 0.2, -0.022],
    scale: isFemale ? [0.052, 0.122, 0.056] : [0.058, 0.125, 0.062],
    rot: [-0.06, 0, -0.02]
  });

  // Subtle floating architectural pedestal ring beneath feet
  const ringGeo = new THREE.TorusGeometry(0.46, 0.008, 12, 64);
  const ringMat = new THREE.MeshStandardMaterial({
    color: palette.pedestalColor,
    emissive: palette.pedestalColor,
    emissiveIntensity: 0.25,
    roughness: 0.4,
    transparent: true,
    opacity: 0.55
  });
  allMaterials.push(ringMat);
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.005;
  root.add(ringMesh);

  // Center vertically around Y = 0 for smooth camera framing
  root.position.y = -0.9;

  return { root, muscleMeshes, muscleMatMap, baseMat, ringMat, allMaterials };
}

// Attempts to load optional Blender .glb from public/models/{gender}-physique.glb
// Safely checks content-type so Cloudflare SPA HTML fallbacks never crash GLTFLoader
async function tryLoadCustomGlb(gender, palette) {
  const url = `./models/${gender}-physique.glb`;
  try {
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html') || ct.includes('application/json')) return null;

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength < 64) return null;

    const loader = new GLTFLoader();
    const gltf = await new Promise((resolve, reject) => {
      loader.parse(buffer, '', resolve, reject);
    });

    const root = gltf.scene;
    const muscleMeshes = [];
    const muscleMatMap = new Map();
    const allMaterials = [];

    const baseMat = new THREE.MeshStandardMaterial({
      color: palette.baseColor,
      roughness: 0.6,
      metalness: 0.06
    });
    allMaterials.push(baseMat);

    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const muscleId = resolveMuscleId(obj.name) || resolveMuscleId(obj.parent?.name);
      if (muscleId) {
        if (!muscleMatMap.has(muscleId)) {
          const mat = new THREE.MeshStandardMaterial({
            color: palette.muscleColor,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.52,
            metalness: 0.08
          });
          muscleMatMap.set(muscleId, mat);
          allMaterials.push(mat);
        }
        obj.material = muscleMatMap.get(muscleId);
        obj.userData.muscleId = muscleId;
        muscleMeshes.push(obj);
      } else {
        obj.material = baseMat;
      }
    });

    // Normalize scale & center to height ~1.8 units
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.y, 0.001);
    const scale = 1.78 / maxDim;
    root.scale.setScalar(scale);
    root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    return { root, muscleMeshes, muscleMatMap, baseMat, ringMat: null, allMaterials };
  } catch {
    return null;
  }
}

function createMuscleInspectorSheet() {
  const existing = document.getElementById('muscleInspectorSheet');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.id = 'muscleInspectorSheet';
  backdrop.setAttribute('aria-hidden', 'true');

  backdrop.innerHTML = `
    <div class="focus-sheet sheet-muscle" role="dialog" aria-modal="true" aria-label="Muscle Details">
      <div class="sheet-grab" aria-hidden="true"></div>
      <div class="sheet-head">
        <div>
          <span class="angle-badge" id="miDesiName">Shareera • Muscle</span>
          <h2 class="sheet-title" id="miTitle">Muscle Group</h2>
        </div>
        <button type="button" class="sb-close-btn" id="miCloseBtn" aria-label="Close">✕</button>
      </div>
      <div class="sheet-body">
        <div class="muscle-meta-grid">
          <div class="muscle-stat-box">
            <strong id="miWeeklySets">0</strong>
            <span>Sets (7 Days)</span>
          </div>
          <div class="muscle-stat-box">
            <strong id="miWeeklyTarget">10–16</strong>
            <span>Weekly Target</span>
          </div>
          <div class="muscle-stat-box">
            <strong id="miLastTrained">—</strong>
            <span>Last Trained</span>
          </div>
        </div>

        <div class="muscle-info-block">
          <h4>Primary Function</h4>
          <p id="miRole"></p>
        </div>

        <div class="muscle-info-block">
          <h4>Key Form Cue</h4>
          <p id="miCue"></p>
        </div>

        <div class="muscle-info-block">
          <h4>Top Movements (Tap to Quick Log)</h4>
          <div class="muscle-ex-chips" id="miExerciseChips"></div>
        </div>

        <div class="muscle-popup-actions">
          <button type="button" class="btn btn-primary" id="miQuickLogBtn">+ Log Set</button>
          <button type="button" class="btn btn-ghost" id="miBrowseBtn">Exercise Library</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  return backdrop;
}

export function initPhysique3D() {
  const mount = document.getElementById('physiqueCanvasMount');
  const stageHost = document.getElementById('physiqueStageHost');
  const placeholder = document.getElementById('physiquePlaceholder');
  const stageTop = stageHost?.querySelector('.physique-stage-top');
  const homeView = document.getElementById('homeView');

  if (!mount || !stageHost) return;

  // Hide placeholder once WebGL boots
  if (placeholder) placeholder.hidden = true;

  // Add subtle Pause / Spin toggle next to the Male/Female badge
  const genderBadge = document.getElementById('homeGenderBadge');
  let spinToggleBtn = document.getElementById('physiqueSpinToggleBtn');
  if (!spinToggleBtn && stageTop) {
    const controlsWrap = document.createElement('div');
    controlsWrap.className = 'physique-stage-controls';

    spinToggleBtn = document.createElement('button');
    spinToggleBtn.type = 'button';
    spinToggleBtn.id = 'physiqueSpinToggleBtn';
    spinToggleBtn.className = 'stage-mini-btn';
    spinToggleBtn.textContent = 'Pause';
    spinToggleBtn.title = 'Pause or resume turntable rotation';

    controlsWrap.appendChild(spinToggleBtn);
    if (genderBadge) {
      stageTop.insertBefore(controlsWrap, genderBadge);
      controlsWrap.appendChild(genderBadge);
    } else {
      stageTop.appendChild(controlsWrap);
    }
  }

  // Hover floating label inside the 3D stage
  const hoverChip = document.createElement('div');
  hoverChip.className = 'physique-hover-chip';
  mount.appendChild(hoverChip);

  // Muscle Popup Sheet
  const sheet = createMuscleInspectorSheet();
  const miDesiName = sheet.querySelector('#miDesiName');
  const miTitle = sheet.querySelector('#miTitle');
  const miWeeklySets = sheet.querySelector('#miWeeklySets');
  const miWeeklyTarget = sheet.querySelector('#miWeeklyTarget');
  const miLastTrained = sheet.querySelector('#miLastTrained');
  const miRole = sheet.querySelector('#miRole');
  const miCue = sheet.querySelector('#miCue');
  const miExerciseChips = sheet.querySelector('#miExerciseChips');
  const miQuickLogBtn = sheet.querySelector('#miQuickLogBtn');
  const miBrowseBtn = sheet.querySelector('#miBrowseBtn');
  const miCloseBtn = sheet.querySelector('#miCloseBtn');

  // ==================== THREE.JS SCENE SETUP ====================
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    if (placeholder) placeholder.hidden = false;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0, 0.16, 3.35);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.32;
  controls.maxPolarAngle = Math.PI * 0.66;
  controls.target.set(0, 0.02, 0);

  // Studio 3-Point Lighting (Warm Key + Cool Fill + Saffron Rim)
  let palette = getThemePalette();
  const ambientLight = new THREE.AmbientLight(0xffffff, palette.ambientIntensity);
  const keyLight = new THREE.DirectionalLight(palette.keyLight, 1.45);
  keyLight.position.set(2.4, 3.6, 3.2);

  const fillLight = new THREE.DirectionalLight(palette.fillLight, 0.65);
  fillLight.position.set(-2.8, 1.4, 2.0);

  const rimLight = new THREE.DirectionalLight(palette.rimLight, 1.15);
  rimLight.position.set(-1.6, 2.2, -3.2);

  scene.add(ambientLight, keyLight, fillLight, rimLight);

  const turntable = new THREE.Group();
  scene.add(turntable);

  // State
  let activeRig = null;
  let currentGender = stageHost.dataset.gender || getProfileGender();
  let hoveredMuscleId = null;
  let selectedMuscleId = null;
  let userPausedSpin = false;
  let isDragging = false;
  let isPopupOpen = false;
  let activeMuscleObj = null;

  function disposeActiveRig() {
    if (!activeRig) return;
    turntable.remove(activeRig.root);
    activeRig.root.traverse((obj) => {
      if (obj.isMesh && obj.geometry) obj.geometry.dispose();
    });
    for (const mat of activeRig.allMaterials || []) {
      mat?.dispose?.();
    }
    activeRig = null;
  }

  function applyHighlightColors() {
    if (!activeRig) return;
    palette = getThemePalette();

    if (activeRig.baseMat) activeRig.baseMat.color.setHex(palette.baseColor);
    if (activeRig.ringMat) {
      activeRig.ringMat.color.setHex(palette.pedestalColor);
      activeRig.ringMat.emissive.setHex(palette.pedestalColor);
    }

    for (const [mId, mat] of activeRig.muscleMatMap.entries()) {
      if (mId === selectedMuscleId) {
        mat.color.setHex(palette.selectColor);
        mat.emissive.setHex(palette.selectEmissive);
        mat.emissiveIntensity = 0.55;
      } else if (mId === hoveredMuscleId) {
        mat.color.setHex(palette.hoverColor);
        mat.emissive.setHex(palette.hoverEmissive);
        mat.emissiveIntensity = 0.42;
      } else {
        mat.color.setHex(palette.muscleColor);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    }

    ambientLight.intensity = palette.ambientIntensity;
    keyLight.color.setHex(palette.keyLight);
    fillLight.color.setHex(palette.fillLight);
    rimLight.color.setHex(palette.rimLight);
  }

  async function loadPhysique(gender) {
    currentGender = gender === 'female' ? 'female' : 'male';
    palette = getThemePalette();
    hoveredMuscleId = null;
    hoverChip.classList.remove('visible');

    const customGlb = await tryLoadCustomGlb(currentGender, palette);
    disposeActiveRig();

    activeRig = customGlb || buildSculptedPhysique(currentGender, palette);
    turntable.add(activeRig.root);
    applyHighlightColors();
  }

  // ==================== MUSCLE POPUP CONTROLLER ====================
  function openQuickLogWithExercise(exName) {
    closeMuscleSheet();
    document.getElementById('openQuickLogBtn')?.click();
    setTimeout(() => {
      const input = document.getElementById('vyExNameInput');
      if (input) {
        input.value = exName;
        input.focus();
      }
    }, 80);
  }

  function openMuscleSheet(muscleId) {
    const muscle = MUSCLE_ATLAS[muscleId];
    if (!muscle) return;

    activeMuscleObj = muscle;
    selectedMuscleId = muscleId;
    isPopupOpen = true;
    applyHighlightColors();

    const stats = getWeeklyMuscleStats(muscleId);
    let lastLabel = 'Not yet';
    if (stats.lastTrainedDaysAgo === 0) lastLabel = 'Today';
    else if (stats.lastTrainedDaysAgo === 1) lastLabel = 'Yesterday';
    else if (stats.lastTrainedDaysAgo !== null) lastLabel = `${stats.lastTrainedDaysAgo}d ago`;

    miDesiName.textContent = muscle.desiName;
    miTitle.textContent = muscle.name;
    miWeeklySets.textContent = String(stats.sets);
    miWeeklyTarget.textContent = muscle.weeklyTarget;
    miLastTrained.textContent = lastLabel;
    miRole.textContent = muscle.role;
    miCue.textContent = muscle.cue;

    miExerciseChips.innerHTML = '';
    for (const ex of muscle.topExercises) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'muscle-ex-chip';
      chip.textContent = ex;
      chip.addEventListener('click', () => openQuickLogWithExercise(ex));
      miExerciseChips.appendChild(chip);
    }

    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
  }

  function closeMuscleSheet() {
    isPopupOpen = false;
    selectedMuscleId = null;
    applyHighlightColors();
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.sheet-backdrop.open')) {
      document.body.classList.remove('sheet-open');
    }
  }

  miCloseBtn.addEventListener('click', closeMuscleSheet);
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) closeMuscleSheet();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet.classList.contains('open')) {
      closeMuscleSheet();
    }
  });

  miQuickLogBtn.addEventListener('click', () => {
    if (!activeMuscleObj) return;
    openQuickLogWithExercise(activeMuscleObj.topExercises[0] || activeMuscleObj.name);
  });

  miBrowseBtn.addEventListener('click', () => {
    const query = activeMuscleObj?.searchQuery || '';
    closeMuscleSheet();
    document.getElementById('openExercisePickerBtn')?.click();
    setTimeout(() => {
      const search = document.getElementById('searchInput');
      if (search && query) {
        search.value = query;
        search.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 90);
  });

  // ==================== RAYCASTING (HOVER & TAP) ====================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  function hitTestMuscle(clientX, clientY) {
    if (!activeRig || !activeRig.muscleMeshes.length) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(activeRig.muscleMeshes, false);
    if (!hits.length) return null;
    return hits[0].object?.userData?.muscleId || null;
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || isDragging) return;
    const hitId = hitTestMuscle(e.clientX, e.clientY);
    if (hitId !== hoveredMuscleId) {
      hoveredMuscleId = hitId;
      applyHighlightColors();
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      if (hitId && MUSCLE_ATLAS[hitId]) {
        const m = MUSCLE_ATLAS[hitId];
        hoverChip.textContent = `${m.name} • Tap for details`;
        hoverChip.classList.add('visible');
      } else {
        hoverChip.classList.remove('visible');
      }
    }
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    if (hoveredMuscleId) {
      hoveredMuscleId = null;
      applyHighlightColors();
    }
    hoverChip.classList.remove('visible');
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;

    // Ignore drags (user was orbiting the body, not tapping a muscle)
    if (Math.hypot(dx, dy) > 7) return;

    const hitId = hitTestMuscle(e.clientX, e.clientY);
    if (hitId) {
      openMuscleSheet(hitId);
    }
  });

  controls.addEventListener('start', () => {
    isDragging = true;
    hoverChip.classList.remove('visible');
  });
  controls.addEventListener('end', () => {
    isDragging = false;
  });

  // Pause / Spin button
  spinToggleBtn?.addEventListener('click', () => {
    userPausedSpin = !userPausedSpin;
    spinToggleBtn.textContent = userPausedSpin ? 'Spin' : 'Pause';
  });

  // React to Male / Female badge switcher & Profile gender updates
  window.addEventListener('swasthya:gender-preview', (e) => {
    const nextGender = e.detail?.gender;
    if (nextGender && nextGender !== currentGender) {
      loadPhysique(nextGender);
    }
  });

  // React to Light / Dark theme toggle live
  const themeObserver = new MutationObserver(() => applyHighlightColors());
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  // Responsive canvas sizing
  function syncSize() {
    const w = mount.clientWidth || 380;
    const h = mount.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(syncSize);
  ro.observe(mount);
  syncSize();

  // Animation loop (auto-skips GPU work when Home tab or browser tab is hidden)
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (document.hidden || (homeView && homeView.hidden)) return;

    if (!userPausedSpin && !isDragging && !hoveredMuscleId && !isPopupOpen) {
      turntable.rotation.y += dt * 0.42;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  loadPhysique(currentGender);
  requestAnimationFrame(animate);

  return {
    setGender: loadPhysique,
    openMuscle: openMuscleSheet
  };
}