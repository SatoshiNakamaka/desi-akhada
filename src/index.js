// Swasthya Cloudflare Worker Backend (Auth + Cloud Sync + AI Food Scanner Proxy)

import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  normalizeEmail,
  isValidEmail,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  sha256Hex,
  getCookie,
  buildSessionCookie
} from './auth.js';

const MAX_SYNC_BYTES = 2 * 1024 * 1024; // 2 MB limit per user snapshot
const MAX_SCAN_FRAMES = 4;
const MAX_SCAN_BYTES = 6 * 1024 * 1024; // 6 MB max image payload
const VISION_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite'
];

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function createSession(env, userId, requestUrl) {
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_SECONDS * 1000;

  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  )
    .bind(tokenHash, userId, expiresAt, now)
    .run();

  return buildSessionCookie(token, SESSION_TTL_SECONDS, requestUrl);
}

async function getAuthenticatedUser(request, env) {
  const rawToken = getCookie(request, SESSION_COOKIE_NAME);
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const row = await env.DB.prepare(
    `SELECT u.id, u.name, u.email, s.expires_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first();

  if (!row) return null;

  if (Number(row.expires_at) <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .run();
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email
  };
}

async function handleHealth(env) {
  try {
    await env.DB.prepare('SELECT 1').first();
    let tablesReady = true;
    try {
      await env.DB.prepare('SELECT 1 FROM users LIMIT 1').first();
    } catch {
      tablesReady = false;
    }
    return jsonResponse({
      ok: true,
      service: 'swasthya-api',
      db: 'connected',
      tablesReady,
      aiScanner: Boolean(env.GEMINI_API_KEY)
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: `Database error: ${err?.message || 'not initialized'}` },
      500
    );
  }
}

async function handleRegister(request, env) {
  const body = await readJson(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON request body.' }, 400);

  const name = String(body.name || '').trim();
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');

  if (name.length < 2 || name.length > 60) {
    return jsonResponse({ error: 'Enter your name (2 to 60 characters).' }, 400);
  }
  if (!isValidEmail(email)) {
    return jsonResponse({ error: 'Enter a valid email address.' }, 400);
  }
  if (password.length < 8) {
    return jsonResponse({ error: 'Password must be at least 8 characters long.' }, 400);
  }
  if (password.length > 128) {
    return jsonResponse({ error: 'Password is too long.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?')
    .bind(email)
    .first();
  if (existing) {
    return jsonResponse({ error: 'An account with this email already exists. Try logging in.' }, 409);
  }

  const userId = crypto.randomUUID();
  const now = Date.now();
  const { hashHex, saltHex } = await hashPassword(password);

  try {
    await env.DB.prepare(
      'INSERT INTO users (id, name, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(userId, name, email, hashHex, saltHex, now)
      .run();
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg.includes('UNIQUE')) {
      return jsonResponse({ error: 'An account with this email already exists.' }, 409);
    }
    throw err;
  }

  if (body.initialData && typeof body.initialData === 'object') {
    const serialized = JSON.stringify(body.initialData);
    if (serialized.length <= MAX_SYNC_BYTES) {
      await env.DB.prepare(
        'INSERT INTO user_state (user_id, data_json, updated_at) VALUES (?, ?, ?)'
      )
        .bind(userId, serialized, now)
        .run();
    }
  }

  const cookieHeader = await createSession(env, userId, request.url);
  return jsonResponse(
    { user: { id: userId, name, email } },
    201,
    { 'Set-Cookie': cookieHeader }
  );
}

async function handleLogin(request, env) {
  const body = await readJson(request);
  if (!body) return jsonResponse({ error: 'Invalid JSON request body.' }, 400);

  const email = normalizeEmail(body.email);
  const password = String(body.password || '');

  if (!isValidEmail(email) || !password) {
    return jsonResponse({ error: 'Enter both your email and password.' }, 400);
  }

  const row = await env.DB.prepare(
    'SELECT id, name, email, password_hash, password_salt FROM users WHERE email = ?'
  )
    .bind(email)
    .first();

  if (!row) {
    return jsonResponse({ error: 'Incorrect email or password.' }, 401);
  }

  const valid = await verifyPassword(password, row.password_hash, row.password_salt);
  if (!valid) {
    return jsonResponse({ error: 'Incorrect email or password.' }, 401);
  }

  const cookieHeader = await createSession(env, row.id, request.url);
  return jsonResponse(
    { user: { id: row.id, name: row.name, email: row.email } },
    200,
    { 'Set-Cookie': cookieHeader }
  );
}

async function handleLogout(request, env) {
  const rawToken = getCookie(request, SESSION_COOKIE_NAME);
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .run();
  }

  const clearCookie = buildSessionCookie('', 0, request.url);
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearCookie });
}

async function handleMe(request, env) {
  const user = await getAuthenticatedUser(request, env);
  return jsonResponse({ user });
}

async function handleGetSync(request, env) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) return jsonResponse({ error: 'Not signed in.' }, 401);

  const row = await env.DB.prepare(
    'SELECT data_json, updated_at FROM user_state WHERE user_id = ?'
  )
    .bind(user.id)
    .first();

  if (!row) {
    return jsonResponse({ data: null, updatedAt: 0 });
  }

  let parsed = null;
  try {
    parsed = JSON.parse(row.data_json);
  } catch {
    parsed = null;
  }

  return jsonResponse({
    data: parsed,
    updatedAt: Number(row.updated_at) || 0
  });
}

async function handlePutSync(request, env) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) return jsonResponse({ error: 'Not signed in.' }, 401);

  const body = await readJson(request);
  if (!body || typeof body.data !== 'object' || body.data === null) {
    return jsonResponse({ error: 'Missing sync data object.' }, 400);
  }

  const serialized = JSON.stringify(body.data);
  if (serialized.length > MAX_SYNC_BYTES) {
    return jsonResponse({ error: 'Sync payload exceeds 2 MB limit.' }, 413);
  }

  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO user_state (user_id, data_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       data_json = excluded.data_json,
       updated_at = excluded.updated_at`
  )
    .bind(user.id, serialized, now)
    .run();

  return jsonResponse({ ok: true, updatedAt: now });
}

