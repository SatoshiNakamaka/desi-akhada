// Client-side Food Camera: Single Photo + <2s Multi-Angle 3D Hover Capture
// Uses Google Gemini Vision REST API with automatic model fallback.

const VISION_MODELS = [
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash'
];

export class FoodScanner {
  constructor(videoEl) {
    this.video = videoEl;
    this.stream = null;
    this.running = false;
    this.hoverCancel = null;

    this.captureCanvas = document.createElement('canvas');
    this.captureCtx = this.captureCanvas.getContext('2d');

    // Tiny grayscale canvas to detect genuine camera movement between hover angles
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

function buildNutritionPrompt(isMultiAngle) {
  const angleNote = isMultiAngle
    ? 'You are given 4 multi-angle frames captured during a 2-second 3D hover sweep over the dish. Use parallax, bowl/plate depth, pile height, and utensil scale across frames to estimate realistic gram weights.'
    : 'You are given a single photo of food. Estimate realistic gram weights using visible plate/bowl/hand scale. If flat angle, occlusion, or deep bowls make portion weight uncertain, set portionConfidence to "low" and needsHoverScan to true.';

  return `${angleNote}
Identify every distinct Indian or global food item visible. Be realistic about Indian household portions (e.g., 1 medium roti ~35-40g, 1 jowar roti ~65g, 1 katori dal ~150g, 1 plate rice ~200g) and account for typical cooking oil/ghee if visibly present.

Return STRICT JSON matching this exact schema (all nutrient numbers for the estimated portion, NOT per 100g):
{
  "dishTitle": "Short meal title",
  "portionConfidence": "high" | "medium" | "low",
  "needsHoverScan": boolean,
  "confidenceReason": "One short sentence explaining portion estimate or why a 3D hover helps",
  "items": [
    {
      "name": "Food item name",
      "estimatedCount": "e.g. 2 medium rotis or 1 katori",
      "grams": number,
      "kcal": number,
      "protein": number,
      "carbs": number,
      "fat": number,
      "fiber": number,
      "sugar": number,
      "calcium": number,
      "iron": number,
      "magnesium": number,
      "phosphorus": number,
      "potassium": number,
      "sodium": number,
      "zinc": number,
      "vitA": number,
      "vitC": number,
      "vitD": number,
      "vitB12": number,
      "folate": number
    }
  ]
}
Units: grams/protein/carbs/fat/fiber/sugar in g; calcium/iron/magnesium/phosphorus/potassium/sodium/zinc/vitC in mg; vitA/vitD/vitB12/folate in mcg. If no food is visible, return an empty items array.`;
}

function parseJsonResponse(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export async function analyzeFoodFrames(base64List, { apiKey, isMultiAngle = false }) {
  const key = (apiKey || '').trim();
  if (!key) {
    throw new Error('Paste your free Gemini API key above to run AI food detection.');
  }

  const parts = [
    { text: buildNutritionPrompt(isMultiAngle) },
    ...base64List.map((b64) => ({
      inline_data: { mime_type: 'image/jpeg', data: b64 }
    }))
  ];

  const payload = {
    contents: [{ parts }],
    generationConfig: {
      responseMimeType: 'application/json'
    }
  };

  let lastError = 'AI request failed.';

  for (const model of VISION_MODELS) {
    const endpoint = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){model}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('AI returned an empty response. Try clearer lighting.');
      const parsed = parseJsonResponse(text);
      parsed.modelUsed = model;
      parsed.isMultiAngle = isMultiAngle;
      return parsed;
    }

    const errBody = await res.json().catch(() => ({}));
    lastError = errBody?.error?.message || `HTTP ${res.status}`;
    // Retry next model only on 404 (unavailable model) or 503 (busy)
    if (res.status !== 404 && res.status !== 503) {
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}
