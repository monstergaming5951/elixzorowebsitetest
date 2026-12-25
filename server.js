#!/usr/bin/env node
'use strict';

/**
 * Elixzoro store server
 * - Serves the static storefront (index.html, styles.css, app.js, assets/).
 * - POST /api/checkout  -> creates a Stripe Checkout Session and returns its URL.
 * - GET  /api/checkout/complete?session_id=... -> confirms a payment with Stripe.
 * - GET/POST /api/reviews -> lists and saves customer reviews (data/reviews.json).
 * - POST /api/register, /api/login, /api/logout, GET /api/me -> customer accounts
 *                          saved with hashed passwords in data/users.json.
 *
 * Needs only Node 18+ (no npm packages). Put keys in .env (see .env.example).
 */

const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const ROOT = __dirname;
loadEnv(path.join(ROOT, '.env'));

const PORT = Number(process.env.PORT) > 0 ? Number(process.env.PORT) : 4173;
const HOST = process.env.HOST || '127.0.0.1';
const CURRENCY = 'inr';
const DATA_DIR = path.join(ROOT, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const STRIPE_API_BASE = (process.env.STRIPE_API_BASE || 'https://api.stripe.com').replace(/\/+$/, '');
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');

// Keep in sync with PRODUCTS in app.js (id -> [name, price in INR]).
const CATALOG = {
  nocturne: ["Nocturne '98", 8299],
  bianco: ['Bianco Retrò', 8699],
  verde: ["Verde '86", 8299],
  soleil: ['Soleil', 7999],
  azul: ['Azul Copa', 7999],
  rosso: ['Rosso Classico', 8299],
  granite: ['Granite', 8499],
  onyx: ['Onyx Gold', 8799]
};
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const MAX_QTY_PER_LINE = 10;
const MAX_TOTAL_QTY = 30;

// Countries Stripe Checkout may ship to. Change with SHIP_COUNTRIES=US,GB,IN in .env.
const DEFAULT_COUNTRIES = [
  'US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'IN', 'AE', 'SA', 'QA', 'KW', 'SG', 'MY', 'HK', 'JP', 'KR',
  'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'CH', 'PT', 'SE', 'NO', 'DK', 'FI', 'PL', 'CZ', 'SK',
  'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'EE', 'LV', 'LT', 'LU', 'MT', 'CY', 'TR', 'IL', 'ZA', 'NG',
  'KE', 'GH', 'EG', 'MA', 'BR', 'MX', 'AR', 'CL', 'CO', 'PE', 'TH', 'ID', 'PH', 'VN', 'TW', 'CN'
];
const COUNTRIES = (process.env.SHIP_COUNTRIES || DEFAULT_COUNTRIES.join(','))
  .split(',').map((c) => c.trim().toUpperCase()).filter((c) => /^[A-Z]{2}$/.test(c));

/* ------------------------------------------------------------------ env */

function loadEnv(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return; }
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

const stripeKey = () => (process.env.STRIPE_SECRET_KEY || '').trim();
const stripeReady = () => stripeKey().length > 0;

/* ------------------------------------------------------------------ helpers */

function json(res, status, body, headers = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  res.end(payload);
}

function readJsonBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) { reject(Object.assign(new Error('Request body too large.'), { status: 413 })); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) { resolve({}); return; }
      try {
        const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(data && typeof data === 'object' ? data : {});
      } catch { reject(Object.assign(new Error('Invalid JSON body.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

// Small in-memory rate limiter to stop form and checkout spam.
const rateHits = new Map();
function rateLimited(req, bucket, max, windowMs) {
  const ip = (req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (rateHits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) { rateHits.set(key, list); return true; }
  list.push(now);
  rateHits.set(key, list);
  if (rateHits.size > 5000) rateHits.clear();
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

/* ------------------------------------------------------------------ Stripe */

async function stripe(method, apiPath, params) {
  const opts = {
    method,
    headers: { Authorization: `Bearer ${stripeKey()}`, 'Stripe-Version': '2024-06-20' }
  };
  let url = STRIPE_API_BASE + apiPath;
  if (params instanceof URLSearchParams) {
    if (method === 'GET') url += `?${params.toString()}`;
    else { opts.headers['Content-Type'] = 'application/x-www-form-urlencoded'; opts.body = params.toString(); }
  }
  const response = await fetch(url, opts);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data && data.error ? data.error : {};
    const error = new Error(detail.message || `Stripe request failed (${response.status}).`);
    error.status = response.status;
    error.code = detail.code;
    throw error;
  }
  return data;
}

function cleanItems(items) {
  if (!Array.isArray(items)) return { error: 'Your bag is empty.' };
  const merged = new Map();
  let totalQty = 0;
  for (const raw of items.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue;
    const id = String(raw.id || '');
    const size = String(raw.size || '').toUpperCase();
    const qty = Math.floor(Number(raw.qty));
    if (!Object.prototype.hasOwnProperty.call(CATALOG, id)) return { error: 'Unknown product in bag.' };
    if (!SIZES.includes(size)) return { error: 'Unknown size in bag.' };
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) return { error: 'Invalid quantity in bag.' };
    totalQty += qty;
    if (totalQty > MAX_TOTAL_QTY) return { error: 'Too many items in one order. Please contact us for bulk orders.' };
    const key = `${id}|${size}`;
    merged.set(key, { id, size, qty: (merged.get(key)?.qty || 0) + qty });
  }
  const lines = Array.from(merged.values()).map((line) => ({
    ...line,
    qty: Math.min(MAX_QTY_PER_LINE, line.qty),
    name: CATALOG[line.id][0],
    price: CATALOG[line.id][1]
  }));
  if (!lines.length) return { error: 'Your bag is empty.' };
  return { lines };
}

function publicOrigin(req) {
  if (PUBLIC_URL) return PUBLIC_URL;
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `${HOST}:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

async function apiCheckout(req, res) {
  if (rateLimited(req, 'checkout', 20, 60_000)) return json(res, 429, { error: 'rate_limited', message: 'Too many attempts. Please wait a minute and try again.' });
  if (!stripeReady()) {
    return json(res, 503, { error: 'not_configured', message: 'Online checkout is not switched on yet.' });
  }
  let body;
  try { body = await readJsonBody(req); } catch (error) { return json(res, error.status || 400, { error: 'bad_request', message: error.message }); }

  const { lines, error: bagError } = cleanItems(body.items);
  if (bagError) return json(res, 400, { error: 'bad_bag', message: bagError });

  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const shipping = 0;
  const origin = publicOrigin(req);

  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('success_url', `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
  params.set('cancel_url', `${origin}/?checkout=cancelled`);
  params.set('customer_creation', 'always');
  params.set('billing_address_collection', 'required');
  params.set('allow_promotion_codes', 'true');
  COUNTRIES.forEach((code, i) => params.set(`shipping_address_collection[allowed_countries][${i}]`, code));
  params.set('metadata[source]', 'elixzoro-web');
  params.set('metadata[bag]', lines.map((l) => `${l.id}/${l.size}x${l.qty}`).join(';').slice(0, 480));

  lines.forEach((line, i) => {
    params.set(`line_items[${i}][quantity]`, String(line.qty));
    params.set(`line_items[${i}][price_data][currency]`, CURRENCY);
    params.set(`line_items[${i}][price_data][unit_amount]`, String(line.price * 100));
    params.set(`line_items[${i}][price_data][product_data][name]`, `${line.name} — Size ${line.size}`);
    params.set(`line_items[${i}][price_data][product_data][metadata][product_id]`, line.id);
    params.set(`line_items[${i}][price_data][product_data][metadata][size]`, line.size);
  });

  try {
    const session = await stripe('POST', '/v1/checkout/sessions', params);
    if (!session || !session.url) throw new Error('Stripe did not return a checkout link.');
    return json(res, 200, { url: session.url, id: session.id });
  } catch (error) {
    console.error('[checkout] Stripe error:', error.message);
    return json(res, 502, { error: 'stripe_error', message: 'We could not open checkout right now. Please try again in a moment.' });
  }
}

async function apiCheckoutComplete(req, res, url) {
  if (!stripeReady()) return json(res, 503, { error: 'not_configured', paid: null });
  const sessionId = url.searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]{8,}$/.test(sessionId)) return json(res, 400, { error: 'bad_session', paid: null });
  try {
    const session = await stripe('GET', `/v1/checkout/sessions/${encodeURIComponent(sessionId)}`);
    const paid = session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
    return json(res, 200, {
      paid,
      status: session.payment_status || 'unknown',
      email: session.customer_details?.email || session.customer_email || null,
      amount: typeof session.amount_total === 'number' ? session.amount_total / 100 : null,
      currency: CURRENCY
    });
  } catch (error) {
    console.error('[checkout/complete] Stripe error:', error.message);
    return json(res, 502, { error: 'stripe_error', paid: null });
  }
}

/* ------------------------------------------------------------------ reviews */

let reviewsQueue = Promise.resolve();

function runReviews(task) {
  const next = reviewsQueue.then(task);
  reviewsQueue = next.catch(() => {});
  return next;
}

async function readReviews() {
  try {
    const parsed = JSON.parse(await fsp.readFile(REVIEWS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed.filter((row) => row && typeof row.text === 'string' && typeof row.name === 'string') : [];
  } catch { return []; }
}

async function writeReviews(list) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${REVIEWS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(list, null, 2) + '\n', 'utf8');
  await fsp.rename(tmp, REVIEWS_FILE);
}

async function apiReviews(req, res) {
  if (req.method === 'GET') {
    try {
      const list = await readReviews();
      return json(res, 200, { reviews: list.slice(-80).reverse() });
    } catch (error) {
      return json(res, 500, { error: 'storage_error', reviews: [] });
    }
  }
  if (rateLimited(req, 'review', 5, 60_000)) return json(res, 429, { error: 'rate_limited', message: 'Too many reviews at once. Please wait a minute and try again.' });
  let body;
  try { body = await readJsonBody(req); } catch (error) { return json(res, error.status || 400, { error: 'bad_request', message: error.message }); }
  const name = String(body.name || '').replace(/\s+/g, ' ').trim();
  const kit = 'Customer review';
  const rating = Math.floor(Number(body.rating));
  const text = String(body.text || '').replace(/\s+/g, ' ').trim();
  if (name.length < 2 || name.length > 60) return json(res, 400, { error: 'bad_name', message: 'Please enter your name (2 to 60 characters).' });
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return json(res, 400, { error: 'bad_rating', message: 'Please pick a rating from 1 to 5 stars.' });
  if (text.length < 10 || text.length > 600) return json(res, 400, { error: 'bad_text', message: 'Your review must be 10 to 600 characters.' });
  const review = { id: crypto.randomUUID(), name, kit, rating, text, at: new Date().toISOString() };
  try {
    await runReviews(async () => {
      const list = await readReviews();
      list.push(review);
      await writeReviews(list.slice(-500));
    });
  } catch (error) {
    console.error('[reviews] Could not save review:', error.message);
    return json(res, 500, { error: 'storage_error', message: 'We could not save your review right now. Please try again.' });
  }
  return json(res, 200, { ok: true, review });
}

/* ------------------------------------------------------------------ accounts */

const SESSION_COOKIE = 'elixzoro_session';
const SESSION_DAYS = 30;
let usersQueue = Promise.resolve();

function runUsers(task) {
  const next = usersQueue.then(task);
  usersQueue = next.catch(() => {});
  return next;
}

async function readUsers() {
  try {
    const parsed = JSON.parse(await fsp.readFile(USERS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed.filter((row) => row && typeof row.email === 'string' && typeof row.hash === 'string') : [];
  } catch { return []; }
}

async function writeUsers(list) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${USERS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(list, null, 2) + '\n', 'utf8');
  await fsp.rename(tmp, USERS_FILE);
}

let cachedSecret = '';
function sessionSecret() {
  if (cachedSecret) return cachedSecret;
  const env = (process.env.SESSION_SECRET || '').trim();
  if (env) { cachedSecret = env; return cachedSecret; }
  const file = path.join(DATA_DIR, '.session-secret');
  try { cachedSecret = fs.readFileSync(file, 'utf8').trim(); } catch { /* create below */ }
  if (!cachedSecret) {
    cachedSecret = crypto.randomBytes(32).toString('hex');
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(file, cachedSecret + '\n', { mode: 0o600 }); } catch { /* keep the in-memory secret */ }
  }
  return cachedSecret;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function passwordMatches(password, user) {
  try {
    const expected = Buffer.from(user.hash, 'hex');
    const actual = Buffer.from(hashPassword(password, user.salt), 'hex');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch { return false; }
}

function signSession(uid) {
  const body = Buffer.from(JSON.stringify({ uid, exp: Date.now() + SESSION_DAYS * 86400_000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i < 0) return;
    try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* skip bad cookie */ }
  });
  return out;
}

function readSession(req) {
  const raw = parseCookies(req)[SESSION_COOKIE];
  if (!raw || !raw.includes('.')) return null;
  const [body, sig] = raw.split('.');
  const expected = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload || typeof payload.uid !== 'string' || typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}

function sessionCookie(req, token) {
  const secure = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  const age = token ? SESSION_DAYS * 86400 : 0;
  return `${SESSION_COOKIE}=${token ? encodeURIComponent(token) : ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;
}

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

async function apiMe(req, res) {
  const session = readSession(req);
  if (!session) return json(res, 200, { user: null });
  const user = (await readUsers()).find((row) => row.id === session.uid);
  return json(res, 200, { user: user ? publicUser(user) : null });
}

async function apiRegister(req, res) {
  if (rateLimited(req, 'auth', 20, 60_000)) return json(res, 429, { error: 'rate_limited', message: 'Too many attempts. Please wait a minute and try again.' });
  let body;
  try { body = await readJsonBody(req); } catch (error) { return json(res, error.status || 400, { error: 'bad_request', message: error.message }); }
  const name = String(body.name || '').replace(/\s+/g, ' ').trim();
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  if (name.length < 2 || name.length > 60) return json(res, 400, { error: 'bad_name', message: 'Please enter your name (2 to 60 characters).' });
  if (!EMAIL_RE.test(email) || email.length > 254) return json(res, 400, { error: 'bad_email', message: 'Please enter a valid email address.' });
  if (password.length < 8 || password.length > 128) return json(res, 400, { error: 'bad_password', message: 'Your password must have at least 8 characters.' });
  const salt = crypto.randomBytes(16).toString('hex');
  const user = { id: crypto.randomUUID(), name, email, salt, hash: hashPassword(password, salt), at: new Date().toISOString() };
  try {
    const result = await runUsers(async () => {
      const list = await readUsers();
      if (list.some((row) => normalizeEmail(row.email) === email)) return { taken: true };
      list.push(user);
      await writeUsers(list);
      return { taken: false };
    });
    if (result.taken) return json(res, 409, { error: 'email_taken', message: 'An account with this email already exists. Please sign in.' });
  } catch (error) {
    console.error('[auth] Could not save account:', error.message);
    return json(res, 500, { error: 'storage_error', message: 'We could not create your account right now. Please try again.' });
  }
  return json(res, 200, { ok: true, user: publicUser(user) }, { 'Set-Cookie': sessionCookie(req, signSession(user.id)) });
}

async function apiLogin(req, res) {
  if (rateLimited(req, 'auth', 20, 60_000)) return json(res, 429, { error: 'rate_limited', message: 'Too many attempts. Please wait a minute and try again.' });
  let body;
  try { body = await readJsonBody(req); } catch (error) { return json(res, error.status || 400, { error: 'bad_request', message: error.message }); }
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  if (!email || !password) return json(res, 400, { error: 'bad_credentials', message: 'Please enter your email and password.' });
  const user = (await readUsers()).find((row) => normalizeEmail(row.email) === email);
  if (!user || !passwordMatches(password, user)) {
    return json(res, 401, { error: 'bad_credentials', message: 'Email or password is not correct.' });
  }
  return json(res, 200, { ok: true, user: publicUser(user) }, { 'Set-Cookie': sessionCookie(req, signSession(user.id)) });
}

function apiLogout(req, res) {
  return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '') });
}

/* ------------------------------------------------------------------ static files */

const FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/shop.html', 'shop.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js']
]);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function resolvePublic(pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (decoded.includes('\0')) return null;
  if (FILES.has(decoded)) return path.join(ROOT, FILES.get(decoded));
  if (decoded.startsWith('/assets/')) {
    const assetsDir = path.join(ROOT, 'assets');
    const abs = path.resolve(ROOT, `.${decoded}`);
    if (!abs.startsWith(assetsDir + path.sep)) return null;
    return abs;
  }
  return null;
}

async function serveStatic(req, res, pathname) {
  const file = resolvePublic(pathname);
  if (!file) return send404(res);
  let stat;
  try { stat = await fsp.stat(file); } catch { return send404(res); }
  if (!stat.isFile()) return send404(res);
  const ext = path.extname(file).toLowerCase();
  const isAsset = pathname.startsWith('/assets/');
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': isAsset ? 'public, max-age=3600' : 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(file).on('error', () => res.end()).pipe(res);
}

function send404(res) {
  const body = '<!DOCTYPE html><meta charset="utf-8"><title>Not found — Elixzoro</title><body style="font-family:Arial,sans-serif;background:#f5f1e7;color:#2c2a2f;display:grid;place-items:center;min-height:100vh;margin:0"><div style="text-align:center"><h1 style="font-size:3rem;margin:0 0 8px">404</h1><p style="margin:0 0 20px">That page is not here.</p><a href="/" style="color:#2c2a2f">Back to Elixzoro</a></div></body>';
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store' });
  res.end(body);
}

/* ------------------------------------------------------------------ server */

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (pathname === '/api/config' && req.method === 'GET') {
      return json(res, 200, { checkout: stripeReady(), reviews: true, currency: CURRENCY.toUpperCase() });
    }
    if (pathname === '/api/checkout' && req.method === 'POST') return apiCheckout(req, res);
    if (pathname === '/api/checkout/complete' && req.method === 'GET') return apiCheckoutComplete(req, res, url);
    if (pathname === '/api/reviews' && (req.method === 'GET' || req.method === 'POST')) return apiReviews(req, res);
    if (pathname === '/api/me' && req.method === 'GET') return apiMe(req, res);
    if (pathname === '/api/register' && req.method === 'POST') return apiRegister(req, res);
    if (pathname === '/api/login' && req.method === 'POST') return apiLogin(req, res);
    if (pathname === '/api/logout' && req.method === 'POST') return apiLogout(req, res);
    if (pathname.startsWith('/api/')) return json(res, 404, { error: 'not_found' });

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method not allowed');
      return;
    }
    return serveStatic(req, res, pathname);
  } catch (error) {
    console.error('[server] Unhandled error:', error);
    if (!res.headersSent) json(res, 500, { error: 'server_error', message: 'Something went wrong.' });
    else res.end();
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other server or set PORT in .env.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`Elixzoro store  ->  http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`);
  console.log(`Checkout       ->  ${stripeReady() ? 'Stripe connected' : 'NOT connected (add STRIPE_SECRET_KEY to .env)'}`);
  console.log('Reviews        ->  saved to data/reviews.json');
  console.log('Accounts       ->  saved to data/users.json');
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
