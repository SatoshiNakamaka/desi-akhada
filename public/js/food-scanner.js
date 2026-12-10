// Client-side Food Camera: Single Photo + <2s Multi-Angle 3D Hover Capture
// Sends frames to Swasthya's private Cloudflare backend (/api/scan-food) — no user API key required.

export class FoodScanner {
  constructor(videoEl) {
    this.video = videoEl;
    this.stream = null;
    this.running = false;
    this.hoverCancel = null;

    this.captureCanvas = document.createElement('canvas');
    this.captureCtx = this.captureCanvas.getContext('2d');

    this.diffCanvas = document.createElement('canvas');
    this.diffCanvas.width = 32;
    this.diffCanvas.height = 32;
    this.diffCtx = this.diffCanvas.getContext('2d', { willReadFrequently: true });
  }

  async start() {
    if (this.running) return;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
    } catch {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
    }

    this.video.srcObject = this.stream;
    await new Promise((resolve) => {
      this.video.onloadedmetadata = () => resolve();
    });
    this.running = true;
  }

  stop() {
    if (this.hoverCancel) {
      this.hoverCancel();
      this.hoverCancel = null;
    }
    this.running = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.video.srcObject = null;
  }

  grabFrameBase64(maxWidth = 900, quality = 0.82) {
    const vw = this.video.videoWidth || 640;
    const vh = this.video.videoHeight || 480;
    const scale = Math.min(1, maxWidth / vw);
    this.captureCanvas.width = Math.round(vw * scale);
    this.captureCanvas.height = Math.round(vh * scale);
    this.captureCtx.drawImage(
      this.video,
      0,
      0,
      this.captureCanvas.width,
      this.captureCanvas.height
    );
    return this.captureCanvas.toDataURL('image/jpeg', quality).split(',')[1];
  }

  getMotionSignature() {
    this.diffCtx.drawImage(this.video, 0, 0, 32, 32);
    const data = this.diffCtx.getImageData(0, 0, 32, 32).data;
    const lum = new Uint8Array(1024);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      lum[j] = (data[i] * 3 + data[i + 1] * 6 + data[i + 2]) / 10;
    }
    return lum;
  }

  static frameDelta(a, b) {
    if (!a || !b) return 999;
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += Math.abs(a[i] - b[i]);
    }
    return sum / a.length;
  }

  // Captures 4 multi-angle keyframes in ~1.6 to 1.9 seconds while user hovers over dish
  captureHoverSequence({ onProgress }) {
    return new Promise((resolve, reject) => {
      if (!this.running) {
        reject(new Error('Camera is not active.'));
        return;
      }

      const TARGET_FRAMES = 4;
      const MAX_DURATION_MS = 1900;
      const MIN_STEP_MS = 380;
      const frames = [];
      let lastSig = null;
      let lastCaptureAt = 0;
      const startedAt = performance.now();
      let cancelled = false;

      this.hoverCancel = () => {
        cancelled = true;
      };

      const tick = () => {
        if (cancelled) {
          reject(new Error('Hover scan cancelled.'));
          return;
        }

        const now = performance.now();
        const elapsed = now - startedAt;
        const timePct = Math.min(100, (elapsed / MAX_DURATION_MS) * 100);

        const sig = this.getMotionSignature();
        const delta = FoodScanner.frameDelta(sig, lastSig);
        const sinceLast = now - lastCaptureAt;

        const shouldCapture =
          frames.length === 0 ||
          (sinceLast >= MIN_STEP_MS && delta > 7.5) ||
          sinceLast >= MAX_DURATION_MS / TARGET_FRAMES;

        if (shouldCapture && frames.length < TARGET_FRAMES) {
          frames.push(this.grabFrameBase64(768, 0.78));
          lastSig = sig;
          lastCaptureAt = now;
        }

        const framePct = (frames.length / TARGET_FRAMES) * 100;
        const pct = Math.min(100, Math.max(timePct, framePct));
        onProgress?.(Math.round(pct), frames.length, TARGET_FRAMES);

        if (frames.length >= TARGET_FRAMES || elapsed >= MAX_DURATION_MS) {
          this.hoverCancel = null;
          onProgress?.(100, frames.length, TARGET_FRAMES);
          resolve(frames);
          return;
        }

        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });
  }
}

export async function fileToBase64(file, maxWidth = 960) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.84).split(',')[1]);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image file.'));
    };
    img.src = url;
  });
}

export async function analyzeFoodFrames(base64List, { isMultiAngle = false } = {}) {
  const res = await fetch('/api/scan-food', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      frames: base64List,
      isMultiAngle
    })
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('AI scanner requires your Cloudflare server (open your live Cloudflare URL or run npm run dev).');
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `AI scan failed (HTTP ${res.status})`);
  }
  return data;
}