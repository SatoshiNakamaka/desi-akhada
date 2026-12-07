// MediaPipe Pose Landmark Reference:
// 11/12 = Left/Right Shoulder | 13/14 = Elbow | 15/16 = Wrist
// 23/24 = Left/Right Hip      | 25/26 = Knee  | 27/28 = Ankle

export const EXERCISES = [
  {
    id: 'squat',
    englishName: 'Bodyweight / Barbell Squat',
    akhadaName: 'Baithak',
    category: 'Legs',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 15,
    cue: 'Stand sideways so your hip, knee, and ankle are clearly visible.',
    primary: { left: [23, 25, 27], right: [24, 26, 28] },
    direction: 'down',
    downAngle: 100,
    upAngle: 158,
    formChecks: [
      {
        left: [11, 23, 25],
        right: [12, 24, 26],
        min: 55,
        max: 185,
        message: 'Keep chest upright — avoid collapsing forward'
      }
    ]
  },
  {
    id: 'pushup',
    englishName: 'Push-Up',
    akhadaName: 'Sadharan Dand',
    category: 'Push',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 12,
    cue: 'Place camera low on the floor to your side showing head to ankles.',
    primary: { left: [11, 13, 15], right: [12, 14, 16] },
    direction: 'down',
    downAngle: 95,
    upAngle: 155,
    formChecks: [
      {
        left: [11, 23, 27],
        right: [12, 24, 28],
        min: 150,
        max: 195,
        message: 'Engage core — keep hips in line with shoulders'
      }
    ]
  },
  {
    id: 'hindu-pushup',
    englishName: 'Dive Bomber / Hindu Push-Up',
    akhadaName: 'Ram Murti Dand',
    category: 'Push',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 10,
    cue: 'Side view. Swoop chest low from pike into cobra, then push back.',
    primary: { left: [11, 13, 15], right: [12, 14, 16] },
    direction: 'down',
    downAngle: 100,
    upAngle: 155,
    formChecks: [
      {
        left: [11, 23, 25],
        right: [12, 24, 26],
        min: 70,
        max: 195,
        message: 'Control the swoop through full range'
      }
    ]
  },
  {
    id: 'lunge',
    englishName: 'Forward / Split Lunge',
    akhadaName: 'Jaanu Baithak',
    category: 'Legs',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 12,
    cue: 'Side profile. Drop your back knee smoothly while keeping torso tall.',
    primary: { left: [23, 25, 27], right: [24, 26, 28] },
    direction: 'down',
    downAngle: 105,
    upAngle: 158,
    formChecks: [
      {
        left: [11, 23, 25],
        right: [12, 24, 26],
        min: 75,
        max: 185,
        message: 'Keep your torso upright'
      }
    ]
  },
  {
    id: 'deadlift',
    englishName: 'Romanian Deadlift / Hip Hinge',
    akhadaName: 'Bhumi Uthav',
    category: 'Pull',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 12,
    cue: 'Side view. Hinge backward at the hips with soft knees and flat back.',
    primary: { left: [11, 23, 25], right: [12, 24, 26] },
    direction: 'down',
    downAngle: 112,
    upAngle: 162,
    formChecks: [
      {
        left: [23, 25, 27],
        right: [24, 26, 28],
        min: 135,
        max: 185,
        message: 'Hinge at hips — do not turn it into a deep squat'
      }
    ]
  },
  {
    id: 'bicep-curl',
    englishName: 'Bicep Curl',
    akhadaName: 'Bhuja Bal',
    category: 'Pull',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 12,
    cue: 'Turn slightly sideways so shoulder, elbow, and wrist are clear.',
    primary: { left: [11, 13, 15], right: [12, 14, 16] },
    direction: 'down',
    downAngle: 52,
    upAngle: 148,
    formChecks: [
      {
        left: [23, 11, 13],
        right: [24, 12, 14],
        min: 0,
        max: 38,
        message: 'Pin your elbow to your ribs — stop swinging'
      }
    ]
  },
  {
    id: 'overhead-press',
    englishName: 'Overhead Shoulder Press',
    akhadaName: 'Mugdar / Gada Press',
    category: 'Push',
    cameraAngle: 'front',
    mode: 'reps',
    defaultReps: 12,
    cue: 'Face the camera. Press from shoulder height to full lockout overhead.',
    primary: { left: [11, 13, 15], right: [12, 14, 16] },
    direction: 'up',
    upAngle: 158,
    downAngle: 95,
    formChecks: [
      {
        left: [23, 11, 13],
        right: [24, 12, 14],
        min: 60,
        max: 185,
        message: 'Do not drop elbows below shoulder line'
      }
    ]
  },
  {
    id: 'lateral-raise',
    englishName: 'Lateral Raise',
    akhadaName: 'Kandha Uthav',
    category: 'Push',
    cameraAngle: 'front',
    mode: 'reps',
    defaultReps: 15,
    cue: 'Face the camera. Lift arms smoothly to shoulder height.',
    primary: { left: [23, 11, 13], right: [24, 12, 14] },
    direction: 'up',
    upAngle: 78,
    downAngle: 28,
    formChecks: [
      {
        left: [11, 13, 15],
        right: [12, 14, 16],
        min: 135,
        max: 185,
        message: 'Keep arms nearly straight with a slight elbow bend'
      }
    ]
  },
  {
    id: 'glute-bridge',
    englishName: 'Glute Bridge',
    akhadaName: 'Setu Bandh',
    category: 'Legs',
    cameraAngle: 'side',
    mode: 'reps',
    defaultReps: 15,
    cue: 'Lie on your back sideways to the camera and drive hips upward.',
    primary: { left: [11, 23, 25], right: [12, 24, 26] },
    direction: 'up',
    upAngle: 162,
    downAngle: 132,
    formChecks: []
  },
  {
    id: 'plank',
    englishName: 'Plank Hold',
    akhadaName: 'Sthir Dand',
    category: 'Core',
    cameraAngle: 'side',
    mode: 'hold',
    defaultReps: 30,
    cue: 'Side view. Timer counts only while your body holds a straight line.',
    primary: { left: [11, 23, 27], right: [12, 24, 28] },
    direction: 'hold',
    formChecks: [
      {
        left: [11, 23, 27],
        right: [12, 24, 28],
        min: 155,
        max: 192,
        message: 'Straighten your hips — do not sag or pike'
      }
    ]
  },
  {
    id: 'wall-sit',
    englishName: 'Wall Sit Hold',
    akhadaName: 'Bhitti Baithak',
    category: 'Legs',
    cameraAngle: 'side',
    mode: 'hold',
    defaultReps: 30,
    cue: 'Side view against a wall. Keep knees near 90 degrees to run the timer.',
    primary: { left: [23, 25, 27], right: [24, 26, 28] },
    direction: 'hold',
    formChecks: [
      {
        left: [23, 25, 27],
        right: [24, 26, 28],
        min: 72,
        max: 112,
        message: 'Drop hips until thighs are parallel to the floor'
      }
    ]
  },
  {
    id: 'jumping-jacks',
    englishName: 'Jumping Jacks',
    akhadaName: 'Uchal Kood',
    category: 'Cardio',
    cameraAngle: 'front',
    mode: 'reps',
    defaultReps: 25,
    cue: 'Face the camera with full body in frame. Raise arms fully overhead.',
    primary: { left: [23, 11, 15], right: [24, 12, 16] },
    direction: 'up',
    upAngle: 145,
    downAngle: 42,
    formChecks: []
  }
];
