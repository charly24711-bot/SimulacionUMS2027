import crypto from 'node:crypto';

const DEFAULT_TEACHER_PIN = 'UPMS2027';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const activeTokens = new Map();

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest();
}

export function getConfiguredTeacherPin() {
  const envPin = String(process.env.TEACHER_PIN || '').trim();
  return envPin || DEFAULT_TEACHER_PIN;
}

export function isUsingDefaultTeacherPin() {
  return !String(process.env.TEACHER_PIN || '').trim();
}

export function verifyTeacherPin(candidate) {
  const clean = String(candidate || '').trim();
  if (!clean) return false;
  const expected = getConfiguredTeacherPin();
  return crypto.timingSafeEqual(sha256(clean), sha256(expected));
}

function pruneExpiredTokens(nowMs = Date.now()) {
  for (const [token, expiresAt] of activeTokens.entries()) {
    if (expiresAt <= nowMs) {
      activeTokens.delete(token);
    }
  }
}

export function createTeacherSession(nowMs = Date.now()) {
  pruneExpiredTokens(nowMs);
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = nowMs + SESSION_TTL_MS;
  activeTokens.set(token, expiresAt);
  return {
    token,
    expiresAtIso: new Date(expiresAt).toISOString(),
  };
}

export function isValidTeacherToken(token, nowMs = Date.now()) {
  const clean = String(token || '').trim();
  if (!clean) return false;
  pruneExpiredTokens(nowMs);
  const expiresAt = activeTokens.get(clean);
  return typeof expiresAt === 'number' && expiresAt > nowMs;
}

export function revokeTeacherToken(token) {
  const clean = String(token || '').trim();
  if (!clean) return false;
  return activeTokens.delete(clean);
}

export function clearTeacherSessions() {
  activeTokens.clear();
}

export function extractTeacherToken(req, reqUrl) {
  const headerToken = req.headers['x-teacher-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const queryToken = reqUrl?.searchParams?.get('token');
  if (queryToken && queryToken.trim()) {
    return queryToken.trim();
  }
  return '';
}
