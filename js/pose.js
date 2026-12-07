import {
  PoseLandmarker,
  FilesetResolver
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task';
const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';

const SKELETON_PAIRS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28]
];

function computeAngle(a, b, c) {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let deg = Math.abs((radians * 180) / Math.PI);
  if (deg > 180) deg = 360 - deg;
  return deg;
}

function avgVisibility(landmarks, triplet) {
  return (
    ((landmarks[triplet[0]]?.visibility ?? 0) +
      (landmarks[triplet[1]]?.visibility ?? 0) +
      (landmarks[triplet[2]]?.visibility ?? 0)) /
    3
  );
}

export class PoseTracker {
  constructor(videoEl, canvasEl, stageEl, callbacks) {
    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.stage = stageEl;
    this.callbacks = callbacks;

    this.landmarker = null;
    this.stream = null;
    this.rafId = null;
    this.running = false;
    this.paused = false;

    this.exercise = null;
    this.lastVideoTime = -1;
    this.lastFrameTimestamp = 0;

    this.stageState = 'up';
    this.smoothedAngle = null;
    this.holdAccum = 0;
  }

  async loadModel() {
    if (this.landmarker) return;
    const vision = await FilesetResolver.forVisionTasks(WASM_URL);
    try {
      this.landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1
      });
    } catch {
      // Fallback to CPU if WebGL delegate is unavailable
      this.landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
        runningMode: 'VIDEO',
        numPoses: 1
      });
    }
  }

  setExercise(ex) {
    this.exercise = ex;
    this.resetTrackingState();
  }

  resetTrackingState() {
    this.stageState = this.exercise?.direction === 'up' ? 'down' : 'up';
    this.smoothedAngle = null;
    this.holdAccum = 0;
  }

  setPaused(flag) {
    this.paused = flag;
  }

  async start() {
    await this.loadModel();
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    this.video.srcObject = this.stream;

    await new Promise((resolve) => {
      this.video.onloadedmetadata = () => resolve();
    });

    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;
    this.stage.style.aspectRatio = `${this.video.videoWidth} / ${this.video.videoHeight}`;

    this.running = true;
    this.lastVideoTime = -1;
    this.lastFrameTimestamp = performance.now();
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.video.srcObject = null;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  loop = () => {
    if (!this.running) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastFrameTimestamp) / 1000, 0.2);
    this.lastFrameTimestamp = now;

    if (
      this.video.readyState >= 2 &&
      this.video.currentTime !== this.lastVideoTime
    ) {
      this.lastVideoTime = this.video.currentTime;
      const result = this.landmarker.detectForVideo(this.video, now);
      this.handleResult(result, dt);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  handleResult(result, dt) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.clearRect(0, 0, w, h);

    const landmarks = result.landmarks?.[0];
    if (!landmarks || !this.exercise) {
      this.callbacks.onUpdate({
        angle: null,
        isGoodForm: false,
        feedback: 'Step back so your full body is in view',
        repIncrement: false,
        holdSeconds: this.holdAccum
      });
      return;
    }

    // Choose whichever side (left or right) has higher landmark visibility
    const leftVis = avgVisibility(landmarks, this.exercise.primary.left);
    const rightVis = avgVisibility(landmarks, this.exercise.primary.right);
    const side = leftVis >= rightVis ? 'left' : 'right';
    const primaryTriplet = this.exercise.primary[side];

    if (Math.max(leftVis, rightVis) < 0.45) {
      this.drawSkeleton(landmarks, w, h, new Set(), primaryTriplet, null);
      this.callbacks.onUpdate({
        angle: null,
        isGoodForm: false,
        feedback: 'Adjust position — key joints partially hidden',
        repIncrement: false,
        holdSeconds: this.holdAccum
      });
      return;
    }

    const rawAngle = computeAngle(
      landmarks[primaryTriplet[0]],
      landmarks[primaryTriplet[1]],
      landmarks[primaryTriplet[2]]
    );
    this.smoothedAngle =
      this.smoothedAngle === null
        ? rawAngle
        : this.smoothedAngle * 0.55 + rawAngle * 0.45;
    const angle = Math.round(this.smoothedAngle);

    // Evaluate form checks
    const badJoints = new Set();
    let warning = '';
    for (const check of this.exercise.formChecks) {
      const triplet = check[side];
      if (avgVisibility(landmarks, triplet) < 0.45) continue;
      const checkAngle = computeAngle(
        landmarks[triplet[0]],
        landmarks[triplet[1]],
        landmarks[triplet[2]]
      );
      if (checkAngle < check.min || checkAngle > check.max) {
        triplet.forEach((idx) => badJoints.add(idx));
        if (!warning) warning = check.message;
      }
    }

    const isGoodForm = badJoints.size === 0;
    let repIncrement = false;

    if (!this.paused) {
      if (this.exercise.mode === 'hold') {
        if (isGoodForm) {
          this.holdAccum += dt;
        }
      } else if (this.exercise.direction === 'down') {
        if (angle <= this.exercise.downAngle) {
          this.stageState = 'down';
        } else if (this.stageState === 'down' && angle >= this.exercise.upAngle) {
          this.stageState = 'up';
          repIncrement = true;
        }
      } else if (this.exercise.direction === 'up') {
        if (angle >= this.exercise.upAngle) {
          this.stageState = 'up';
        } else if (this.stageState === 'up' && angle <= this.exercise.downAngle) {
          this.stageState = 'down';
          repIncrement = true;
        }
      }
    }

    this.drawSkeleton(landmarks, w, h, badJoints, primaryTriplet, angle);

    this.callbacks.onUpdate({
      angle,
      isGoodForm,
      feedback: warning || 'Good posture — keep moving smoothly',
      repIncrement,
      holdSeconds: this.holdAccum
    });
  }

  drawSkeleton(landmarks, w, h, badJoints, primaryTriplet, angle) {
    const ctx = this.ctx;
    const toPoint = (idx) => ({
      x: (1 - landmarks[idx].x) * w, // Mirror X to match CSS-mirrored video
      y: landmarks[idx].y * h,
      vis: landmarks[idx].visibility ?? 1
    });

    // Draw bones
    ctx.lineCap = 'round';
    for (const [i, j] of SKELETON_PAIRS) {
      const a = toPoint(i);
      const b = toPoint(j);
      if (a.vis < 0.35 || b.vis < 0.35) continue;

      const isBad = badJoints.has(i) && badJoints.has(j);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineWidth = isBad ? 7 : 5;
      ctx.strokeStyle = isBad ? '#ef4444' : '#22c55e';
      ctx.stroke();
    }

    // Draw joint circles
    const keyIndices = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    for (const idx of keyIndices) {
      const p = toPoint(idx);
      if (p.vis < 0.35) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = badJoints.has(idx) ? '#ef4444' : '#e5a924';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1b1613';
      ctx.stroke();
    }

    // Draw readable live angle badge beside primary joint
    if (angle !== null && primaryTriplet) {
      const vertex = toPoint(primaryTriplet[1]);
      const label = `${angle}°`;
      ctx.font = '700 18px Outfit, system-ui, sans-serif';
      const padX = 10;
      const textW = ctx.measureText(label).width;
      const bx = vertex.x + 14;
      const by = vertex.y - 16;

      ctx.fillStyle = 'rgba(27, 22, 19, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, by - 16, textW + padX * 2, 28, 8);
      ctx.fill();

      ctx.fillStyle = '#faf6ee';
      ctx.fillText(label, bx + padX, by + 4);
    }
  }
}
