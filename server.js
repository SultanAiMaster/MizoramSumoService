// Mizoram Sumo Service — REAL backend (simple app)
// Node + Express, JSON-file store (data/data.json, no paid DB).
// Single login: POST /api/login { phone, pass } — role is decided by the
// account that matches the phone: admin (phone empty, founder password),
// user, or counter. Wrong password -> 401, no dashboard data is returned.
// Passwords are stored hashed (scrypt). Legacy seed accounts (demo123)
// still verify, but every new registration is hashed.
// Phone OTP login: POST /api/otp/send + POST /api/otp/verify (see below).
// Google login (ALTERNATIVE to phone OTP): GET /api/auth/google + callback
// (see "GOOGLE LOGIN" section). Google se verified email/name milta hai;
// phone OTP ki tarah hi session token (64-hex) milta hai. Google keys
// env vars se aati hain (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// GOOGLE_REDIRECT_URI) — kabhi is file mein nahi likhni. Keys na hon to
// /api/auth/google 503 deta hai (google_not_configured).
// Provider (SINGLE, backend + web app dono): Twilio trial SMS — seedha
// Programmable SMS (Messages API), Verify service NAHI. Verify service
// banane ke liye Twilio upgrade (card) maangta hai, is liye SMS route
// chuna gaya: trial number se seedha SMS, bina upgrade/card ke.
// Trial: 30 din, 100 free SMS, sirf 5 pre-verified numbers par — PILOT
// launch. Code server banata hai (6-digit, scrypt-hashed, memory mein),
// Twilio sirf SMS bhejta hai. No test mode, no testCode, no fake OTP.
// Keys ENV ONLY: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
// TWILIO_PHONE_NUMBER (trial number, jaise +1...). Keys na hon to
// /api/otp/send 503 (sms_not_configured) deta hai.
// See BACKEND-README.md for the provider comparison.
// No real payment, no WhatsApp — bookings are recorded only.
// Run: npm install && npm start  ->  http://localhost:3000
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'data.json');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DISTRICTS = ['Aizawl','Lunglei','Champhai','Serchhip','Kolasib','Mamit','Lawngtlai','Saiha','Khawzawl','Saitual','Hnahthial'];

// ---------- password hashing (scrypt, no extra dependency) ----------
function hashPassword(pass) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pass, salt, 64).toString('hex');
  return 'scrypt:' + salt + ':' + hash;
}
function verifyPassword(pass, stored) {
  if (!stored || !pass) return false;
  if (stored.startsWith('scrypt:')) {
    const [, salt, hash] = stored.split(':');
    const test = crypto.scryptSync(pass, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    return test.length === expected.length && crypto.timingSafeEqual(test, expected);
  }
  // Legacy seed accounts stored plain (demo123) — still verify, never re-save plain.
  return pass === stored;
}

// ---------- seed / store ----------
function seed() {
  const baseRoutes = [
    { id: 'r1', from: 'Aizawl', to: 'Champhai', km: 192, hours: '5.5-6.5h', fare: 600, fareNote: 'sourced range Rs 500-700' },
    { id: 'r2', from: 'Aizawl', to: 'Lunglei', km: 150, hours: '5-6h', fare: 500, fareNote: 'sourced range Rs 450-600' },
    { id: 'r3', from: 'Aizawl', to: 'Serchhip', km: 95, hours: '3h', fare: 300, fareNote: 'ESTIMATE' },
    { id: 'r4', from: 'Aizawl', to: 'Kolasib', km: 80, hours: '2.5h', fare: 250, fareNote: 'ESTIMATE' },
    { id: 'r5', from: 'Aizawl', to: 'Mamit', km: 90, hours: '3h', fare: 300, fareNote: 'ESTIMATE' },
    { id: 'r6', from: 'Aizawl', to: 'Lawngtlai', km: 300, hours: '8-9h', fare: 800, fareNote: 'ESTIMATE' },
    { id: 'r7', from: 'Aizawl', to: 'Saiha', km: 350, hours: '9-10h', fare: 900, fareNote: 'ESTIMATE' },
    { id: 'r8', from: 'Aizawl', to: 'Khawzawl', km: 150, hours: '5h', fare: 500, fareNote: 'ESTIMATE' },
    { id: 'r9', from: 'Aizawl', to: 'Saitual', km: 75, hours: '2.5h', fare: 250, fareNote: 'ESTIMATE' },
    { id: 'r10', from: 'Aizawl', to: 'Hnahthial', km: 170, hours: '6h', fare: 550, fareNote: 'ESTIMATE' },
    { id: 'r11', from: 'Lunglei', to: 'Champhai', km: 180, hours: '6h', fare: 600, fareNote: 'ESTIMATE' },
    { id: 'r12', from: 'Lunglei', to: 'Lawngtlai', km: 150, hours: '5h', fare: 500, fareNote: 'ESTIMATE' },
  ];
  const routes = [...baseRoutes];
  baseRoutes.forEach((r, i) => routes.push({
    id: 'r' + (i + 1) + 'b', from: r.to, to: r.from, km: r.km, hours: r.hours,
    fare: r.fare, fareNote: r.fareNote,
  }));
  const trips = routes.map((r, i) => ({
    id: 't' + (i + 1), routeId: r.id, from: r.from, to: r.to, date: '2026-12-22',
    time: ['06:00','06:30','07:00','07:30','08:00'][i % 5],
    sumoNo: 'MZ01-' + (1000 + i * 7), driverName: 'Driver ' + (i + 1),
    driverMobile: '96150' + String(30000 + i * 11),
    counter: r.from + ' Counter', counterId: null, totalSeats: 12,
    bookedSeats: i % 3 === 0 ? ['S3','S7'] : (i % 3 === 1 ? ['S1'] : []),
    fare: r.fare, fareNote: r.fareNote, status: 'scheduled',
  }));
  return {
    districts: DISTRICTS, routes, trips, bookings: [], parcels: [], users: [],
    counters: [
      { id: 'c1', name: 'Aizawl Counter', area: 'Aizawl', phone: '9615030433', sumos: 3, user: 'aizawl-counter', pass: 'demo123' },
      { id: 'c2', name: 'Lunglei Counter', area: 'Lunglei', phone: '9615030434', sumos: 2, user: 'lunglei-counter', pass: 'demo123' },
      { id: 'c3', name: 'Champhai Counter', area: 'Champhai', phone: '9615030435', sumos: 2, user: 'champhai-counter', pass: 'demo123' },
    ],
    seq: 1000, parcelSeq: 100,
    admin: null,          // { passHash, setAt } — founder sets it on first admin login
    sessions: [],         // { token, role, phone, counterId, name, createdAt }
  };
}
function load() {
  if (fs.existsSync(DATA_FILE)) {
    const d = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!d.parcels) d.parcels = [];
    if (!d.users) d.users = [];
    if (d.parcelSeq === undefined) d.parcelSeq = 100;
    if (d.admin === undefined) d.admin = null;
    if (!d.sessions) d.sessions = [];
    if (!d.counters || d.counters.length < 3) {
      const s = seed();
      if (!d.counters) d.counters = s.counters;
    }
    return d;
  }
  const d = seed(); save(d); return d;
}
function save(d) { fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); }
let db = load();

