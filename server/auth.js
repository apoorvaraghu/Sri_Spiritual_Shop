import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { getUser, upsertUser } from './users.js';

const router = express.Router();

const SESSION_SECRET =
  process.env.SESSION_SECRET || 'dev-only-insecure-secret-change-me';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const TOKEN_TTL = '30d';

const googleClient = GOOGLE_CLIENT_ID
  ? new OAuth2Client(GOOGLE_CLIENT_ID)
  : null;

function issueToken(email) {
  return jwt.sign({ email }, SESSION_SECRET, { expiresIn: TOKEN_TTL });
}

// Shape returned to the client — never includes the password hash.
function publicUser(u) {
  return {
    email: u.email,
    name: u.name || '',
    authProvider: u.authProvider || 'password',
  };
}

// Middleware: attach req.user if a valid Bearer token is present.
export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const { email } = jwt.verify(token, SESSION_SECRET);
    const u = getUser(email);
    if (!u) return res.status(401).json({ error: 'User not found' });
    req.user = u;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// --- Email + password signup ---
router.post('/signup', async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');
  const name = String(req.body.name || '').trim();

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters' });
  }
  if (getUser(email)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = upsertUser(email, {
    email,
    name,
    passwordHash,
    authProvider: 'password',
    created: new Date().toISOString(),
  });

  const token = issueToken(email);
  res.json({ token, user: publicUser(user) });
});

// --- Email + password login ---
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const password = String(req.body.password || '');

  const user = getUser(email);
  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  upsertUser(email, { lastLogin: new Date().toISOString() });
  const token = issueToken(email);
  res.json({ token, user: publicUser(user) });
});

// --- Google sign-in: verify the ID token server-side ---
router.post('/google', async (req, res) => {
  if (!googleClient) {
    return res
      .status(500)
      .json({ error: 'Google sign-in is not configured on the server' });
  }

  const credential = req.body.credential;
  if (!credential) {
    return res.status(400).json({ error: 'Missing Google credential' });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (err) {
    console.error('[auth] Google token verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid Google credential' });
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ error: 'Google account email not verified' });
  }

  const email = payload.email.toLowerCase().trim();
  const existing = getUser(email);

  const user = upsertUser(email, {
    email,
    name: existing?.name || payload.name || email.split('@')[0],
    authProvider: existing?.authProvider || 'google',
    googleSub: payload.sub,
    created: existing?.created || new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  });

  const token = issueToken(email);
  res.json({ token, user: publicUser(user) });
});

// --- Current user from token ---
router.get('/me', authRequired, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
