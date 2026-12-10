// Universal MediaPipe Pose Tracker for Desi Akhada
// Driven by TRACKING_PROFILES from exercises.js so built-in and custom exercises track seamlessly.

import { TRACKING_PROFILES } from './exercises.js';

const VISION_BUNDLE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const WASM_ROOT_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

// Clean upper & lower body skeleton edges
const SKELETON_EDGES = [
  [11, 12],
  [11, 13], [13, 15],
  [12, 14], [14, 16],
  [11, 23], [12, 24],
  [23, 24],
  [23, 25], [25, 27],
  [24, 26], [26, 28]
];

function computeAngle(a, b, c) {
  const rad =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let deg = Math.abs((rad * 180) / Math.PI);
  if (deg > 180) deg = 360 - deg;
  return deg;
}

function avgVisibility(landmarks, indices) {
  let sum = 0;
  for (const idx of indices) {
    const lm = landmarks[idx];
    if (!lm) return 0;
    sum += lm.visibility ?? 1;
  }
  return sum / indices.length;
}

export class PoseTracker {
  constructor(videoEl, canvasEl, stageEl, { onUpdate } = {}) {
    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.stageEl = stageEl;
    this.onUpdate = onUpdate || (() => {});

    this.landmarker = null;
    this.stream = null;
    this.rafId = null;
    this.running = false;
    this.paused = false;

    this.exercise = null;
    this.profile = TRACKING_PROFILES.squat;

    this.resetTrackingState();
  }

  setExercise(exercise) {
    this.exercise = exercise;
    this.profile =
      TRACKING_PROFILES[exercise?.trackingType] || TRACKING_PROFILES.squat;
    this.resetTrackingState();
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    this.lastFrameTime = performance.now();
  }

  resetTrackingState() {
    this.stage = this.profile?.direction === 'up-down' ? 'down' : 'up';
    this.smoothedAngle = null;
    this.holdSeconds = 0;
    this.lastRepAt = 0;
    this.lastVideoTime = -1;
    this.lastFrameTime = performance.now();
  }