const PLATFORM_FEE_PER_SEAT = 25; // ESTIMATE Rs 20-30/seat
const PARCEL_BASE_FEE = 30;       // ESTIMATE Rs 30-50/parcel
const PARCEL_PER_KG = 10;         // ESTIMATE

function sunday(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr + 'T00:00:00').getDay() === 0;
}
function phoneTaken(phone) {
  return db.users.some(u => u.phone === phone) || db.counters.some(c => c.phone === phone);
}
function passwordClashesWithAdmin(pass) {
  return db.admin && verifyPassword(pass, db.admin.passHash);
}
function issueSession(role, { phone = '', counterId = null, name = '', email = '', googleId = '' }) {
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions.push({ token, role, phone, counterId, name, email, googleId, createdAt: new Date().toISOString() });
  save(db);
  return token;
}
function publicUser(u) { const { pass, passHash, googleId, ...rest } = u; return rest; }
function publicCounter(c) { const { pass, passHash, ...rest } = c; return rest; }

// ---------- PHONE OTP LOGIN — SINGLE PROVIDER: Twilio trial SMS ----------
// Seedha SMS route (Verify NAHI — Verify service ke liye upgrade/card
// chahiye, 21 Dec 2026 ko Twilio console par confirm hua). Trial number
// se SMS, bina upgrade ke; sirf 5 pre-verified numbers par (pilot).
// Code server banata hai aur Twilio Messages API se bhejta hai; verify
// local hash se hoti hai (code kabhi plain memory mein nahi rehta).
// Twilio keys ENV ONLY se aati hain — kabhi is file mein nahi likhni:
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
// Keys na hon to OTP BILKUL NAHI banta: /api/otp/send 503 deta hai
// (sms_not_configured). Koi test mode nahi, koi testCode nahi, koi
// nakli OTP nahi.
const OTP_TTL_MS = 5 * 60 * 1000;      // OTP 5 minute mein expire
const OTP_MAX_ATTEMPTS = 3;            // 3 galat try -> block
const OTP_BLOCK_MS = 15 * 60 * 1000;   // galat try ke baad 15 min block
const OTP_RESEND_MS = 60 * 1000;       // dobara OTP 60 sec ke baad hi
const otps = new Map(); // phone -> { codeHash, expiresAt, attempts, lastSentAt, blockedUntil }

function normalizePhone(raw) {
  if (raw === undefined || raw === null) return null;
  let p = String(raw).replace(/[\s-]/g, '');
  if (p.startsWith('+91')) p = p.slice(3);
  else if (p.startsWith('91') && p.length === 12) p = p.slice(2);
  return /^[6-9]\d{9}$/.test(p) ? p : null;
}
function hashOtp(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}
function twilioSmsConfigured() {
  return !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER);
}
async function sendTwilioSms(phone, code) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!sid || !token || !from) return { configured: false };
  try {
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          From: from, To: '+91' + phone,
          Body: `Mizoram Sumo Service OTP: ${code}. Ye code 5 minute mein expire hoga. Kisi se share na karein.`,
        }),
      }
    );
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('[otp] Twilio SMS send failed:', res.status, text.slice(0, 200));
      return { configured: true, ok: false };
    }
    return { configured: true, ok: true };
  } catch (e) {
    console.error('[otp] Twilio SMS send error:', e.message);
    return { configured: true, ok: false };
  }
}

