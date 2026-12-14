import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple JSON-file user store.
// NOTE: On Railway the container filesystem is ephemeral — this file resets on
// every redeploy. For real persistence, attach a Railway Volume mounted at
// USERS_DIR, or migrate to Postgres. See README.
const DATA_DIR = process.env.USERS_DIR || path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '{}', 'utf-8');
  }
}

export function loadUsers() {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

export function saveUsers(users) {
  ensureStore();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

export function getUser(email) {
  const users = loadUsers();
  return users[email.toLowerCase().trim()] || null;
}

export function upsertUser(email, patch) {
  const users = loadUsers();
  const key = email.toLowerCase().trim();
  users[key] = { ...(users[key] || {}), ...patch };
  saveUsers(users);
  return users[key];
}
