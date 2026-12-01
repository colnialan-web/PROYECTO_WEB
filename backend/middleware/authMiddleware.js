const crypto = require('node:crypto');
const env = require('../config/env');
const { getDb } = require('../config/db');

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

function verifyPassword(plainPassword, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(String(plainPassword), salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function base64UrlEncode(input) {
  return Buffer.from(typeof input === 'string' ? input : JSON.stringify(input))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  return Buffer.from(base64, 'base64').toString('utf8');
}

function signToken(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const exp = Math.floor(Date.now() / 1000) + env.TOKEN_EXPIRES_HOURS * 3600;
  const body = { ...payload, exp, iat: Math.floor(Date.now() / 1000) };
  const unsigned = `${base64UrlEncode(header)}.${base64UrlEncode(body)}`;
  const signature = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(unsigned)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${unsigned}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, b, sig] = parts;
  const unsigned = `${h}.${b}`;
  const expectedSig = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(unsigned)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  if (sig !== expectedSig) return null;
  try {
    const payload = JSON.parse(base64UrlDecode(b));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch (_) {
    return null;
  }
}

function extractUserFromRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) return null;

  const db = getDb();
  const user = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.city, u.avatar_url, u.is_verified,
              o.id AS owner_id, o.business_name, o.whatsapp_phone, o.nit_document
       FROM users u
       LEFT JOIN owners o ON o.user_id = u.id
       WHERE u.id = ?`
    )
    .get(decoded.id);
  return user || null;
}

function optionalAuth(req, _res, next) {
  req.user = extractUserFromRequest(req);
  next();
}

function requireAuth(req, res, next) {
  const user = extractUserFromRequest(req);
  if (!user) {
    return res.status(401).json({
      ok: false,
      error: 'Debes iniciar sesión para realizar esta acción.'
    });
  }
  req.user = user;
  next();
}

function requireRole(allowedRoles) {
  return (req, res, next) => {
    const user = extractUserFromRequest(req);
    if (!user) {
      return res.status(401).json({
        ok: false,
        error: 'Autenticación requerida.'
      });
    }
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        ok: false,
        error: `Permiso denegado. Esta operación requiere rol: ${allowedRoles.join(' o ')}.`
      });
    }
    req.user = user;
    next();
  };
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  optionalAuth,
  requireAuth,
  requireRole
};
