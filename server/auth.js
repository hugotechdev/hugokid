
const crypto = require('crypto');
const { q } = require('./db');

function hashPass(p) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(p), salt, 64).toString('hex');
  return salt + ':' + h;
}
/* New passwords: 8–128 characters and not one of the most guessed passwords. */
const COMMON = new Set(['12345678','123456789','1234567890','password','password1','11111111','00000000','12341234','87654321','qwertyui','qwerty123','abcd1234','iloveyou','tanzania','asdfghjk','abc12345','1q2w3e4r','11223344','password123','welcome1','admin123','11112222']);
function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < 8 || p.length > 128) return 'Choose a password between 8 and 128 characters.';
  if (COMMON.has(p.toLowerCase()) || /^(.)\1+$/.test(p)) return 'This password is too easy to guess. Choose another one.';
  return '';
}
/* Same work as a real check, so a missing account takes as long as a wrong password. */
const DUMMY = hashPass('not-a-real-password');
function checkPass(p, stored) {
  const [salt, h] = String(stored || '').split(':');
  if (!/^[a-f0-9]{32}$/i.test(salt) || !/^[a-f0-9]{128}$/i.test(h || '')) return false;
  const x = crypto.scryptSync(String(p), salt, 64);
  return crypto.timingSafeEqual(x, Buffer.from(h, 'hex'));
}
/* Sessions end after 30 days without use, and always after 180 days. Administrator sessions last 12 hours. */
const IDLE = 30 * 86400e3, ABSOLUTE = 180 * 86400e3, ADMIN = 12 * 3600e3;
try { q.run('ALTER TABLE sessions ADD COLUMN last_used INTEGER'); } catch {}
setInterval(() => {
  const now = Date.now();
  q.run('DELETE FROM sessions WHERE created < ? OR COALESCE(last_used, created) < ?', now - ABSOLUTE, now - IDLE);
}, 3600e3).unref();
function newToken(userId, mfa=false) {
  const t = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  q.run('INSERT INTO sessions(token, user_id, created, admin_mfa, last_used) VALUES (?,?,?,?,?)', t, userId, now, Number(mfa), now);
  return t;
}
function userFromToken(token) {
  if (!token || typeof token !== 'string' || token.length > 200) return null;
  const user=q.get(`SELECT u.*,s.admin_mfa,s.created AS session_created,s.last_used AS session_used FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?`,token);
  if (!user) return null;
  const now = Date.now(), used = user.session_used || user.session_created;
  const limit = ['superadmin', 'school_admin'].includes(user.role) && require('./mfa').enabled() ? ADMIN : IDLE;
  if (now - used > limit || now - user.session_created > ABSOLUTE) { q.run('DELETE FROM sessions WHERE token=?', token); return null; }
  if (now - used > 3600e3) q.run('UPDATE sessions SET last_used=? WHERE token=?', now, token);
  if (require('./mfa').required(user) && !user.admin_mfa && accessStatus(user)!=='pending') return null;
  return user;
}
function tokenOf(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return null;
}
function accessStatus(user, school) {
  if (!user || user.role === 'superadmin') return 'active';
  if (user.role === 'parent') return user.access_status || 'active';
  return (school || (user.school_id && q.get('SELECT status FROM schools WHERE id = ?', user.school_id)))?.status || 'active';
}

function registrationPending(id) {
  return !!q.get('SELECT 1 FROM customer_registrations WHERE user_id = ? AND completed IS NULL', id);
}

function publicUser(u) {
  if (!u) return null;
  const school = u.school_id ? q.get('SELECT * FROM schools WHERE id = ?', u.school_id) : null;
  return {
    id: u.id, role: u.role, name: u.name, phone: u.phone, email: u.email, must_change: !!u.must_change, access_status: accessStatus(u, school),
    registration_pending: registrationPending(u.id),
    school: school ? { id: school.id, name: school.name, type: school.type, region: school.region, district: school.district, levels: JSON.parse(school.levels || '[]') } : null,
  };
}

function code(n = 6) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < n; i++) s += A[crypto.randomInt(A.length)];
  return s;
}
function tempPassword() { return 'HK-' + code(6); }

function bootstrap() {
  const has = q.get(`SELECT id FROM users WHERE role = 'superadmin'`);
  if (has) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const pass = process.env.ADMIN_PASSWORD;
  if (!email || !pass || pass.length < 12) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters before first startup.');
  q.run(`INSERT INTO users(role, name, email, pass, must_change, created) VALUES ('superadmin', 'HUGO TECH', ?, ?, 1, ?)`, email, hashPass(pass), Date.now());
  console.log("[HUGO KID] Created initial administrator account.");
}

module.exports = { hashPass, checkPass, passwordProblem, DUMMY, newToken, userFromToken, tokenOf, publicUser, code, tempPassword, bootstrap, accessStatus, registrationPending };
