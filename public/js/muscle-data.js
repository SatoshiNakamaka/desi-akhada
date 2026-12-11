// Swasthya Shareera Muscle Atlas Data & Weekly Volume Matcher
// Maps both procedural 3D groups and future Blender .glb mesh names to rich anatomy + live logs.

const LOGS_KEY = 'desi_akhada_daily_logs_v1';

export const MUSCLE_ATLAS = {
  chest: {
    id: 'chest',
    name: 'Chest (Pectorals)',
    desiName: 'Vakshah • Upper Push',
    region: 'Upper Body',
    role: 'Horizontal pushing, arm adduction, and shoulder stability.',
    cue: 'Retract shoulder blades slightly, lower with a controlled 3-second eccentric, and drive elbows inward on the press.',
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
    cue: 'Avoid shrugging your traps on lateral raises—lead with the elbows and stop just below ear height with smooth control.',
    weeklyTarget: '10–16 sets',
    searchQuery: 'shoulder',
    topExercises: ['Overhead Dumbbell Press', 'Lateral Raise', 'Rear Delt Fly', 'Pike Dand'],
    logKeywords: ['shoulder', 'delt', 'overhead', 'ohp', 'lateral', 'arnold', 'face pull', 'military', 'pike']
  },
  traps: {
    id: 'traps',
    name: 'Upper Back & Traps',
    desiName: 'Griva-Prishtha • Posture',
    region: 'Upper Back',
    role: 'Scapular elevation, retraction, and neck/upper-spine armor.',
    cue: 'Pause for a full second at the top of every shrug or row contraction instead of jerking heavy weight with momentum.',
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
    role: 'Vertical pulling, shoulder extension, and building the V-taper.',
    cue: 'Drive your elbows down toward your back pockets rather than pulling with your hands and biceps.',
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
    cue: 'Brace your ribs down and hinge at the hips while keeping a neutral spine—never hyperextend at lockout.',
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
    cue: 'Pin your elbows softly by your ribs, fully extend at the bottom, and resist the lowering phase slowly.',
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
    cue: 'Include an overhead stretch movement to load the long head, and keep upper arms stationary through each rep.',
    weeklyTarget: '8–14 sets',
    searchQuery: 'tricep',
    topExercises: ['Overhead Tricep Extension', 'Cable Pushdown', 'Close-Grip Press', 'Diamond Dand'],
    logKeywords: ['tricep', 'pushdown', 'skull', 'overhead ext', 'dip', 'diamond', 'kickback', 'close-grip']
  },
  forearms: {
    id: 'forearms',
    name: 'Forearms & Grip',
    desiName: 'Prakoshtha • Grip Strength',
    region: 'Arms',
    role: 'Wrist stability, crush grip, and rotational strength for racket sports and heavy pulls.',
    cue: 'Train both wrist flexion/extension and dead hangs—strong grip directly unlocks heavier rows and carries.',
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
    cue: 'Curl your pelvis toward your ribs on crunches and leg raises rather than swinging your hip flexors.',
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
    cue: 'Exhale forcefully on rotation and move from your ribcage rather than letting your arms do the twisting.',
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
    cue: 'Push through your mid-foot and heel, and squeeze hard at hip lockout without arching your lower back.',
    weeklyTarget: '8–14 sets',
    searchQuery: 'lunge',
    topExercises: ['Hip Thrust', 'Bulgarian Split Squat', 'Romanian Deadlift', 'Walking Lunges'],
    logKeywords: ['glute', 'hip thrust', 'bridge', 'split squat', 'lunge', 'step-up', 'rdl', 'squat']
  },
  quads: {
    id: 'quads',
    name: 'Quadriceps',
    desiName: 'Uru-Agra • Knee Extension',
    region: 'Lower Body',
    role: 'Knee extension, deep squatting strength, and court deceleration.',
    cue: 'Allow knees to track cleanly over toes to full depth, pause briefly at the bottom, and drive smoothly up.',
    weeklyTarget: '10–16 sets',
    searchQuery: 'squat',
    topExercises: ['Barbell / Goblet Squat', 'Sadharan Baithak', 'Leg Press', 'Bulgarian Split Squat'],
    logKeywords: ['quad', 'squat', 'baithak', 'leg press', 'leg extension', 'lunge', 'hack squat', 'split squat']
  },
  hamstrings: {
    id: 'hamstrings',
    name: 'Hamstrings',
    desiName: 'Uru-Pascha • Posterior Drive',
    region: 'Lower Body',
    role: 'Knee flexion, hip extension, and knee-joint protection during quick sprints.',
    cue: 'Pair one hip-hinge pattern (RDL) with one knee-flexion movement (leg curl) for complete development.',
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
    cue: 'Hold a 2-second deep stretch at the bottom of every rep—bouncing off the Achilles tendon steals tension from the muscle.',
    weeklyTarget: '6–12 sets',
    searchQuery: 'calf',
    topExercises: ['Standing Calf Raise', 'Seated Calf Raise', 'Single-Leg Step Raise', 'Jump Rope'],
    logKeywords: ['calf', 'calves', 'heel raise', 'tiptoe', 'skipping', 'jump rope']
  }
};

// Resolves any Blender .glb mesh name (e.g. "Pectoralis_Major_L", "Deltoid_R") to a MUSCLE_ATLAS id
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

// Counts real sets logged for this muscle group over the past 7 days from Swasthya localStorage
export function getWeeklyMuscleStats(muscleId) {
  const muscle = MUSCLE_ATLAS[muscleId];
  if (!muscle) return { sets: 0, lastTrainedDaysAgo: null };

  let allLogs = {};
  try {
    allLogs = JSON.parse(localStorage.getItem(LOGS_KEY) || '{}') || {};
  } catch {
    allLogs = {};
  }

  let totalSets = 0;
  let lastTrainedDaysAgo = null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const day = allLogs[key];
    if (!day) continue;

    const workouts = Array.isArray(day.workouts)
      ? day.workouts
      : Array.isArray(day.vyayam)
        ? day.vyayam
        : [];

    for (const w of workouts) {
      const label = `${w?.name || ''} ${w?.exercise || ''} ${w?.category || ''} ${w?.notes || ''}`.toLowerCase();
      const matched = muscle.logKeywords.some((kw) => label.includes(kw));
      if (matched) {
        totalSets += Number(w?.sets ?? 1) || 1;
        if (lastTrainedDaysAgo === null) {
          lastTrainedDaysAgo = offset;
        }
      }
    }
  }

  return { sets: totalSets, lastTrainedDaysAgo };
}