// POST /api/otp/send { phone } — Twilio trial SMS se asal OTP bhejta hai.
// Keys na hon to 503 (sms_not_configured): koi OTP nahi banta, koi code
// response/log mein nahi aata. Galat/blocked phone par 429.
app.post('/api/otp/send', async (req, res) => {
  const phone = normalizePhone((req.body || {}).phone);
  if (!phone) return res.status(400).json({ error: 'Valid Indian mobile number required (10 digits)' });
  const now = Date.now();
  const prev = otps.get(phone);
  if (prev && prev.blockedUntil && now < prev.blockedUntil) {
    return res.status(429).json({ error: 'Too many wrong attempts — try again after 15 minutes' });
  }
  if (prev && now - prev.lastSentAt < OTP_RESEND_MS) {
    return res.status(429).json({ error: 'OTP already sent — wait 60 seconds before resending' });
  }
  if (!twilioSmsConfigured()) {
    return res.status(503).json({ error: 'sms_not_configured', message: 'OTP SMS is not set up yet — the owner must add the Twilio keys (Account SID, Auth Token, trial phone number) first. No OTP was sent.' });
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const twilio = await sendTwilioSms(phone, code);
  if (!twilio.ok) {
    return res.status(502).json({ error: 'SMS provider failed — try again later (no OTP sent)' });
  }
  // Code ka hash hi memory mein rakha jata hai, plain code kahin nahi.
  otps.set(phone, { codeHash: hashOtp(code), expiresAt: now + OTP_TTL_MS, attempts: 0, lastSentAt: now, blockedUntil: 0 });
  return res.json({ sent: true, mode: 'sms', phone, expiresInSeconds: OTP_TTL_MS / 1000 });
});

// POST /api/otp/verify { phone, code } — sahi code par LOGIN ho jata hai
// (step 4). Naya phone ho to profile adhoora milta hai
// (profileComplete:false, needsProfile:true) — phir /api/profile/complete
// par naam + password set karo. Complete account ho to seedha login.
// Admin ka koi phone nahi hota, is liye admin OTP se login nahi karta.
app.post('/api/otp/verify', async (req, res) => {
  const { phone: rawPhone, code } = req.body || {};
  const phone = normalizePhone(rawPhone);
  if (!phone || !code) return res.status(400).json({ error: 'phone and code required' });
  const rec = otps.get(phone);
  const now = Date.now();
  if (!rec) return res.status(401).json({ error: 'No OTP sent to this number — request an OTP first' });
  if (rec.blockedUntil && now < rec.blockedUntil) {
    return res.status(429).json({ error: 'Too many wrong attempts — try again after 15 minutes' });
  }
  if (now > rec.expiresAt) {
    otps.delete(phone);
    return res.status(401).json({ error: 'OTP expired (5 minutes) — request a new one' });
  }
  // Code ki jaanch local hash se hoti hai (server ne hi code banaya tha;
  // Twilio sirf SMS bhejta hai). Plain code memory mein nahi rehta.
  const suppliedHash = hashOtp(code);
  const suppliedBuf = Buffer.from(suppliedHash, 'hex');
  const storedBuf = Buffer.from(rec.codeHash, 'hex');
  const approved = suppliedBuf.length === storedBuf.length && crypto.timingSafeEqual(suppliedBuf, storedBuf);
  if (!approved) {
    rec.attempts += 1;
    if (rec.attempts >= OTP_MAX_ATTEMPTS) {
      rec.blockedUntil = now + OTP_BLOCK_MS;
      return res.status(429).json({ error: '3 wrong attempts — blocked for 15 minutes, request a new OTP later' });
    }
    return res.status(401).json({ error: `Wrong OTP (${OTP_MAX_ATTEMPTS - rec.attempts} attempts left)` });
  }
  otps.delete(phone);
  // REGISTRATION FLOW (normal app jaisa, sirf yehi order):
  // 1) phone dalo -> 2) OTP aaye -> 3) OTP bharo -> 4) OTP se LOGIN ho jaye
  // -> 5) naam bharo -> 6) Registration Done. Password uske baad set hota
  // hai, taaki aage se login sirf phone+password se ho (har baar OTP nahi).
  // Gmail OTP bilkul nahi — sirf phone OTP.
  const counter = db.counters.find(c => c.phone === phone);
  if (counter && (counter.passHash || counter.pass)) {
    // Pehle se complete counter account — seedha counter login.
    return res.json({ token: issueSession('counter', { phone: counter.phone, counterId: counter.id, name: counter.name }), role: 'counter', name: counter.name, counterId: counter.id, phone: counter.phone, profileComplete: true });
  }
  let user = db.users.find(u => u.phone === phone);
  if (user && user.passHash) {
    // Pehle se complete user account — seedha user login (profile poora hai).
    return res.json({ token: issueSession('user', { phone, name: user.name }), role: 'user', name: user.name, phone, profileComplete: true });
  }
  if (!user) {
    // Naya phone — provisional account (naam/password abhi baaki hai).
    user = { name: '', phone, passHash: '', profileComplete: false, createdAt: new Date().toISOString() };
    db.users.push(user); save(db);
  }
  // Step 4: OTP se login ho gaya, lekin profile adhoora hai — ab naam bharna hai.
  res.json({ token: issueSession('user', { phone, name: '' }), role: 'user', name: '', phone, profileComplete: false, needsProfile: true });
});

// ---------- GOOGLE LOGIN — phone OTP ka ALTERNATIVE ----------
// Standard Google OAuth 2.0 Authorization Code flow, koi extra package
// nahi (Node 18+ ka built-in fetch/crypto). Flow:
//   1) GET /api/auth/google?role=user|counter&area=<area> (area sirf
//      counter ke liye) -> Google login page par redirect (state ke saath)
//   2) Google wapas /api/auth/google/callback?code=...&state=... par bhejta
//      hai -> code exchange -> userinfo (openid, email, profile)
//   3) Verified email se account dhoondo/jodo ya naya banao:
//      - email/googleId se pehle se user/counter mile -> seedha login
//        (wahi 64-hex session token, wahi role)
//      - naya Google user -> provisional account (profileComplete:false,
//        needsProfile:true) — phir /api/profile/complete par naam +
//        password set karo (user ke liye phone optional, counter ke liye
//        phone + area zaroori, kyunki counter ko phone par contact karna
//        hota hai). Uske baad login phone+password ya Google dono se hoga.
// Keys ENV ONLY: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// GOOGLE_REDIRECT_URI (default http://localhost:3000/api/auth/google/callback
// — yehi URI Google Cloud Console mein Authorized redirect URI mein dalni
// hai). Keys na hon to /api/auth/google 503 (google_not_configured) deta
// hai; koi nakli Google login nahi. Google account/project khud nahi
// banaya gaya — founder ke steps LAUNCH-CHECKLIST.md (B8) mein hain.
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const googleStates = new Map(); // state -> { role, area, expiresAt }

function googleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
function googleRedirectUri() {
  return process.env.GOOGLE_REDIRECT_URI || `http://localhost:${PORT}/api/auth/google/callback`;
}

// Google se aaye verified user ko existing account se jodo ya naya banao.
// Returns { kind:'user'|'counter', account, profileComplete }.
function findOrCreateGoogleAccount({ email, googleId, name }) {
  const user = db.users.find(u => (googleId && u.googleId === googleId) || (email && u.email === email));
  if (user) {
    if (googleId && !user.googleId) { user.googleId = googleId; save(db); }
    return { kind: 'user', account: user, profileComplete: !!user.profileComplete };
  }
  const counter = db.counters.find(c => (googleId && c.googleId === googleId) || (email && c.email === email));
  if (counter) {
    if (googleId && !counter.googleId) { counter.googleId = googleId; save(db); }
    return { kind: 'counter', account: counter, profileComplete: true };
  }
  const newUser = {
    id: 'u' + Date.now(), name: name || '', email: email || '', googleId: googleId || '',
    phone: '', passHash: '', profileComplete: false, authProvider: 'google',
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser); save(db);
  return { kind: 'user', account: newUser, profileComplete: false };
}

async function exchangeGoogleCode(code) {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code, client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: googleRedirectUri(), grant_type: 'authorization_code',
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    console.error('[google] token exchange failed:', res.status, JSON.stringify(data).slice(0, 200));
    return null;
  }
  return data.access_token;
}
async function fetchGoogleUser(accessToken) {
  const res = await fetch(GOOGLE_USERINFO_URL, { signal: AbortSignal.timeout(10000), headers: { Authorization: 'Bearer ' + accessToken } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.sub || !data.email) {
    console.error('[google] userinfo failed:', res.status, JSON.stringify(data).slice(0, 200));
    return null;
  }
  if (data.email_verified === false) return null; // bina verified email ke login nahi
  return { googleId: data.sub, email: data.email, name: data.name || '' };
}

// GET /api/auth/google/status — frontend button dikhaye ya chhupaye, bina
// secret bataye. Sirf { configured: true/false }.
app.get('/api/auth/google/status', (req, res) => {
  res.json({ configured: googleConfigured() });
});

// GET /api/auth/google?role=user|counter&area=... — Google login shuru karo.
app.get('/api/auth/google', (req, res) => {
  if (!googleConfigured()) {
    return res.status(503).json({ error: 'google_not_configured', message: 'Google login is not set up yet — the owner must add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first. See LAUNCH-CHECKLIST.md (B8).' });
  }
  const role = req.query.role === 'counter' ? 'counter' : 'user';
  const area = typeof req.query.area === 'string' ? req.query.area.slice(0, 50) : '';
  const state = crypto.randomBytes(16).toString('hex');
  googleStates.set(state, { role, area, expiresAt: Date.now() + 10 * 60 * 1000 });
  const url = GOOGLE_AUTH_URL + '?' + new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: googleRedirectUri(),
    response_type: 'code', scope: 'openid email profile', state,
    access_type: 'online', prompt: 'select_account',
  });
  res.redirect(url);
});

