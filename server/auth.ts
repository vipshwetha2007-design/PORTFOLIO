import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { DATA_DIR, ensureDataDirs } from './store.ts';

const AUTH_DB_PATH = path.resolve(DATA_DIR, 'admin-auth.json');
const SESSION_SECRET_PATH = path.resolve(DATA_DIR, '.session-secret');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function resolveSigningSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16) {
    return process.env.SESSION_SECRET.trim();
  }
  try {
    ensureDataDirs();
    if (fs.existsSync(SESSION_SECRET_PATH)) {
      const existing = fs.readFileSync(SESSION_SECRET_PATH, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    const tmpPath = `${SESSION_SECRET_PATH}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmpPath, generated, { mode: 0o600 });
    fs.renameSync(tmpPath, SESSION_SECRET_PATH);
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const SIGNING_SECRET = resolveSigningSecret();

const revokedTokens = new Set<string>();

interface StoredAdminHash {
  salt: string;
  hash: string;
  createdAt: string;
}

function getEnvAdminPassword(): string | null {
  const val = process.env.ADMIN_PASSWORD;
  if (val && val.trim().length > 0) {
    return val.trim();
  }
  return null;
}

function readStoredHash(): StoredAdminHash | null {
  ensureDataDirs();
  if (!fs.existsSync(AUTH_DB_PATH)) return null;
  try {
    const raw = fs.readFileSync(AUTH_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminHash;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash: derived };
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAdminConfigStatus(): { configured: boolean; needsSetup: boolean } {
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return { configured: true, needsSetup: false };
  }
  const stored = readStoredHash();
  if (stored) {
    return { configured: true, needsSetup: false };
  }
  return { configured: false, needsSetup: true };
}

export function claimInitialAdminPassword(password: string): {
  ok: boolean;
  error?: string;
} {
  const status = getAdminConfigStatus();
  if (!status.needsSetup) {
    return { ok: false, error: 'Admin password has already been configured.' };
  }
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (trimmed.length > 128) {
    return { ok: false, error: 'Password must be 128 characters or fewer.' };
  }
  const { salt, hash } = hashPassword(trimmed);
  const record: StoredAdminHash = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  ensureDataDirs();
  const tmpPath = `${AUTH_DB_PATH}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(record, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, AUTH_DB_PATH);
  return { ok: true };
}

export function verifyAdminPassword(password: string): boolean {
  const candidate = password.trim();
  if (!candidate) return false;

  // Configured env var always overrides any claimed fallback hash
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return timingSafeCompare(candidate, envPw);
  }

  const stored = readStoredHash();
  if (!stored) return false;
  const { hash } = hashPassword(candidate, stored.salt);
  return timingSafeCompare(hash, stored.hash);
}

export function issueAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  if (!timingSafeCompare(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { role?: string; exp?: number };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function revokeAdminToken(token: string | undefined): void {
  if (token) {
    revokedTokens.add(token);
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice('Bearer '.length).trim();
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}
