// Complete Desi Akhada Exercise Library (Gym, Bodyweight, Akhada & Conditioning)
// Includes Hindi/Akhada translations, AI Pose tracking profiles, and validated custom additions.

const CUSTOM_EXERCISES_KEY = 'desi_akhada_custom_exercises_v1';

export const EXERCISE_CATEGORIES = [
  'Akhada',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio'
];

export const TRACKING_PROFILES = {
  squat:       { label: 'Squat / Knee Bend',        joints: [23, 25, 27], downAngle: 100, upAngle: 155, direction: 'down-up' },
  push:        { label: 'Push / Press (Elbow)',     joints: [11, 13, 15], downAngle: 95,  upAngle: 155, direction: 'down-up' },
  pull:        { label: 'Pull / Row / Pulldown',    joints: [11, 13, 15], downAngle: 80,  upAngle: 145, direction: 'down-up' },
  curl:        { label: 'Arm Curl (Bicep)',         joints: [11, 13, 15], downAngle: 60,  upAngle: 145, direction: 'down-up' },
  tricep:      { label: 'Tricep Extension',         joints: [11, 13, 15], downAngle: 80,  upAngle: 155, direction: 'down-up' },
  press:       { label: 'Overhead Press',           joints: [11, 13, 15], downAngle: 95,  upAngle: 155, direction: 'down-up' },
  hinge:       { label: 'Hip Hinge / Deadlift',     joints: [11, 23, 25], downAngle: 115, upAngle: 160, direction: 'down-up' },
  raise:       { label: 'Shoulder Raise / Fly',     joints: [23, 11, 13], downAngle: 35,  upAngle: 82,  direction: 'up-down' },
  core_flex:   { label: 'Core Flexion / Leg Raise', joints: [11, 23, 25], downAngle: 105, upAngle: 145, direction: 'down-up' },
  plank_hold:  { label: 'Isometric Plank / Hold',   joints: [11, 23, 27], minGood: 155,   maxGood: 185, direction: 'hold' },
  squat_hold:  { label: 'Isometric Squat / Sit',    joints: [23, 25, 27], minGood: 75,    maxGood: 115, direction: 'hold' },
  cardio_jack: { label: 'Full-Body / Overhead Jack',joints: [23, 11, 15], downAngle: 45,  upAngle: 135, direction: 'up-down' },
  swing:       { label: 'Club / Mace / KB Swing',   joints: [11, 23, 25], downAngle: 120, upAngle: 165, direction: 'down-up' }
};

function ex(id, englishName, akhadaName, category, cameraAngle, mode, defaultReps, trackingType, cue) {
  return {
    id,
    englishName,
    akhadaName,
    category,
    cameraAngle,
    mode,
    defaultReps,
    trackingType,
    cue,
    source: 'Built-In'
  };
}

