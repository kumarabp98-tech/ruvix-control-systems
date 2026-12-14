import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_WINDOW = 25;

// Default salted scrypt hash used only when STAFF_PASSWORD env var is not configured
const INITIAL_STAFF_USERNAME = 'ruvixadmin';
const INITIAL_PASSWORD_SALT = 'ruvix_billing_2026_salt_v1';
const INITIAL_PASSWORD_HASH_HEX =
  '25d9e6fb5c325be97db53f5071c261b40e2acddae0c1a9e1d207a67a92da34472d733162b11881f0975494ed91cfc6b22b7fcc4a8c7cab30d8f301abe929300c';

interface StaffSession {
  username: string;
  expiresAt: number;
}

const activeSessions = new Map<string, StaffSession>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyStaffCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.STAFF_USERNAME?.trim() || INITIAL_STAFF_USERNAME;
  const usernameMatches = safeEqualText(username.trim(), expectedUsername);

  const envPassword = process.env.STAFF_PASSWORD;
  let passwordMatches = false;

  if (envPassword && envPassword.length > 0) {
    passwordMatches = safeEqualText(password, envPassword);
  } else {
    const derived = crypto.scryptSync(password, INITIAL_PASSWORD_SALT, 64);
    const expected = Buffer.from(INITIAL_PASSWORD_HASH_HEX, 'hex');
    passwordMatches = derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }

  return usernameMatches && passwordMatches;
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS_PER_WINDOW) {
    return false;
  }
  entry.count += 1;
  return true;
}

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Staff Login API (verifies credentials strictly on server, returns in-memory Bearer token)
  app.post('/api/staff/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const { username, password } = req.body ?? {};
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.trim().length === 0 ||
      password.length === 0 ||
      username.length > 128 ||
      password.length > 128
    ) {
      res.status(400).json({
        ok: false,
        error: 'Please enter both Username and Password.',
      });
      return;
    }

    if (!verifyStaffCredentials(username, password)) {
      res.status(401).json({
        ok: false,
        error: 'Invalid username or password. Please check your credentials and try again.',
      });
      return;
    }

    pruneExpiredSessions();
    const token = crypto.randomBytes(32).toString('hex');
    const cleanUser = username.trim();
    activeSessions.set(token, {
      username: cleanUser,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      ok: true,
      token,
      username: cleanUser,
    });
  });

  app.get('/api/staff/session', (req, res) => {
    pruneExpiredSessions();
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const session = activeSessions.get(token);
    if (!session || session.expiresAt <= Date.now()) {
      activeSessions.delete(token);
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, username: session.username });
  });

  app.post('/api/staff/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RUVIX Control Systems server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