// GET /api/auth/google/callback?code=...&state=... — Google se wapas.
// Success par frontend ko token URL fragment (#) mein milta hai, taaki
// token server log/URL mein na jaye: /#google-token=<token>&role=<role>.
// ?format=json ho to JSON milta hai (API/test ke liye).
app.get('/api/auth/google/callback', async (req, res) => {
  const jsonMode = req.query.format === 'json';
  const fail = (status, error) => jsonMode
    ? res.status(status).json({ error })
    : res.redirect('/#google-error=' + encodeURIComponent(error));
  if (!googleConfigured()) return fail(503, 'google_not_configured');
  const { code, state } = req.query;
  if (!code || !state) return fail(400, 'code and state required');
  const saved = googleStates.get(state);
  googleStates.delete(state);
  if (!saved || Date.now() > saved.expiresAt) return fail(401, 'Invalid or expired login session — please try Google login again');
  const accessToken = await exchangeGoogleCode(code);
  if (!accessToken) return fail(502, 'Google login failed — please try again');
  const guser = await fetchGoogleUser(accessToken);
  if (!guser) return fail(502, 'Could not verify your Google account — please try again');
  const found = findOrCreateGoogleAccount(guser);
  if (found.kind === 'counter') {
    const c = found.account;
    const token = issueSession('counter', { phone: c.phone || '', counterId: c.id, name: c.name, email: c.email || '', googleId: c.googleId || '' });
    return jsonMode
      ? res.json({ token, role: 'counter', name: c.name, counterId: c.id, phone: c.phone || '', profileComplete: true })
      : res.redirect('/#google-token=' + token + '&role=counter');
  }
  const u = found.account;
  const token = issueSession('user', { phone: u.phone || '', name: u.name, email: u.email || '', googleId: u.googleId || '' });
  const body = { token, role: 'user', name: u.name, phone: u.phone || '', email: u.email || '', profileComplete: found.profileComplete, needsProfile: !found.profileComplete };
  return jsonMode ? res.json(body) : res.redirect('/#google-token=' + token + '&role=user&profileComplete=' + (found.profileComplete ? '1' : '0'));
});

