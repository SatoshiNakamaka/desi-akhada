// Swasthya Shareera Muscle Atlas Data & Weekly Volume Engine
// Maps procedural groups, Blender .glb mesh names, and single-mesh 3D zones to live 7-day logs.

const LOGS_KEYS = ['swasthya_daily_logs_v1', 'desi_akhada_daily_logs_v1'];

export const MUSCLE_ATLAS = {
  chest: {
    id: 'chest',
    name: 'Chest (Pectorals)',
    desiName: 'Vakshah • Upper Push',
    region: 'Upper Body',
    role: 'Horizontal pushing, arm adduction, and shoulder stability.',
    cue: 'Retract shoulder blades slightly, lower with control, and drive elbows inward on the press.',
    tempo: '3-1-X',
    commonFault: 'Flaring elbows to 90° or bouncing the weight off the sternum.',
    targetMin: 10,
    targetMax: 16,
    weeklyTarget: '10–16 sets',
    searchQuery: 'push',
    topExercises: ['Flat Dumbbell Press', 'Incline Press', 'Sadharan Dand (Push-Up)', 'Chest Dips'],
    logKeywords: ['chest', 'pec', 'bench', 'push-up', 'pushup', 'dand', 'fly', 'dip', 'incline', 'press']
  },
  shoulders: {
    id: 'shoulders',
    name: 'Shoulders (Deltoids)',
    desiName: 'Skandha • Overhead & Lateral',
    region: 'Upper Body',
    role: 'Overhead pressing, lateral arm elevation, and 3D shoulder cap width.',
    cue: 'Lead with the elbows on lateral raises and stop just below ear height with smooth control.',
    tempo: '3-0-X',
    commonFault: 'Shrugging traps upward or swinging the torso to clear heavy dumbbells.',
    targetMin: 10,
    targetMax: 16,
    weeklyTarget: '10–16 sets',
    searchQuery: 'shoulder',
    topExercises: ['Overhead Dumbbell Press', 'Lateral Raise', 'Reverse Pec Fly', 'Pike Dand'],
    logKeywords: ['shoulder', 'delt', 'overhead', 'ohp', 'lateral', 'arnold', 'face pull', 'military', 'pike', 'reverse pec', 'gada']
  },
  traps: {
    id: 'traps',
    name: 'Upper Back & Traps',
    desiName: 'Griva-Prishtha • Posture',
    region: 'Upper Back',
    role: 'Scapular elevation, retraction, and neck/upper-spine armor.',
    cue: 'Pause for a full second at the top of every shrug or row contraction.',
    tempo: '2-1-X',
    commonFault: 'Rolling shoulders in circles or jerking momentum with partial ROM.',
    targetMin: 6,
    targetMax: 12,
    weeklyTarget: '6–12 sets',
    searchQuery: 'row',
    topExercises: ['Dumbbell Shrugs', 'Chest-Supported Row', 'Face Pulls', 'Farmer Carry'],
    logKeywords: ['trap', 'shrug', 'face pull', 'upright', 'farmer', 'upper back', 'carry']
  },
  lats: {
    id: 'lats',
    name: 'Lats (Back Width)',
    desiName: 'Paksha-Prishtha • Pull',
    region: 'Back',
    role: 'Vertical pulling, shoulder extension, and building V-taper width.',
    cue: 'Drive elbows down toward your back pockets rather than pulling with hands and biceps.',
    tempo: '3-1-X',
    commonFault: 'Cutting the top stretch short or leaning far back on lat pulldowns.',
    targetMin: 12,
    targetMax: 18,
    weeklyTarget: '12–18 sets',
    searchQuery: 'pull',
    topExercises: ['Pull-Ups / Chin-Ups', 'Lat Pulldown', 'Chest-Supported Row', 'Single-Arm Dumbbell Row'],
    logKeywords: ['lat', 'pull-up', 'pullup', 'chin-up', 'chinup', 'pulldown', 'row', 'back', 'pullover']
  },
  lower_back: {
    id: 'lower_back',
    name: 'Lower Back (Erectors)',
    desiName: 'Kati-Prishtha • Spinal Hinge',
    region: 'Posterior Chain',
    role: 'Spinal extension, bracing under load, and athletic hip-hinge power.',
    cue: 'Brace ribs down and hinge at the hips while keeping a neutral spine.',
    tempo: '3-1-X',
    commonFault: 'Hyperextending the lumbar spine at lockout instead of squeezing glutes.',
    targetMin: 4,
    targetMax: 8,
    weeklyTarget: '4–8 sets',
    searchQuery: 'hinge',
    topExercises: ['Romanian Deadlift', 'Back Extension', 'Superman Hold', 'Kettlebell / Mugdar Swing'],
    logKeywords: ['deadlift', 'rdl', 'lower back', 'hyperextension', 'extension', 'superman', 'good morning', 'hinge']
  },
  biceps: {
    id: 'biceps',
    name: 'Biceps',
    desiName: 'Bahu-Agra • Elbow Flexors',
    region: 'Arms',
    role: 'Elbow flexion and forearm supination during pulling movements.',
    cue: 'Pin elbows softly by your ribs, extend fully at the bottom, and control the lowering phase.',
    tempo: '3-1-X',
    commonFault: 'Swinging elbows forward at the top to steal tension from the biceps.',
    targetMin: 8,
    targetMax: 14,
    weeklyTarget: '8–14 sets',
    searchQuery: 'curl',
    topExercises: ['Incline Dumbbell Curl', 'Hammer Curl', 'Barbell / EZ Curl', 'Chin-Up'],
    logKeywords: ['bicep', 'curl', 'chin-up', 'chinup', 'hammer', 'preacher']
  },
  triceps: {
    id: 'triceps',
    name: 'Triceps',
    desiName: 'Bahu-Pascha • Lockout Power',
    region: 'Arms',
    role: 'Elbow extension—makes up roughly two-thirds of upper-arm size.',
    cue: 'Include an overhead stretch movement for the long head and keep upper arms locked in place.',
    tempo: '3-1-X',
    commonFault: 'Letting shoulders roll forward on pushdowns instead of hinging purely at the elbow.',
    targetMin: 8,
    targetMax: 14,
    weeklyTarget: '8–14 sets',
    searchQuery: 'tricep',
    topExercises: ['Overhead Tricep Extension', 'Cable Pushdown', 'Assisted Dips', 'Diamond Dand'],
    logKeywords: ['tricep', 'pushdown', 'skull', 'overhead ext', 'dip', 'diamond', 'kickback', 'close-grip']
  },
  forearms: {
    id: 'forearms',
    name: 'Forearms & Grip',
    desiName: 'Prakoshtha • Grip Strength',
    region: 'Arms',
    role: 'Wrist stability, crush grip, and rotational strength for racket sports and heavy pulls.',
    cue: 'Train both wrist flexion/extension and dead hangs—grip limits heavy rows and carries.',
    tempo: '2-1-X',
    commonFault: 'Using straps on warm-up sets and neglecting direct wrist extension work.',
    targetMin: 4,
    targetMax: 8,
    weeklyTarget: '4–8 sets',
    searchQuery: 'mugdar',
    topExercises: ['Dead Hangs', 'Wrist Curls', 'Reverse Curls', 'Mugdar / Gada Swings'],
    logKeywords: ['forearm', 'wrist', 'grip', 'hang', 'mugdar', 'gada', 'farmer', 'reverse curl']
  },
  abs: {
    id: 'abs',
    name: 'Core & Abs',
    desiName: 'Udara • Trunk Stability',
    region: 'Core',
    role: 'Spinal flexion, anti-extension bracing, and force transfer between legs and torso.',
    cue: 'Curl your pelvis toward your ribs on leg raises and crunches instead of swinging hip flexors.',
    tempo: '2-1-X',
    commonFault: 'Pulling on the neck or flattening the spine without actual rib-to-pelvis flexion.',
    targetMin: 6,
    targetMax: 12,
    weeklyTarget: '6–12 sets',
    searchQuery: 'plank',
    topExercises: ['Hanging Leg Raise', 'Cable Crunch', 'Ab Wheel Rollout', 'Plank Hold'],
    logKeywords: ['ab', 'abs', 'core', 'plank', 'crunch', 'leg raise', 'sit-up', 'situp', 'rollout', 'hollow']
  },
  obliques: {
    id: 'obliques',
    name: 'Obliques (Side Core)',
    desiName: 'Parshva-Udara • Rotation',
    region: 'Core',
    role: 'Rotational power, lateral flexion, and anti-rotation stability during lunges and court cuts.',
    cue: 'Exhale forcefully on rotation and turn from the ribcage rather than swinging your arms.',
    tempo: '2-1-X',
    commonFault: 'Twisting the hips along with the torso, removing oblique tension.',
    targetMin: 4,
    targetMax: 8,
    weeklyTarget: '4–8 sets',
    searchQuery: 'twist',
    topExercises: ['Pallof Press', 'Cable Woodchopper', 'Side Plank', 'Russian Twist'],
    logKeywords: ['oblique', 'side plank', 'pallof', 'woodchop', 'russian twist', 'windshield']
  },
  glutes: {
    id: 'glutes',
    name: 'Glutes',
    desiName: 'Nitamba • Hip Drive',
    region: 'Lower Body',
    role: 'Hip extension, sprint acceleration, jumping power, and lower-back protection.',
    cue: 'Push through mid-foot and heel, tucking the pelvis slightly at lockout without overarching.',
    tempo: '3-1-X',
    commonFault: 'Hyperextending the lower back at the top of hip thrusts instead of posterior pelvic tilt.',
    targetMin: 8,
    targetMax: 14,
    weeklyTarget: '8–14 sets',
    searchQuery: 'lunge',
    topExercises: ['Hip Thrust', 'Bulgarian Split Squat', 'Hip Abductor', 'Romanian Deadlift'],
    logKeywords: ['glute', 'hip thrust', 'hip abductor', 'abductor', 'bridge', 'split squat', 'lunge', 'step-up', 'rdl', 'squat']
  },
  quads: {
    id: 'quads',
    name: 'Quadriceps',
    desiName: 'Uru-Agra • Knee Extension',
    region: 'Lower Body',
    role: 'Knee extension, deep squatting strength, and rapid deceleration.',
    cue: 'Track knees cleanly over toes to full depth, pause briefly in the hole, and drive smoothly up.',
    tempo: '3-1-X',
    commonFault: 'Heels lifting off the floor or cutting depth above parallel to move heavier weight.',
    targetMin: 10,
    targetMax: 16,
    weeklyTarget: '10–16 sets',
    searchQuery: 'squat',
    topExercises: ['Bulgarian Split Squat', 'Barbell / Goblet Squat', 'Sadharan Baithak', 'Leg Press'],
    logKeywords: ['quad', 'squat', 'baithak', 'leg press', 'leg extension', 'lunge', 'hack squat', 'split squat', 'cycling']
  },
  hamstrings: {
    id: 'hamstrings',
    name: 'Hamstrings',
    desiName: 'Uru-Pascha • Posterior Drive',
    region: 'Lower Body',
    role: 'Knee flexion, hip extension, and knee-joint protection during quick sprints.',
    cue: 'Pair one hip-hinge pattern (RDL) with one knee-flexion movement (leg curl) each week.',
    tempo: '3-1-X',
    commonFault: 'Bending the knees too much on RDLs (turning them into squats) or rounding the back.',
    targetMin: 8,
    targetMax: 12,
    weeklyTarget: '8–12 sets',
    searchQuery: 'deadlift',
    topExercises: ['Romanian Deadlift', 'Seated / Lying Leg Curl', 'Nordic Curl', 'Single-Leg RDL'],
    logKeywords: ['hamstring', 'leg curl', 'rdl', 'romanian', 'deadlift', 'nordic', 'good morning']
  },
  calves: {
    id: 'calves',
    name: 'Calves',
    desiName: 'Jangha • Ankle Spring',
    region: 'Lower Body',
    role: 'Ankle plantarflexion, footwork agility, and vertical bounce.',
    cue: 'Hold a 2-second deep stretch at the bottom of every rep so the muscle—not the Achilles tendon—does the work.',
    tempo: '3-2-X',
    commonFault: 'Bouncing rapidly through partial reps without pausing at the bottom stretch.',
    targetMin: 6,
    targetMax: 12,
    weeklyTarget: '6–12 sets',
    searchQuery: 'calf',
    topExercises: ['Standing Calf Raise', 'Seated Calf Raise', 'Single-Leg Step Raise', 'Jump Rope'],
    logKeywords: ['calf', 'calves', 'heel raise', 'tiptoe', 'skipping', 'jump rope', 'badminton', 'running']
  }
};