export const BUILTIN_EXERCISES = [
  // ==================== AKHADA (TRADITIONAL INDIAN) ====================
  ex('baithak', 'Free Bodyweight Squat', 'Sadharan Baithak', 'Akhada', 'side', 'reps', 20, 'squat', 'Keep chest tall, descend deep with controlled tempo, and drive smoothly up.'),
  ex('pehalwani-baithak', 'Heel-Raised Akhada Squat', 'Pehalwani Baithak', 'Akhada', 'side', 'reps', 25, 'squat', 'Rise onto the balls of your feet at the bottom while keeping knees tracked forward.'),
  ex('sadharan-dand', 'Hindu Push-Up', 'Sadharan Dand', 'Akhada', 'side', 'reps', 15, 'push', 'Start in high pike, swoop chest low through the hands, arch up, and press back to pike.'),
  ex('ram-murti-dand', 'Reverse Sweep Hindu Push-Up', 'Ram Murti Dand', 'Akhada', 'side', 'reps', 12, 'push', 'Swoop forward into cobra and reverse the exact low arc back to the starting pike.'),
  ex('hanuman-dand', 'Lunge-Step Hindu Push-Up', 'Hanuman Dand', 'Akhada', 'side', 'reps', 12, 'push', 'Step one foot beside your hand as you dip the chest, alternating legs each rep.'),
  ex('vrishchik-dand', 'Scorpion Push-Up', 'Vrishchik Dand', 'Akhada', 'side', 'reps', 10, 'push', 'Lift one leg bent overhead as your chest lowers toward the ground.'),
  ex('sher-dand', 'Tiger Push-Up', 'Sher Dand', 'Akhada', 'side', 'reps', 12, 'push', 'Drop forearms to the mat from plank, glide forward low, and press back up.'),
  ex('garud-dand', 'Single-Leg Hindu Push-Up', 'Garud Dand', 'Akhada', 'side', 'reps', 10, 'push', 'Keep one leg elevated straight behind you throughout the full push-up arc.'),
  ex('sapate', 'Indian Akhada Burpee', 'Sapate', 'Akhada', 'side', 'reps', 15, 'squat', 'Drop smoothly into a Hindu push-up, snap feet forward, and explode upright.'),
  ex('mugdar-single', 'Single-Arm Indian Club Swing', 'Ek-Hath Mugdar Ghumaav', 'Akhada', 'front', 'reps', 15, 'swing', 'Keep elbow tucked as the club drops behind your shoulder and swings cleanly forward.'),
  ex('mugdar-double', 'Double Indian Club Swing', 'Do-Hath Mugdar Ghumaav', 'Akhada', 'front', 'reps', 15, 'swing', 'Alternate or synchronize both clubs behind the shoulders with braced ribs.'),
  ex('gada-360', 'Mace 360 Swing', 'Gada 360 Ghumaav', 'Akhada', 'front', 'reps', 12, 'swing', 'Pull the mace behind your back, drop hands low behind the neck, and pull back to center.'),
  ex('gada-10-2', 'Mace 10-to-2 Swing', 'Gada Das-Se-Do', 'Akhada', 'front', 'reps', 12, 'swing', 'Alternate swinging the mace over opposite shoulders while keeping torso upright.'),
  ex('rope-climb', 'Rope Climb', 'Rassi Chadhna', 'Akhada', 'front', 'reps', 5, 'pull', 'Pull hand-over-hand with tight grip and controlled lowering.'),
  ex('surya-namaskar', 'Sun Salutation Flow', 'Surya Namaskar', 'Akhada', 'side', 'reps', 10, 'hinge', 'Link breath with each transition from forward fold to plank, cobra, and mountain.'),
  ex('ek-pad-baithak', 'Single-Leg Akhada Squat', 'Ek-Pad Baithak', 'Akhada', 'side', 'reps', 8, 'squat', 'Balance on one leg, lower hip cleanly below parallel, and stand without collapsing inward.'),

  // ==================== CHEST (CHHATI) ====================
  ex('pushup', 'Standard Push-Up', 'Samtal Dand', 'Chest', 'side', 'reps', 15, 'push', 'Keep body in a straight line from shoulders to ankles; lower chest cleanly and press up.'),
  ex('incline-pushup', 'Incline Push-Up', 'Urdhva Dand', 'Chest', 'side', 'reps', 15, 'push', 'Hands elevated on a sturdy bench or box; lower chest to edge with elbows at 45°.'),
  ex('decline-pushup', 'Decline Push-Up', 'Adho Dand', 'Chest', 'side', 'reps', 12, 'push', 'Feet elevated above hands to bias upper chest; avoid lower-back sag.'),
  ex('wide-pushup', 'Wide-Grip Push-Up', 'Vistrit Chhati Dand', 'Chest', 'front', 'reps', 15, 'push', 'Set hands wider than shoulders and stretch the pecs smoothly at the bottom.'),
  ex('diamond-pushup', 'Diamond Push-Up', 'Vajra Dand', 'Chest', 'side', 'reps', 12, 'push', 'Touch thumbs and index fingers under sternum; keep elbows close to ribs.'),
  ex('archer-pushup', 'Archer Push-Up', 'Dhanush Dand', 'Chest', 'front', 'reps', 10, 'push', 'Shift weight onto one bending arm while keeping the opposite arm extended straight.'),
  ex('plyo-pushup', 'Clap / Explosive Push-Up', 'Veg Taali Dand', 'Chest', 'side', 'reps', 10, 'push', 'Lower under control and drive palms explosively off the floor.'),
  ex('barbell-bench-press', 'Flat Barbell Bench Press', 'Samtal Loh-Dand Chhati Press', 'Chest', 'side', 'reps', 8, 'push', 'Retract shoulder blades, lower bar to mid-chest with control, and press straight up.'),
  ex('incline-barbell-press', 'Incline Barbell Bench Press', 'Urdhva Dhalan Chhati Press', 'Chest', 'side', 'reps', 8, 'push', 'Set bench to 30°; lower bar smoothly to upper chest and press without bouncing.'),
  ex('decline-barbell-press', 'Decline Barbell Bench Press', 'Adho Dhalan Chhati Press', 'Chest', 'side', 'reps', 8, 'push', 'Control bar path to lower chest while keeping shoulder blades pinned.'),
  ex('flat-db-press', 'Flat Dumbbell Press', 'Samtal Dvi-Bhar Chhati Press', 'Chest', 'side', 'reps', 10, 'push', 'Lower dumbbells deep beside chest with 45° elbows, pause briefly, and press.'),
  ex('incline-db-press', 'Incline Dumbbell Press', 'Urdhva Dvi-Bhar Chhati Press', 'Chest', 'side', 'reps', 10, 'push', 'Set bench to 30°; control the eccentric stretch across the upper pecs.'),
  ex('decline-db-press', 'Decline Dumbbell Press', 'Adho Dvi-Bhar Chhati Press', 'Chest', 'side', 'reps', 10, 'push', 'Press dumbbells upward over lower chest without clanging weights at the top.'),
  ex('chest-dips', 'Parallel Bar Chest Dips', 'Samantar Chhati Dand', 'Chest', 'side', 'reps', 10, 'push', 'Lean torso slightly forward, descend until shoulders dip near elbows, and press.'),
  ex('db-chest-fly', 'Flat Dumbbell Fly', 'Vistrit Chhati Kunchana', 'Chest', 'front', 'reps', 12, 'raise', 'Keep a soft fixed elbow bend; open arms wide for a deep stretch and hug back up.'),
  ex('incline-db-fly', 'Incline Dumbbell Fly', 'Urdhva Chhati Kunchana', 'Chest', 'front', 'reps', 12, 'raise', 'Trace a wide arc on an incline bench without dropping elbows too low.'),
  ex('cable-crossover', 'Cable Chest Crossover', 'Taar Chhati Sangam', 'Chest', 'front', 'reps', 12, 'raise', 'Step slightly forward and sweep handles together across your lower chest.'),
  ex('pec-deck', 'Pec Deck / Machine Fly', 'Yantra Chhati Kunchana', 'Chest', 'front', 'reps', 12, 'raise', 'Keep chest proud against the pad and squeeze forearms together smoothly.'),
  ex('machine-chest-press', 'Machine Chest Press', 'Yantra Chhati Press', 'Chest', 'side', 'reps', 10, 'push', 'Align handles with mid-chest and push cleanly without shrugging shoulders.'),
  ex('db-pullover', 'Dumbbell Pullover', 'Shiro-Pari Chhati Vistar', 'Chest', 'side', 'reps', 12, 'raise', 'Lower dumbbell in a controlled arc behind your head and pull back over chest.'),
  ex('landmine-press', 'Landmine Chest Press', 'Koniya Ek-Bhuja Press', 'Chest', 'side', 'reps', 10, 'press', 'Brace core and press the barbell sleeve up and forward along a natural arc.'),

  // ==================== BACK (PEETH) ====================
  ex('pullup', 'Pull-Up (Overhand)', 'Urdhva Akarshan', 'Back', 'front', 'reps', 8, 'pull', 'Start from a dead hang, drive elbows down to ribs, and pull chin clearly over bar.'),
  ex('chinup', 'Chin-Up (Underhand)', 'Antarmukh Urdhva Akarshan', 'Back', 'front', 'reps', 8, 'pull', 'Palms facing you shoulder-width apart; pull chest toward the bar smoothly.'),
  ex('lat-pulldown-wide', 'Wide-Grip Lat Pulldown', 'Vistrit Paksh Akarshan', 'Back', 'front', 'reps', 10, 'pull', 'Lean back slightly and pull bar toward upper chest by driving elbows down.'),
  ex('lat-pulldown-close', 'Close / Neutral Lat Pulldown', 'Sankirna Paksh Akarshan', 'Back', 'front', 'reps', 10, 'pull', 'Keep elbows tight in front of torso and squeeze lats at the collarbone.'),
  ex('deadlift', 'Conventional Barbell Deadlift', 'Bhoomi Bhaar Utthan', 'Back', 'side', 'reps', 6, 'hinge', 'Keep bar close to shins, lock lats tight, hinge hips, and stand tall without rounding back.'),
  ex('sumo-deadlift', 'Sumo Deadlift', 'Vistrit Pad Bhoomi Utthan', 'Back', 'front', 'reps', 6, 'hinge', 'Take a wide stance with toes angled out, keep torso upright, and push floor away.'),
  ex('romanian-deadlift', 'Romanian Deadlift (RDL)', 'Ardha-Jaanu Bhoomi Utthan', 'Back', 'side', 'reps', 10, 'hinge', 'Unlock knees slightly, push hips straight back until hamstrings stretch, then drive hips forward.'),
  ex('rack-pull', 'Rack Pull', 'Uchch-Sthar Bhoomi Utthan', 'Back', 'side', 'reps', 8, 'hinge', 'Pull from knee height with neutral spine and finish with strong glute and upper-back lock.'),
  ex('barbell-row', 'Barbell Bent-Over Row', 'Nat-Peeth Loh-Dand Akarshan', 'Back', 'side', 'reps', 10, 'pull', 'Hinge torso near 45° and row bar smoothly into your lower ribs.'),
  ex('pendlay-row', 'Pendlay Row', 'Bhoomi-Sthir Peeth Akarshan', 'Back', 'side', 'reps', 8, 'pull', 'Start each rep dead on the floor with torso parallel and row explosively to chest.'),
  ex('one-arm-db-row', 'One-Arm Dumbbell Row', 'Ek-Bhuja Peeth Akarshan', 'Back', 'side', 'reps', 10, 'pull', 'Brace one hand on a bench and sweep dumbbell back toward your hip pocket.'),
  ex('chest-supported-row', 'Chest-Supported Row', 'Vaksh-Aadhar Peeth Akarshan', 'Back', 'side', 'reps', 10, 'pull', 'Keep chest glued to the incline pad and pull elbows back with a brief pause.'),
  ex('t-bar-row', 'T-Bar Row', 'T-Dand Peeth Akarshan', 'Back', 'side', 'reps', 10, 'pull', 'Hinge cleanly with a flat back and squeeze shoulder blades together at the top.'),
  ex('seated-cable-row', 'Seated Cable Row', 'Baithak Taar Peeth Akarshan', 'Back', 'side', 'reps', 12, 'pull', 'Sit tall without swinging back; pull handle smoothly into lower abdomen.'),
  ex('inverted-row', 'Inverted Bodyweight Row', 'Vipareet Peeth Akarshan', 'Back', 'side', 'reps', 12, 'pull', 'Keep body straight under a low bar and pull chest up to touch the bar.'),
  ex('straight-arm-pulldown', 'Straight-Arm Lat Pulldown', 'Saral-Bhuja Paksh Akarshan', 'Back', 'side', 'reps', 12, 'raise', 'Keep arms nearly straight and sweep the bar down to your thighs using your lats.'),
  ex('face-pull', 'Cable Face Pull', 'Mukh-Disha Taar Akarshan', 'Back', 'side', 'reps', 15, 'pull', 'Pull rope toward forehead while externally rotating thumbs backward.'),
  ex('back-extension', 'Back Extension / Hyperextension', 'Kati-Pristha Utthan', 'Back', 'side', 'reps', 12, 'hinge', 'Hinge down from hips and rise cleanly to a straight body line without over-arching.'),
  ex('barbell-shrug', 'Barbell Shrugs', 'Loh-Dand Skandha Utthan', 'Back', 'front', 'reps', 12, 'pull', 'Elevate shoulders straight up toward ears, pause 1 second, and lower fully.'),
  ex('db-shrug', 'Dumbbell Shrugs', 'Dvi-Bhar Skandha Utthan', 'Back', 'front', 'reps', 15, 'pull', 'Hold dumbbells at sides and shrug vertically without rolling shoulders.'),

  // ==================== LEGS (TAANG / PAIR) ====================
  ex('squat', 'Barbell Back Squat', 'Pristha Bhaar Baithak', 'Legs', 'side', 'reps', 10, 'squat', 'Stand sideways; brace core, sit hips below parallel, and drive smoothly up.'),
  ex('front-squat', 'Barbell Front Squat', 'Agra Bhaar Baithak', 'Legs', 'side', 'reps', 8, 'squat', 'Keep elbows high and torso upright as you descend deep into the squat.'),
  ex('goblet-squat', 'Goblet Squat', 'Kalash Baithak', 'Legs', 'side', 'reps', 12, 'squat', 'Hold weight tight against chest and drop elbows cleanly inside knees.'),
  ex('sumo-squat', 'Sumo Squat', 'Vistrit Pad Baithak', 'Legs', 'front', 'reps', 12, 'squat', 'Wide stance, toes out 45°; push knees out over toes throughout the rep.'),
  ex('bulgarian-split-squat', 'Bulgarian Split Squat', 'Ek-Pad Uthit Baithak', 'Legs', 'side', 'reps', 10, 'squat', 'Rear foot elevated on bench; lower back knee straight down under control.'),
  ex('hack-squat', 'Hack Squat Machine', 'Yantra Dhalan Baithak', 'Legs', 'side', 'reps', 10, 'squat', 'Keep back and hips flat against the pad and bend knees through full depth.'),
  ex('leg-press', '45° Leg Press', 'Pad-Bhaar Prakshepan', 'Legs', 'side', 'reps', 12, 'squat', 'Lower sled deep without lifting tailbone off the pad; avoid hard knee lockout.'),
  ex('walking-lunges', 'Walking Lunges', 'Gati-Sheel Agrapad Baithak', 'Legs', 'side', 'reps', 12, 'squat', 'Take controlled strides, lower back knee softly near floor, and drive through front heel.'),
  ex('reverse-lunges', 'Reverse Lunges', 'Pashcha-Pad Baithak', 'Legs', 'side', 'reps', 12, 'squat', 'Step backward smoothly while keeping front shin vertical and torso tall.'),
  ex('cossack-squat', 'Side / Cossack Lunge', 'Parshva Baithak', 'Legs', 'front', 'reps', 10, 'squat', 'Shift deep into one bent hip while keeping the trailing leg straight.'),
  ex('step-up', 'Weighted Step-Ups', 'Arohan Pad-Utthan', 'Legs', 'side', 'reps', 12, 'squat', 'Drive strictly through the elevated foot without pushing off the bottom leg.'),
  ex('leg-extension', 'Seated Leg Extension', 'Jaanu Vistar Yantra', 'Legs', 'side', 'reps', 12, 'squat', 'Extend knees smoothly to full contraction, pause 1 second, and lower slowly.'),
  ex('lying-leg-curl', 'Lying Hamstring Curl', 'Shayan Jangha Kunchana', 'Legs', 'side', 'reps', 12, 'squat', 'Keep hips pressed into the bench as you curl heels toward glutes.'),
  ex('seated-leg-curl', 'Seated Hamstring Curl', 'Baithak Jangha Kunchana', 'Legs', 'side', 'reps', 12, 'squat', 'Lock thigh pad snugly and sweep heels fully underneath the seat.'),
  ex('hip-thrust', 'Barbell Hip Thrust', 'Kati-Urdhva Bhaar Utthan', 'Legs', 'side', 'reps', 12, 'hinge', 'Upper back on bench, shins vertical at top; squeeze glutes hard with ribs tucked.'),
  ex('glute-bridge', 'Floor Glute Bridge', 'Setu Bandh Utthan', 'Legs', 'side', 'reps', 15, 'hinge', 'Drive through heels to align shoulders, hips, and knees in a clean straight line.'),
  ex('good-morning', 'Barbell Good Morning', 'Pranam Kati-Naman', 'Legs', 'side', 'reps', 10, 'hinge', 'Bar on upper back; hinge hips backward with flat spine until torso nears parallel.'),
  ex('nordic-curl', 'Nordic Hamstring Curl', 'Jaanu-Sthir Jangha Naman', 'Legs', 'side', 'reps', 6, 'hinge', 'Anchor ankles, keep hips straight, and lower torso as slowly as possible.'),
  ex('standing-calf-raise', 'Standing Calf Raise', 'Urdhva Pindali Utthan', 'Legs', 'side', 'reps', 15, 'squat', 'Pause at full bottom stretch and rise high onto the big-toe ball.'),
  ex('seated-calf-raise', 'Seated Calf Raise', 'Baithak Pindali Utthan', 'Legs', 'side', 'reps', 15, 'squat', 'Control both the bottom stretch and peak squeeze without bouncing.'),
  ex('hip-adductor', 'Hip Adductor Machine', 'Antar-Jangha Kunchana', 'Legs', 'front', 'reps', 15, 'squat', 'Squeeze inner thighs cleanly together and resist the opening phase slowly.'),
  ex('hip-abductor', 'Hip Abductor Machine', 'Bahya-Jangha Vistar', 'Legs', 'front', 'reps', 15, 'squat', 'Drive outer knees apart smoothly using side glutes without rocking.'),
  ex('wall-sit', 'Isometric Wall Sit', 'Bhitti Sthir Baithak', 'Legs', 'side', 'hold', 45, 'squat_hold', 'Back flat against wall, thighs parallel to floor with knees at 90°.'),

  // ==================== SHOULDERS (KANDHA) ====================
  ex('overhead-press', 'Standing Barbell Overhead Press', 'Urdhva Loh-Dand Skandha Press', 'Shoulders', 'front', 'reps', 8, 'press', 'Squeeze glutes and core, press bar straight overhead until biceps frame ears.'),
  ex('db-shoulder-press', 'Seated Dumbbell Shoulder Press', 'Baithak Dvi-Bhar Skandha Press', 'Shoulders', 'front', 'reps', 10, 'press', 'Lower dumbbells to ear level with forearms vertical and press smoothly up.'),
  ex('arnold-press', 'Arnold Dumbbell Press', 'Ghurnan Skandha Press', 'Shoulders', 'front', 'reps', 10, 'press', 'Start with palms facing you and rotate wrists outward as you press overhead.'),
  ex('lateral-raise', 'Dumbbell Lateral Raise', 'Parshva Bhuja Utthan', 'Shoulders', 'front', 'reps', 15, 'raise', 'Face camera; lift arms out slightly forward of torso to shoulder height without shrugging.'),
  ex('cable-lateral-raise', 'Cable Lateral Raise', 'Taar Parshva Bhuja Utthan', 'Shoulders', 'front', 'reps', 15, 'raise', 'Pull smoothly across body to shoulder height for constant side-delt tension.'),
  ex('front-raise', 'Dumbbell Front Raise', 'Agra Bhuja Utthan', 'Shoulders', 'side', 'reps', 12, 'raise', 'Raise weights forward to eye level with straight arms and zero back swing.'),
  ex('rear-delt-fly', 'Bent-Over Rear Delt Fly', 'Pashcha Skandha Vistar', 'Shoulders', 'front', 'reps', 15, 'raise', 'Hinge torso forward and sweep dumbbells wide with soft elbows.'),
  ex('reverse-pec-deck', 'Reverse Pec Deck Fly', 'Vipareet Yantra Skandha Vistar', 'Shoulders', 'front', 'reps', 15, 'raise', 'Keep chest against pad and pull handles back leading with outer elbows.'),
  ex('upright-row', 'Wide-Grip Upright Row', 'Urdhva Skandha Akarshan', 'Shoulders', 'front', 'reps', 12, 'pull', 'Lead with elbows out to the sides up to chest height, keeping wrists neutral.'),
  ex('pike-pushup', 'Pike Push-Up', 'Parvat Dand', 'Shoulders', 'side', 'reps', 10, 'push', 'Keep hips high in an inverted V and lower crown of head slightly ahead of hands.'),
  ex('handstand-pushup', 'Wall Handstand Push-Up', 'Shirsha Dand', 'Shoulders', 'side', 'reps', 6, 'push', 'Brace core tightly against wall, lower head smoothly to mat, and press straight up.'),
  ex('lu-raise', 'Full Overhead Lateral Raise (Lu)', 'Purna Parshva Utthan', 'Shoulders', 'front', 'reps', 12, 'cardio_jack', 'Raise dumbbells laterally all the way overhead with thumbs turning upward.'),
  ex('external-rotation', 'Shoulder External Rotation', 'Bahya Skandha Ghurnan', 'Shoulders', 'front', 'reps', 15, 'raise', 'Pin elbow to ribcage at 90° and rotate forearm outward smoothly.'),

  // ==================== ARMS (BHUJA) ====================
  ex('bicep-curl', 'Dumbbell Bicep Curl', 'Bhuja Bal', 'Arms', 'side', 'reps', 12, 'curl', 'Keep elbows pinned beside ribs; curl cleanly without swinging your lower back.'),
  ex('barbell-curl', 'Barbell Bicep Curl', 'Loh-Dand Bhuja Kunchana', 'Arms', 'side', 'reps', 10, 'curl', 'Grip shoulder-width, squeeze biceps hard at the top, and lower slowly for 3 seconds.'),
  ex('hammer-curl', 'Dumbbell Hammer Curl', 'Ghan-Mudra Bhuja Kunchana', 'Arms', 'side', 'reps', 12, 'curl', 'Keep palms facing each other (neutral grip) to target brachialis and forearms.'),
  ex('incline-db-curl', 'Incline Dumbbell Curl', 'Dhalan Bhuja Kunchana', 'Arms', 'side', 'reps', 10, 'curl', 'Sit on a 45° bench letting arms hang behind torso for a full long-head stretch.'),
  ex('preacher-curl', 'Preacher Curl', 'Aadhar-Bhuja Kunchana', 'Arms', 'side', 'reps', 10, 'curl', 'Rest upper arms flat on the pad and curl without lifting shoulders off the support.'),
  ex('concentration-curl', 'Concentration Curl', 'Ekagra Bhuja Kunchana', 'Arms', 'front', 'reps', 12, 'curl', 'Brace elbow against inner thigh and curl strictly with zero shoulder momentum.'),
  ex('cable-curl', 'Cable Bicep Curl', 'Taar Bhuja Kunchana', 'Arms', 'side', 'reps', 12, 'curl', 'Maintain constant cable tension through both the squeeze and slow lowering.'),
  ex('ez-bar-curl', 'EZ-Bar Curl', 'Vakra-Dand Bhuja Kunchana', 'Arms', 'side', 'reps', 10, 'curl', 'Hold angled grips for wrist comfort and curl smoothly to upper chest.'),
  ex('reverse-curl', 'Reverse-Grip Curl', 'Vipareet Bhuja Kunchana', 'Arms', 'side', 'reps', 12, 'curl', 'Overhand grip with straight wrists to strengthen forearms and brachioradialis.'),
  ex('tricep-pushdown', 'Cable Tricep Pushdown', 'Rajju Tribhuja Prakshepan', 'Arms', 'side', 'reps', 12, 'tricep', 'Pin elbows to ribs and extend forearms fully downward, splitting rope at the bottom.'),
  ex('overhead-tricep-ext', 'Overhead Tricep Extension', 'Shiro-Pari Tribhuja Vistar', 'Arms', 'side', 'reps', 12, 'tricep', 'Keep elbows pointed upward beside ears, stretch deep behind head, and extend.'),
  ex('skull-crusher', 'Lying Skull Crushers', 'Shayan Tribhuja Vistar', 'Arms', 'side', 'reps', 10, 'tricep', 'Angle upper arms slightly back, lower bar past forehead, and extend elbows cleanly.'),
  ex('close-grip-bench', 'Close-Grip Bench Press', 'Sankirna Tribhuja Press', 'Arms', 'side', 'reps', 10, 'push', 'Grip shoulder-width, tuck elbows close to torso, and press through triceps.'),
  ex('bench-dips', 'Bench Tricep Dips', 'Aasan Tribhuja Dand', 'Arms', 'side', 'reps', 15, 'push', 'Keep hips close to the bench edge and lower to 90° elbow bend without rolling shoulders.'),
  ex('tricep-kickback', 'Dumbbell Tricep Kickback', 'Pashcha Tribhuja Vistar', 'Arms', 'side', 'reps', 12, 'tricep', 'Hold upper arm parallel to floor and extend forearm straight back with a pause.'),
  ex('wrist-curl', 'Forearm Wrist Curl', 'Manibandha Kunchana', 'Arms', 'side', 'reps', 15, 'curl', 'Rest forearms on bench or knees and curl wrists smoothly through full range.'),
  ex('farmers-carry', 'Farmer\'s Walk / Carry', 'Bhaar-Vahan Gaman', 'Arms', 'front', 'hold', 40, 'plank_hold', 'Stand tall with heavy dumbbells at sides, shoulders packed, and march steadily.'),

  // ==================== CORE (PET / MADHYABHAG) ====================
  ex('plank', 'Forearm Plank', 'Sthir Dand', 'Core', 'side', 'hold', 45, 'plank_hold', 'Stand sideways; align shoulders, hips, and ankles in one solid straight line.'),
  ex('side-plank', 'Side Plank', 'Parshva Sthir Dand', 'Core', 'front', 'hold', 30, 'plank_hold', 'Stack feet or stagger them, lift bottom hip high, and keep body straight.'),
  ex('crunches', 'Abdominal Crunches', 'Udar Kunchana', 'Core', 'side', 'reps', 20, 'core_flex', 'Curl shoulder blades off the mat by flexing ribs toward pelvis without pulling your neck.'),
  ex('bicycle-crunches', 'Bicycle Crunches', 'Chakra Udar Kunchana', 'Core', 'side', 'reps', 20, 'core_flex', 'Rotate opposite shoulder cleanly toward incoming knee while extending the other leg.'),
  ex('lying-leg-raise', 'Lying Leg Raise', 'Shayan Pad-Utthan', 'Core', 'side', 'reps', 15, 'core_flex', 'Press lower back flat into the floor as you raise and slowly lower straight legs.'),
  ex('hanging-leg-raise', 'Hanging Leg Raise', 'Lambit Pad-Utthan', 'Core', 'side', 'reps', 12, 'core_flex', 'Hang without swinging and curl pelvis upward as legs rise above hip height.'),
  ex('hanging-knee-raise', 'Hanging Knee Raise', 'Lambit Jaanu-Utthan', 'Core', 'side', 'reps', 15, 'core_flex', 'Tuck knees toward chest by curling lower abs rather than using hip momentum.'),
  ex('russian-twist', 'Russian Twist', 'Kati-Ghurnan', 'Core', 'front', 'reps', 20, 'core_flex', 'Lean back slightly with tall spine and rotate ribs cleanly side to side.'),
  ex('mountain-climbers', 'Mountain Climbers', 'Parvat Arohan', 'Core', 'side', 'reps', 24, 'core_flex', 'Hold a strong high plank and drive knees rapidly toward chest without bouncing hips.'),
  ex('dead-bug', 'Dead Bug', 'Vipareet Sthir-Udar', 'Core', 'side', 'reps', 16, 'core_flex', 'Glue lower back to the floor while extending opposite arm and leg slowly.'),
  ex('bird-dog', 'Bird Dog', 'Chatushpada Santulan', 'Core', 'side', 'reps', 14, 'plank_hold', 'From all fours, extend opposite arm and leg level without twisting hips.'),
  ex('ab-wheel-rollout', 'Ab Wheel Rollout', 'Chakra Udar Vistar', 'Core', 'side', 'reps', 10, 'plank_hold', 'Tuck pelvis slightly, roll forward under control, and pull back using abs and lats.'),
  ex('hollow-body-hold', 'Hollow Body Hold', 'Naukasan Sthirata', 'Core', 'side', 'hold', 30, 'plank_hold', 'Press lower back firmly into mat with arms overhead and straight legs hovering low.'),
  ex('v-ups', 'V-Ups', 'Dvi-Pad Udar Sangam', 'Core', 'side', 'reps', 12, 'core_flex', 'Lift straight arms and straight legs simultaneously to meet in a V above hips.'),
  ex('flutter-kicks', 'Flutter Kicks', 'Tarang Pad-Chalan', 'Core', 'side', 'hold', 30, 'plank_hold', 'Keep lower back pressed down and alternate tight, brisk straight-leg kicks.'),
  ex('cable-woodchopper', 'Cable Woodchopper', 'Koniya Kati-Ghurnan', 'Core', 'front', 'reps', 12, 'swing', 'Pivot feet and rotate torso diagonally with arms extended straight.'),
  ex('l-sit', 'L-Sit Hold', 'Kona Sthirata', 'Core', 'side', 'hold', 20, 'plank_hold', 'Push shoulders down away from ears and hold straight legs horizontal.'),

  // ==================== CARDIO & CONDITIONING (DAUD / STAMINA) ====================
  ex('jumping-jacks', 'Jumping Jacks', 'Uchhalan Vistar', 'Cardio', 'front', 'reps', 30, 'cardio_jack', 'Face camera; land softly on balls of feet while bringing hands cleanly overhead.'),
  ex('high-knees', 'High Knees', 'Uchch-Jaanu Daud', 'Cardio', 'side', 'reps', 30, 'core_flex', 'Drive knees above hip height with tall posture and crisp arm pump.'),
  ex('burpees', 'Full Burpees', 'Purna-Utthan Dand', 'Cardio', 'side', 'reps', 12, 'squat', 'Drop into plank, perform a push-up, hop feet in, and jump vertically.'),
  ex('jump-squat', 'Jump Squats', 'Uchhalan Baithak', 'Cardio', 'side', 'reps', 15, 'squat', 'Sit into a controlled squat, explode upward, and absorb the landing softly.'),
  ex('box-jump', 'Box Jumps', 'Uchch-Plavan', 'Cardio', 'side', 'reps', 10, 'squat', 'Swing arms, jump onto box landing softly in athletic stance, and step down safely.'),
  ex('jump-rope', 'Skipping / Jump Rope', 'Rassi Kood', 'Cardio', 'front', 'hold', 60, 'cardio_jack', 'Stay light on the balls of your feet with elbows tucked and small wrist circles.'),
  ex('kettlebell-swing', 'Kettlebell Swing', 'Loh-Gola Dolana', 'Cardio', 'side', 'reps', 20, 'swing', 'Snap hips forward powerfully to float the bell to chest height—do not lift with arms.'),
  ex('battle-ropes', 'Battle Rope Waves', 'Maharajju Tarang', 'Cardio', 'front', 'hold', 30, 'cardio_jack', 'Sit in a quarter squat and whip alternating waves smoothly to the anchor.'),
  ex('shadow-boxing', 'Shadow Boxing Rounds', 'Chhaya Mushti-Yuddha', 'Cardio', 'front', 'hold', 60, 'cardio_jack', 'Keep guard up, pivot hips on punches, and stay light on your feet.'),
  ex('bear-crawl', 'Bear Crawl', 'Bhalluka Gaman', 'Cardio', 'side', 'hold', 30, 'plank_hold', 'Hover knees just above the floor with flat back and move opposite hand and foot.'),
  ex('sprint-running', 'Running / Sprint Intervals', 'Veg Daud', 'Cardio', 'side', 'hold', 60, 'cardio_jack', 'Maintain slight forward lean, tall hips, and rhythmic midfoot strike.'),
  ex('cycling', 'Cycling (Road / Stationary)', 'Chakra-Vahan', 'Cardio', 'side', 'hold', 60, 'squat', 'Keep steady cadence with knees aligned straight over pedals.'),
  ex('badminton-footwork', 'Badminton Agility & Footwork', 'Chidya-Balla Gati-Abhyas', 'Cardio', 'front', 'hold', 60, 'squat', 'Stay low in split-step readiness and lunge cleanly out and back to base.')
];