// ---------- auth ----------
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const session = token && db.sessions.find(s => s.token === token);
  if (!session) return res.status(401).json({ error: 'Login required — valid token needed' });
  req.auth = session;
  next();
}
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.auth.role)) return res.status(403).json({ error: 'Not allowed for role ' + req.auth.role });
    next();
  };
}

// ---------- public lookups ----------
app.get('/api/districts', (req, res) => res.json(db.districts));
app.get('/api/routes', (req, res) => {
  const { from, to } = req.query;
  res.json(db.routes.filter(r => (!from || r.from === from) && (!to || r.to === to)));
});
app.get('/api/trips', (req, res) => {
  const { from, to, date } = req.query;
  if (sunday(date)) return res.json({ sundayClosed: true, trips: [] });
  res.json({ sundayClosed: false, trips: db.trips.filter(t => (!from || t.from === from) && (!to || t.to === to) && (!date || t.date === date)) });
});
app.get('/api/trips/:id', (req, res) => {
  const t = db.trips.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Trip not found' });
  res.json(t);
});

// ---------- SINGLE LOGIN (simple app) ----------
// POST /api/login { phone, pass }
// - phone empty + no admin yet  -> sets the founder admin password (first time only)
// - phone empty + admin exists  -> admin login
// - phone present               -> user login, else counter login (by phone)
// Wrong / unknown phone or password -> 401, never a dashboard.
app.post('/api/login', (req, res) => {
  const { phone, pass } = req.body || {};
  if (!pass) return res.status(400).json({ error: 'password required' });
  if (!phone) {
    if (!db.admin) {
      if (pass.length < 4) return res.status(400).json({ error: 'Admin password must be at least 4 characters' });
      db.admin = { passHash: hashPassword(pass), setAt: new Date().toISOString() };
      const token = issueSession('admin', { name: 'Admin' });
      return res.status(201).json({ token, role: 'admin', adminSetup: true });
    }
    if (!verifyPassword(pass, db.admin.passHash)) return res.status(401).json({ error: 'Wrong admin password' });
    return res.json({ token: issueSession('admin', { name: 'Admin' }), role: 'admin' });
  }
  const user = db.users.find(x => x.phone === phone);
  if (user) {
    if (!verifyPassword(pass, user.passHash || user.pass)) return res.status(401).json({ error: 'Wrong password' });
    return res.json({ token: issueSession('user', { phone, name: user.name }), role: 'user', name: user.name, phone });
  }
  const counter = db.counters.find(x => x.phone === phone || x.user === phone);
  if (counter) {
    if (!verifyPassword(pass, counter.passHash || counter.pass)) return res.status(401).json({ error: 'Wrong password' });
    return res.json({ token: issueSession('counter', { phone: counter.phone, counterId: counter.id, name: counter.name }), role: 'counter', name: counter.name, counterId: counter.id, phone: counter.phone });
  }
  return res.status(401).json({ error: 'No account with this phone — please register first' });
});

app.get('/api/me', requireAuth, (req, res) => {
  let profileComplete = true;
  if (req.auth.role === 'user') {
    // Google user ka phone khaali ho sakta hai — googleId/email se dhoondo.
    const u = db.users.find(x => (req.auth.phone && x.phone === req.auth.phone) || (req.auth.googleId && x.googleId === req.auth.googleId) || (req.auth.email && x.email === req.auth.email));
    profileComplete = !!(u && u.profileComplete);
  }
  res.json({ role: req.auth.role, name: req.auth.name, phone: req.auth.phone, email: req.auth.email || '', counterId: req.auth.counterId || null, profileComplete });
});