export const MUSCLE_IDS = Object.keys(MUSCLE_ATLAS);

const MESH_ALIAS_RULES = [
  { id: 'chest', pattern: /chest|pec|pectoral|vaksh/i },
  { id: 'shoulders', pattern: /shoulder|delt|deltoid|skandh/i },
  { id: 'traps', pattern: /trap|trapezius|rhomboid|upper_?back/i },
  { id: 'lats', pattern: /lat|latissimus|teres|mid_?back|wing/i },
  { id: 'lower_back', pattern: /lower_?back|erector|lumbar|spinae/i },
  { id: 'biceps', pattern: /bicep|brachialis/i },
  { id: 'triceps', pattern: /tricep/i },
  { id: 'forearms', pattern: /forearm|brachioradialis|wrist|flexor/i },
  { id: 'obliques', pattern: /oblique|serratus|side_?core/i },
  { id: 'abs', pattern: /abs|abdom|rectus|core|sixpack|stomach/i },
  { id: 'glutes', pattern: /glute|gluteus|butt|hip_?ext/i },
  { id: 'quads', pattern: /quad|vastus|rectus_?femoris|thigh_?front/i },
  { id: 'hamstrings', pattern: /ham|biceps_?femoris|semitend|thigh_?back/i },
  { id: 'calves', pattern: /calf|calves|gastroc|soleus|shin/i }
];