// ==================== AI FOOD SCANNER PROXY (/api/scan-food) ====================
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
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Invalid JSON');
  }
}

async function handleScanFood(request, env) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Sign in to your Swasthya account to use AI Plate Scanning.' }, 401);
  }

  const apiKey = String(env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (!apiKey) {
    return jsonResponse(
      { error: 'AI scanner is not configured on the server yet (missing GEMINI_API_KEY secret).' },
      503
    );
  }
  if (/[^\x21-\x7E]/.test(apiKey)) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY has invalid characters or spaces. Re-paste only the raw key starting with AIza in Cloudflare Secrets.' },
      500
    );
  }

  const body = await readJson(request);
  const frames = Array.isArray(body?.frames) ? body.frames : [];
  const isMultiAngle = Boolean(body?.isMultiAngle);

  if (!frames.length || frames.length > MAX_SCAN_FRAMES) {
    return jsonResponse({ error: 'Provide between 1 and 4 food images.' }, 400);
  }

  let totalBytes = 0;
  for (const frame of frames) {
    if (typeof frame !== 'string' || !frame.length) {
      return jsonResponse({ error: 'Invalid image frame.' }, 400);
    }
    totalBytes += frame.length;
  }
  if (totalBytes > MAX_SCAN_BYTES) {
    return jsonResponse({ error: 'Uploaded images are too large.' }, 413);
  }

  const parts = [
    { text: buildNutritionPrompt(isMultiAngle) },
    ...frames.map((b64) => ({
      inline_data: { mime_type: 'image/jpeg', data: b64 }
    }))
  ];

  const payload = {
    contents: [{ parts }],
    generationConfig: {
      responseMimeType: 'application/json'
    }
  };

  let lastError = 'AI food analysis failed.';

  for (const model of VISION_MODELS) {
    const endpoint = [
      'https:',
      '',
      'generativelanguage' + '.googleapis.com',
      'v1beta',
      'models',
      `${model}:generateContent`
    ].join('/');
    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(payload)
      });
    } catch (fetchErr) {
      lastError = `Gemini connection error: ${fetchErr?.message || 'network failure'}`;
      continue;
    }

    if (res.ok) {
      const json = await res.json();
      const partsOut = json?.candidates?.[0]?.content?.parts || [];
      const answerPart = partsOut.find((p) => p?.text && !p?.thought) || partsOut.find((p) => p?.text);
      const text = answerPart?.text || '';
      if (!text) {
        return jsonResponse({ error: 'AI returned an empty response. Try clearer lighting.' }, 502);
      }
      try {
        const parsed = parseJsonResponse(text);
        parsed.modelUsed = model;
        parsed.isMultiAngle = isMultiAngle;
        return jsonResponse(parsed, 200);
      } catch {
        return jsonResponse({ error: 'Could not parse AI nutrition data. Please try again.' }, 502);
      }
    }

    const errBody = await res.json().catch(() => ({}));
    lastError = errBody?.error?.message || `AI service error (HTTP ${res.status})`;
    if (res.status !== 404 && res.status !== 429 && res.status !== 503) {
      return jsonResponse({ error: lastError }, 502);
    }
  }

  return jsonResponse({ error: lastError }, 502);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/health' && method === 'GET') {
          return await handleHealth(env);
        }
        if (pathname === '/api/auth/register' && method === 'POST') {
          return await handleRegister(request, env);
        }
        if (pathname === '/api/auth/login' && method === 'POST') {
          return await handleLogin(request, env);
        }
        if (pathname === '/api/auth/logout' && method === 'POST') {
          return await handleLogout(request, env);
        }
        if (pathname === '/api/auth/me' && method === 'GET') {
          return await handleMe(request, env);
        }
        if (pathname === '/api/sync' && method === 'GET') {
          return await handleGetSync(request, env);
        }
        if (pathname === '/api/sync' && method === 'PUT') {
          return await handlePutSync(request, env);
        }
        if (pathname === '/api/scan-food' && method === 'POST') {
          return await handleScanFood(request, env);
        }
        return jsonResponse({ error: 'API route not found.' }, 404);
      } catch (err) {
        console.error('API Error:', err);
        const rawMsg = String(err?.message || 'Unexpected error');
        const safeMsg = env?.GEMINI_API_KEY
          ? rawMsg.replaceAll(String(env.GEMINI_API_KEY), '[REDACTED]')
          : rawMsg;
        return jsonResponse({ error: `Server error: ${safeMsg}` }, 500);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not found', { status: 404 });
  }
};