// ---------- PROFILE COMPLETE (registration steps 5-6) ----------
// POST /api/profile/complete { name, pass, accountType: 'user'|'counter', area? }
// OTP login ke baad (token ke saath) naam bharo aur password set karo —
// uske baad Registration Done. Counter banna ho to accountType:'counter'
// aur area bhi bhejo; tab ye phone user se counter ban jata hai.
// Aage se login sirf phone+password se hoga (POST /api/login).
app.post('/api/profile/complete', requireAuth, requireRole('user'), (req, res) => {
  const { name, pass, accountType, area, phone: rawPhone } = req.body || {};
  // OTP user: phone se. Google user: phone khaali ho sakta hai — googleId/email se.
  const user = db.users.find(u => (req.auth.phone && u.phone === req.auth.phone) || (req.auth.googleId && u.googleId === req.auth.googleId) || (req.auth.email && u.email === req.auth.email));
  if (!user) return res.status(404).json({ error: 'Account not found' });
  if (user.profileComplete) return res.status(409).json({ error: 'Registration already done — please log in with phone + password' });
  if (!name || !pass) return res.status(400).json({ error: 'name and password required' });
  if (pass.length < 4) return res.status(400).json({ error: 'Password must be at least 4 characters' });
  if (passwordClashesWithAdmin(pass)) return res.status(400).json({ error: 'Choose a different password (it matches the admin password)' });
  // Google se aaye user ke liye phone yahan diya ja sakta hai (user ke liye
  // optional, counter ke liye zaroori). Phone kisi aur account ka na ho.
  let phone = user.phone || '';
  if (rawPhone) {
    const p = normalizePhone(rawPhone);
    if (!p) return res.status(400).json({ error: 'Valid Indian mobile number required (10 digits)' });
    if (phoneTaken(p) && p !== user.phone) return res.status(409).json({ error: 'This phone is already registered — log in with that account instead' });
    phone = p;
  }
  if (accountType === 'counter') {
    if (!area) return res.status(400).json({ error: 'area required for counter registration' });
    if (!phone) return res.status(400).json({ error: 'phone required for counter registration' });
    const c = { id: 'c' + Date.now(), name, area, phone, email: user.email || '', googleId: user.googleId || '', sumos: 1, user: phone, passHash: hashPassword(pass), createdAt: new Date().toISOString() };
    db.counters.push(c);
    db.users = db.users.filter(u => u !== user);
    db.sessions = db.sessions.filter(s => s.phone !== user.phone && !(user.googleId && s.googleId === user.googleId));
    save(db);
    return res.status(201).json({ registrationDone: true, token: issueSession('counter', { phone: c.phone, counterId: c.id, name, email: c.email, googleId: c.googleId }), role: 'counter', name, counterId: c.id, phone: c.phone });
  }
  user.name = name;
  user.phone = phone;
  user.passHash = hashPassword(pass);
  user.profileComplete = true;
  const session = db.sessions.find(s => s.token === (req.headers.authorization || '').slice(7));
  if (session) { session.name = name; session.phone = phone; }
  save(db);
  res.status(201).json({ registrationDone: true, token: (req.headers.authorization || '').slice(7), role: 'user', name, phone: user.phone });
});

// ---------- REGISTRATION — sirf OTP flow (neeche dekho) ----------
// Seedha naam/password se register BAND hai (410): pehle phone par OTP
// aayega, OTP verify hoga, OTP se login hoga, phir naam + password set
// hoga (/api/profile/complete). Is se bina phone verify kiye koi account
// nahi ban sakta. Gmail OTP bilkul nahi — sirf phone OTP.
app.post('/api/register/user', (req, res) => {
  res.status(410).json({ error: 'Use OTP flow: POST /api/otp/send, then POST /api/otp/verify, then POST /api/profile/complete' });
});

app.post('/api/register/counter', (req, res) => {
  res.status(410).json({ error: 'Use OTP flow: POST /api/otp/send, then POST /api/otp/verify, then POST /api/profile/complete with accountType=counter and area' });
});