export function resolveMuscleId(rawName) {
  if (!rawName) return null;
  const clean = String(rawName).trim().toLowerCase();
  if (MUSCLE_ATLAS[clean]) return clean;
  for (const rule of MESH_ALIAS_RULES) {
    if (rule.pattern.test(clean)) return rule.id;
  }
  return null;
}

export function matchPrimaryMuscleForExercise(rawText) {
  const clean = String(rawText || '').trim().toLowerCase();
  if (clean.length < 2) return null;
  for (const id of MUSCLE_IDS) {
    if (MUSCLE_ATLAS[id].logKeywords.some((kw) => clean.includes(kw))) {
      return MUSCLE_ATLAS[id];
    }
  }
  return null;
}

function readMergedLogs() {
  const merged = {};
  for (let k = LOGS_KEYS.length - 1; k >= 0; k--) {
    try {
      const parsed = JSON.parse(localStorage.getItem(LOGS_KEYS[k]) || '{}');
      if (parsed && typeof parsed === 'object') {
        Object.assign(merged, parsed);
      }
    } catch {
      // Ignore malformed storage entry
    }
  }
  return merged;
}

function countEntrySets(entry) {
  if (!entry) return 1;
  if (Array.isArray(entry.sets)) {
    return Math.max(1, entry.sets.length);
  }
  const n = Number(entry.sets ?? entry.setCount ?? 1);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 1;
}