  async ensureModelLoaded() {
    if (this.landmarker) return;
    const visionModule = await import(VISION_BUNDLE_URL);
    const { FilesetResolver, PoseLandmarker } = visionModule;
    const wasmFileset = await FilesetResolver.forVisionTasks(WASM_ROOT_URL);

    try {
      this.landmarker = await PoseLandmarker.createFromOptions(wasmFileset, {
        baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
    } catch {
      // Fallback cleanly to CPU if WebGL/GPU delegate is unavailable
      this.landmarker = await PoseLandmarker.createFromOptions(wasmFileset, {
        baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'CPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
    }
  }

  async start() {
    if (this.running) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Webcam access is not supported in this browser.');
    }

    await this.ensureModelLoaded();

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });

    this.video.srcObject = this.stream;
    await new Promise((resolve) => {
      if (this.video.readyState >= 1) resolve();
      else this.video.onloadedmetadata = () => resolve();
    });
    await this.video.play();

    this.syncCanvasSize();
    this.running = true;
    this.paused = false;
    this.resetTrackingState();
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.video.srcObject = null;
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  syncCanvasSize() {
    const w = this.video.videoWidth || 1280;
    const h = this.video.videoHeight || 720;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  // Auto-select left or right landmark triplet based on camera visibility
  pickBestJoints(landmarks) {
    const leftJoints = this.profile.joints || [23, 25, 27];
    const rightJoints = leftJoints.map((i) => (i % 2 === 1 ? i + 1 : i));

    const leftVis = avgVisibility(landmarks, leftJoints);
    const rightVis = avgVisibility(landmarks, rightJoints);

    const chosen = rightVis > leftVis ? rightJoints : leftJoints;
    const bestVis = Math.max(leftVis, rightVis);
    return { indices: chosen, visibility: bestVis };
  }

  evaluatePose(landmarks, dtSec) {
    const { indices, visibility } = this.pickBestJoints(landmarks);
    if (visibility < 0.45) {
      return {
        angle: null,
        isGoodForm: false,
        feedback: 'Step back so full body is visible',
        repIncrement: false,
        holdSeconds: this.holdSeconds,
        activeJoints: indices
      };
    }

    const [ia, ib, ic] = indices;
    const rawAngle = computeAngle(landmarks[ia], landmarks[ib], landmarks[ic]);

    // Smooth angle to eliminate landmark jitter
    this.smoothedAngle =
      this.smoothedAngle === null
        ? rawAngle
        : this.smoothedAngle * 0.45 + rawAngle * 0.55;

    const angle = Math.round(this.smoothedAngle);
    const now = performance.now();
    const isHoldExercise =
      this.exercise?.mode === 'hold' || this.profile.direction === 'hold';

    let repIncrement = false;
    let isGoodForm = true;
    let feedback = 'Good form — keep moving';

    // 1. HOLD / TIMED EXERCISES
    if (isHoldExercise) {
      if (this.profile.direction === 'hold') {
        const minG = this.profile.minGood ?? 150;
        const maxG = this.profile.maxGood ?? 185;
        isGoodForm = angle >= minG && angle <= maxG;

        if (isGoodForm) {
          this.holdSeconds += dtSec;
          feedback = 'Solid hold — brace core';
        } else if (this.exercise?.trackingType === 'squat_hold') {
          feedback = angle > maxG ? 'Drop hips lower to 90°' : 'Raise hips slightly';
        } else {
          feedback = 'Keep shoulders, hips & ankles straight';
        }
      } else {
        // Active timed conditioning (e.g., skipping, shadow boxing, running)
        this.holdSeconds += dtSec;
        isGoodForm = true;
        feedback = 'Active pace — keep rhythm steady';
      }

      return {
        angle,
        isGoodForm,
        feedback,
        repIncrement: false,
        holdSeconds: this.holdSeconds,
        activeJoints: indices
      };
    }

    // 2. REP EXERCISES: UP-DOWN (e.g., lateral raises, jumping jacks, flys)
    if (this.profile.direction === 'up-down') {
      const low = this.profile.downAngle ?? 35;
      const high = this.profile.upAngle ?? 85;

      if (angle >= high) {
        this.stage = 'up';
        feedback = 'Peak reached — lower with control';
      } else if (angle <= low && this.stage === 'up') {
        if (now - this.lastRepAt > 350) {
          this.stage = 'down';
          this.lastRepAt = now;
          repIncrement = true;
          feedback = 'Clean rep!';
        }
      } else {
        feedback = this.stage === 'down' ? 'Lift smoothly to target height' : 'Control the descent';
      }

      return {
        angle,
        isGoodForm,
        feedback,
        repIncrement,
        holdSeconds: this.holdSeconds,
        activeJoints: indices
      };
    }

    // 3. REP EXERCISES: DOWN-UP (squats, push-ups, pulls, curls, hinges, presses)
    const downT = this.profile.downAngle ?? 95;
    const upT = this.profile.upAngle ?? 155;

    // Extra posture check for push-ups / planks: detect sagging hips
    if (this.exercise?.trackingType === 'push') {
      const hipSide = indices[0] % 2 === 1 ? [11, 23, 27] : [12, 24, 28];
      if (avgVisibility(landmarks, hipSide) > 0.5) {
        const bodyLine = computeAngle(
          landmarks[hipSide[0]],
          landmarks[hipSide[1]],
          landmarks[hipSide[2]]
        );
        if (bodyLine < 145) {
          isGoodForm = false;
          feedback = 'Brace core — keep hips aligned';
        }
      }
    }

    if (angle <= downT) {
      this.stage = 'down';
      if (isGoodForm) feedback = 'Good depth — drive cleanly up';
    } else if (angle >= upT && this.stage === 'down') {
      if (now - this.lastRepAt > 350) {
        this.stage = 'up';
        this.lastRepAt = now;
        repIncrement = true;
        feedback = 'Clean rep!';
      }
    } else if (isGoodForm) {
      feedback =
        this.stage === 'up'
          ? 'Control the eccentric lower'
          : 'Finish full extension';
    }

    return {
      angle,
      isGoodForm,
      feedback,
      repIncrement,
      holdSeconds: this.holdSeconds,
      activeJoints: indices
    };
  }

  drawSkeleton(landmarks, activeJoints, angle, isGoodForm) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!landmarks) return;

    const lineColor = isGoodForm ? '#22c55e' : '#ef4444';

    // Mirror X to match mirrored #webcam video
    const pt = (idx) => {
      const lm = landmarks[idx];
      return { x: (1 - lm.x) * w, y: lm.y * h, v: lm.visibility ?? 1 };
    };

    // Draw body edges
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = lineColor;

    for (const [a, b] of SKELETON_EDGES) {
      const p1 = pt(a);
      const p2 = pt(b);
      if (p1.v < 0.4 || p2.v < 0.4) continue;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Draw joints
    const activeSet = new Set(activeJoints || []);
    for (let i = 11; i <= 28; i++) {
      const p = pt(i);
      if (p.v < 0.4) continue;
      const isPrimary = activeSet.has(i);
      ctx.beginPath();
      ctx.arc(p.x, p.y, isPrimary ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = isPrimary ? '#f59e0b' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isPrimary ? '#ea580c' : lineColor;
      ctx.stroke();
    }

    // Draw live angle badge at the pivot joint (middle joint of triplet)
    if (angle !== null && activeJoints?.length === 3) {
      const pivot = pt(activeJoints[1]);
      if (pivot.v >= 0.4) {
        const label = `${angle}°`;
        ctx.font = '700 18px Outfit, sans-serif';
        const tw = ctx.measureText(label).width;
        const bx = pivot.x + 14;
        const by = pivot.y - 26;

        ctx.fillStyle = 'rgba(34, 18, 8, 0.86)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 18, 28, 8);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.fillText(label, bx + 9, by + 20);
      }
    }
  }

  loop() {
    if (!this.running) return;

    const now = performance.now();
    const dtSec = Math.min(0.25, Math.max(0, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (
      this.landmarker &&
      this.video.readyState >= 2 &&
      this.video.currentTime !== this.lastVideoTime
    ) {
      this.lastVideoTime = this.video.currentTime;
      this.syncCanvasSize();

      const result = this.landmarker.detectForVideo(this.video, now);
      const landmarks = result?.landmarks?.[0] || null;

      if (!landmarks) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        if (!this.paused) {
          this.onUpdate({
            angle: null,
            isGoodForm: false,
            feedback: 'Step into frame to begin',
            repIncrement: false,
            holdSeconds: this.holdSeconds
          });
        }
      } else if (this.paused) {
        this.drawSkeleton(landmarks, [], null, true);
      } else {
        const evalRes = this.evaluatePose(landmarks, dtSec);
        this.drawSkeleton(
          landmarks,
          evalRes.activeJoints,
          evalRes.angle,
          evalRes.isGoodForm
        );
        this.onUpdate(evalRes);
      }
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }
}