// ---------- legacy auth (old demo page) ----------
// Login abhi bhi kaam karta hai (password se). Register BAND hai (410) —
// registration sirf OTP flow se hoti hai, taaki bina phone verify kiye
// koi account na bane.
app.post('/api/auth/register', (req, res) => {
  res.status(410).json({ error: 'Use OTP flow: POST /api/otp/send, then POST /api/otp/verify, then POST /api/profile/complete' });
});
app.post('/api/auth/login', (req, res) => {
  const { phone, pass } = req.body || {};
  if (!phone || !pass) return res.status(400).json({ error: 'phone and password required' });
  const u = db.users.find(x => x.phone === phone);
  if (!u || !verifyPassword(pass, u.passHash || u.pass)) return res.status(401).json({ error: 'Wrong phone or password' });
  res.json({ token: issueSession('user', { phone, name: u.name }), role: 'user', name: u.name, phone });
});
app.post('/api/counter/register', (req, res) => {
  res.status(410).json({ error: 'Use OTP flow: POST /api/otp/send, then POST /api/otp/verify, then POST /api/profile/complete with accountType=counter and area' });
});
app.post('/api/counter/login', (req, res) => {
  const { user, pass } = req.body || {};
  const c = db.counters.find(x => x.user === user);
  if (!c || !verifyPassword(pass, c.passHash || c.pass)) return res.status(401).json({ error: 'Invalid counter login' });
  res.json({ token: issueSession('counter', { phone: c.phone, counterId: c.id, name: c.name }), role: 'counter', counter: publicCounter(c) });
});
app.patch('/api/counter/:id', requireAuth, (req, res) => {
  const c = db.counters.find(x => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Counter not found' });
  if (req.auth.role !== 'admin' && req.auth.counterId !== c.id) return res.status(403).json({ error: 'You can only update your own counter' });
  const { sumos, phone, name } = req.body || {};
  if (sumos !== undefined && sumos >= 0) c.sumos = sumos;
  if (phone !== undefined) c.phone = phone;
  if (name) c.name = name;
  save(db); res.json(publicCounter(c));
});

// ---------- bookings (auth required; double-booking blocked server-side, 409) ----------
app.post('/api/bookings', requireAuth, requireRole('user', 'counter'), (req, res) => {
  const { tripId, seats, passengerName, phone } = req.body || {};
  const t = db.trips.find(x => x.id === tripId);
  if (!t) return res.status(404).json({ error: 'Trip not found' });
  if (sunday(t.date)) return res.status(400).json({ error: 'Sunday — counters closed, no trips' });
  if (!Array.isArray(seats) || !seats.length) return res.status(400).json({ error: 'Select at least one seat' });
  if (seats.some(s => !/^S\d+$/.test(s) || Number(s.slice(1)) < 1 || Number(s.slice(1)) > t.totalSeats)) {
    return res.status(400).json({ error: 'Invalid seat (S1-S' + t.totalSeats + ')' });
  }
  const clash = seats.filter(s => t.bookedSeats.includes(s));
  if (clash.length) return res.status(409).json({ error: 'Already booked: ' + clash.join(', ') });
  const fare = t.fare * seats.length;
  const fee = PLATFORM_FEE_PER_SEAT * seats.length;
  db.seq += 1;
  const booking = {
    id: 'MSS-' + db.seq, tripId, from: t.from, to: t.to, date: t.date, time: t.time,
    sumoNo: t.sumoNo, driverMobile: t.driverMobile, counter: t.counter, counterId: t.counterId || null,
    seats, passengerName: passengerName || req.auth.name || 'Passenger',
    phone: phone || req.auth.phone || '', bookedByRole: req.auth.role,
    fare, platformFee: fee, total: fare + fee,
    payment: 'NO PAYMENT — booking only, pay at counter', status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };
  t.bookedSeats.push(...seats);
  db.bookings.push(booking); save(db);
  res.status(201).json(booking);
});

function bookingVisibleTo(b, auth) {
  if (auth.role === 'admin') return true;
  if (auth.role === 'user') return b.phone === auth.phone;
  if (auth.role === 'counter') {
    const t = db.trips.find(x => x.id === b.tripId);
    return t && t.counterId === auth.counterId;
  }
  return false;
}
app.get('/api/bookings/:id', requireAuth, (req, res) => {
  const b = db.bookings.find(x => x.id === req.params.id);
  if (!b || !bookingVisibleTo(b, req.auth)) return res.status(404).json({ error: 'Booking not found' });
  res.json(b);
});
app.get('/api/bookings', requireAuth, (req, res) => {
  const { phone } = req.query;
  let list = db.bookings.filter(b => bookingVisibleTo(b, req.auth));
  if (phone) list = list.filter(b => b.phone === phone);
  res.json(list);
});
// Cancel — frees the seats again. Only the passenger who booked, the owning
// counter, or the admin can cancel.
app.post('/api/bookings/:id/cancel', requireAuth, (req, res) => {
  const b = db.bookings.find(x => x.id === req.params.id);
  if (!b || !bookingVisibleTo(b, req.auth)) return res.status(404).json({ error: 'Booking not found' });
  if (b.status === 'CANCELLED') return res.status(409).json({ error: 'Booking already cancelled' });
  const t = db.trips.find(x => x.id === b.tripId);
  if (t) t.bookedSeats = t.bookedSeats.filter(s => !b.seats.includes(s));
  b.status = 'CANCELLED'; b.cancelledAt = new Date().toISOString();
  save(db); res.json(b);
});

// ---------- parcels (unchanged from demo build) ----------
app.post('/api/parcels', (req, res) => {
  const { from, to, date, senderName, senderPhone, receiverName, receiverPhone, weightKg, description } = req.body || {};
  if (!from || !to || !senderName || !receiverName) return res.status(400).json({ error: 'from, to, sender and receiver names required' });
  if (from === to) return res.status(400).json({ error: 'Pickup and drop districts must be different' });
  const weight = Math.max(0, Number(weightKg) || 0);
  const price = PARCEL_BASE_FEE + Math.ceil(weight) * PARCEL_PER_KG;
  db.parcelSeq += 1;
  const p = {
    id: 'MSS-P' + db.parcelSeq, from, to, date: date || '2026-12-22',
    senderName, senderPhone: senderPhone || '', receiverName, receiverPhone: receiverPhone || '',
    weightKg: weight, description: description || '', price, priceNote: 'ESTIMATE Rs 30 base + Rs 10/kg',
    status: 'BOOKED', photoProof: false, deliveredNote: '',
    createdAt: new Date().toISOString(),
  };
  db.parcels.push(p); save(db);
  res.status(201).json(p);
});
app.get('/api/parcels/:id', (req, res) => {
  const p = db.parcels.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Parcel not found' });
  res.json(p);
});
app.get('/api/parcels', (req, res) => {
  const { phone } = req.query;
  res.json(phone ? db.parcels.filter(p => p.senderPhone === phone || p.receiverPhone === phone) : db.parcels);
});
app.patch('/api/parcels/:id/delivered', (req, res) => {
  const p = db.parcels.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Parcel not found' });
  const { photoProof, note } = req.body || {};
  if (!photoProof) return res.status(400).json({ error: 'Photo proof is required to mark a parcel delivered' });
  p.status = 'DELIVERED'; p.photoProof = true; p.deliveredNote = note || '';
  save(db); res.json(p);
});

// ---------- counter trips (auth required, own trips only) ----------
app.get('/api/counter/trips', requireAuth, requireRole('counter'), (req, res) => {
  res.json(db.trips.filter(t => t.counterId === req.auth.counterId));
});
app.post('/api/counter/trips', requireAuth, requireRole('counter'), (req, res) => {
  const { from, to, date, time, sumoNo, driverMobile, driverName, fare, totalSeats } = req.body || {};
  if (!from || !to || !sumoNo) return res.status(400).json({ error: 'from, to, sumoNo required' });
  if (from === to) return res.status(400).json({ error: 'from and to must be different districts' });
  if (sunday(date)) return res.status(400).json({ error: 'Sunday — counters closed, no trips' });
  const counter = db.counters.find(c => c.id === req.auth.counterId);
  const t = { id: 't' + Date.now(), routeId: 'custom', from, to, date: date || '2026-12-22', time: time || '06:00', sumoNo, driverName: driverName || 'Driver', driverMobile: driverMobile || '', counter: counter ? counter.name : from + ' Counter', counterId: req.auth.counterId, totalSeats: totalSeats || 12, bookedSeats: [], fare: fare || 500, fareNote: 'ESTIMATE', status: 'scheduled' };
  db.trips.push(t); save(db); res.status(201).json(t);
});
app.patch('/api/counter/trips/:id', requireAuth, requireRole('counter'), (req, res) => {
  const t = db.trips.find(x => x.id === req.params.id);
  if (!t || t.counterId !== req.auth.counterId) return res.status(404).json({ error: 'Trip not found' });
  const { time, sumoNo, driverMobile, driverName, totalSeats, status } = req.body || {};
  if (time) t.time = time;
  if (sumoNo) t.sumoNo = sumoNo;
  if (driverMobile !== undefined) t.driverMobile = driverMobile;
  if (driverName) t.driverName = driverName;
  if (totalSeats && totalSeats >= t.bookedSeats.length && totalSeats <= 20) t.totalSeats = totalSeats;
  if (status) t.status = status;
  save(db); res.json(t);
});
app.delete('/api/counter/trips/:id', requireAuth, requireRole('counter'), (req, res) => {
  const i = db.trips.findIndex(x => x.id === req.params.id);
  if (i < 0 || db.trips[i].counterId !== req.auth.counterId) return res.status(404).json({ error: 'Trip not found' });
  if (db.trips[i].bookedSeats.length) return res.status(409).json({ error: 'Cannot remove — seats already booked on this Sumo' });
  db.trips.splice(i, 1); save(db); res.json({ removed: true });
});

// ---------- admin (founder only) ----------
app.get('/api/admin/overview', requireAuth, requireRole('admin'), (req, res) => {
  const confirmed = db.bookings.filter(b => b.status === 'CONFIRMED');
  res.json({
    users: db.users.length, counters: db.counters.length, trips: db.trips.length,
    bookings: db.bookings.length, confirmedBookings: confirmed.length,
    cancelledBookings: db.bookings.length - confirmed.length,
    totalFare: confirmed.reduce((s, b) => s + b.total, 0),
    adminSet: !!db.admin,
  });
});
app.get('/api/admin/bookings', requireAuth, requireRole('admin'), (req, res) => {
  const { counterId, phone } = req.query;
  let list = db.bookings;
  if (counterId) list = list.filter(b => b.counterId === counterId);
  if (phone) list = list.filter(b => b.phone === phone);
  res.json(list);
});
app.get('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.users.map(publicUser));
});
app.get('/api/admin/counters', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.counters.map(publicCounter));
});
app.get('/api/admin/trips', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.trips);
});

app.get('/api/health', (req, res) => res.json({ ok: true, districts: db.districts.length, trips: db.trips.length, bookings: db.bookings.length, parcels: db.parcels.length, counters: db.counters.length, users: db.users.length, adminSet: !!db.admin }));

if (require.main === module) {
  app.listen(PORT, () => console.log('Mizoram Sumo Service running on http://localhost:' + PORT));
} else {
  module.exports = { app, findOrCreateGoogleAccount, googleConfigured, issueSession };
}