function extractDayWorkouts(day) {
  if (!day || typeof day !== 'object') return [];
  if (Array.isArray(day.workouts)) return day.workouts;
  if (Array.isArray(day.vyayam)) return day.vyayam;
  if (Array.isArray(day.exercises)) return day.exercises;
  return [];
}

export function getAllWeeklyMuscleStats() {
  const allLogs = readMergedLogs();
  const byMuscle = {};

  for (const id of MUSCLE_IDS) {
    byMuscle[id] = {
      sets: 0,
      lastTrainedDaysAgo: null,
      status: 'neglected',
      ratio: 0
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const workouts = extractDayWorkouts(allLogs[key]);
    if (!workouts.length) continue;

    for (const w of workouts) {
      const label = [
        w?.exerciseName,
        w?.akhadaName,
        w?.name,
        w?.exercise,
        w?.muscle,
        w?.category,
        w?.notes
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const setCount = countEntrySets(w);

      for (const id of MUSCLE_IDS) {
        const muscle = MUSCLE_ATLAS[id];
        if (muscle.logKeywords.some((kw) => label.includes(kw))) {
          byMuscle[id].sets += setCount;
          if (byMuscle[id].lastTrainedDaysAgo === null) {
            byMuscle[id].lastTrainedDaysAgo = offset;
          }
        }
      }
    }
  }

  let totalSets = 0;
  let trainedCount = 0;
  const undertrained = [];

  for (const id of MUSCLE_IDS) {
    const info = MUSCLE_ATLAS[id];
    const stat = byMuscle[id];
    totalSets += stat.sets;
    stat.ratio = Math.min(1, stat.sets / Math.max(1, info.targetMin));

    if (stat.sets === 0) {
      stat.status = 'neglected';
      undertrained.push(id);
    } else if (stat.sets < info.targetMin) {
      stat.status = 'building';
      trainedCount++;
    } else {
      stat.status = 'optimal';
      trainedCount++;
    }
  }

  return { byMuscle, totalSets, trainedCount, undertrained };
}

export function getWeeklyMuscleStats(muscleId) {
  const all = getAllWeeklyMuscleStats();
  return (
    all.byMuscle[muscleId] || {
      sets: 0,
      lastTrainedDaysAgo: null,
      status: 'neglected',
      ratio: 0
    }
  );
}