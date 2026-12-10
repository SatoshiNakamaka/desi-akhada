// Swasthya Cloudflare Worker Backend (Auth + Cloud Sync + Static Asset Fallback)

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

  // Delete expired sessions automatically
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
    return jsonResponse({ ok: true, service: 'swasthya-api', db: 'connected' });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: 'Database not initialized. Run schema.sql on D1 first.' },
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

  // If the browser passed existing localStorage data during signup, save it immediately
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
        return jsonResponse({ error: 'API route not found.' }, 404);
      } catch (err) {
        console.error('API Error:', err);
        return jsonResponse({ error: 'Internal server error.' }, 500);
      }
    }

    // Serve frontend static assets from public/
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not found', { status: 404 });
  }
};