// Keep backward-compatible export name
export const EXERCISES = BUILTIN_EXERCISES;

// ==================== CUSTOM USER EXERCISES (VALIDATED STORAGE) ====================
export function loadCustomExercises() {
  try {
    const raw = localStorage.getItem(CUSTOM_EXERCISES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAllExercises() {
  return [...loadCustomExercises(), ...BUILTIN_EXERCISES];
}

export function validateAndSaveCustomExercise(input) {
  const englishName = String(input.englishName || '').trim();
  const akhadaName = String(input.akhadaName || '').trim();
  const category = String(input.category || '').trim();
  const cameraAngle = input.cameraAngle === 'front' ? 'front' : 'side';
  const mode = input.mode === 'hold' ? 'hold' : 'reps';
  const defaultReps = parseInt(input.defaultReps, 10);
  const trackingType = TRACKING_PROFILES[input.trackingType] ? input.trackingType : 'squat';
  const cue = String(input.cue || '').trim();

  if (englishName.length < 2) {
    return { ok: false, error: 'Enter a valid English exercise name (at least 2 characters).' };
  }
  if (akhadaName.length < 2) {
    return { ok: false, error: 'Enter the Hindi / Akhada name or closest translation.' };
  }
  if (!EXERCISE_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Select a valid muscle / training category.' };
  }
  if (!Number.isFinite(defaultReps) || defaultReps < 1 || defaultReps > 300) {
    return { ok: false, error: 'Default reps or hold seconds must be between 1 and 300.' };
  }
  if (cue.length < 8) {
    return { ok: false, error: 'Add a short, clear form cue (at least 8 characters) so tracking instructions stay useful.' };
  }

  const all = getAllExercises();
  const duplicate = all.find(
    (item) => item.englishName.toLowerCase() === englishName.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: `"${duplicate.englishName}" already exists in the database.` };
  }

  const newEx = {
    id: `custom-ex-${Date.now()}`,
    englishName,
    akhadaName,
    category,
    cameraAngle,
    mode,
    defaultReps,
    trackingType,
    cue,
    source: 'Custom DB'
  };

  const customList = loadCustomExercises();
  customList.unshift(newEx);
  try {
    localStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(customList));
  } catch {
    return { ok: false, error: 'Could not save to browser storage (quota full).' };
  }

  return { ok: true, exercise: newEx };
}

export function deleteCustomExercise(id) {
  const customList = loadCustomExercises().filter((item) => item.id !== id);
  try {
    localStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(customList));
  } catch {
    // ignore
  }
}