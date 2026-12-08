/* Passkeys (WebAuthn) for the HUGO TECH administrator: sign in with the fingerprint, face or screen lock of a phone
   or computer instead of a password and authenticator code. The browser checks the person (user verification);
   the server checks the signature with the public key saved when the passkey was added.
   A passkey can only be added from a session that already passed the authenticator code. */
const crypto = require('node:crypto');
const { db, q } = require('./db');
const { route, role, fail } = require('./router');
const A = require('./auth');
const limits = require('./rate-limit');
const { securityEvent } = require('./security-events');

db.exec(`CREATE TABLE IF NOT EXISTS admin_passkeys (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  cred_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  alg INTEGER NOT NULL,
  sign_count INTEGER NOT NULL DEFAULT 0,
  label TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  last_used INTEGER
)`);

const CHALLENGE_MS = 5 * 60e3;
const challenges = new Map();
setInterval(() => { const now = Date.now(); for (const [k, v] of challenges) if (v.exp <= now) challenges.delete(k); }, 60e3).unref();

const b64 = buf => Buffer.from(buf).toString('base64url');
const unb64 = (value, max = 4096) => {
  if (typeof value !== 'string' || !value || value.length > max || !/^[A-Za-z0-9_-]+$/.test(value)) fail(400, 'The passkey response is not valid.');
  return Buffer.from(value, 'base64url');
};
const sha256 = data => crypto.createHash('sha256').update(data).digest();

/* The site the passkey belongs to is the host the administrator opened (for example kid.hugotech.co.tz). */
function site(req) {
  const host = String(req.headers.host || '').toLowerCase();
  if (!/^[a-z0-9.-]+(:\d+)?$/.test(host)) fail(400, 'Passkeys are not available on this address.');
  const rpId = host.replace(/:\d+$/, '');
  const local = /^(localhost|127\.0\.0\.1)$/.test(rpId);
  const origins = new Set(['https://' + host]);
  if (local) origins.add('http://' + host);
  return { rpId, origins };
}

function newChallenge(kind, userId = null) {
  if (challenges.size >= 5000) challenges.delete(challenges.keys().next().value);
  const value = b64(crypto.randomBytes(32));
  challenges.set(value, { kind, userId, exp: Date.now() + CHALLENGE_MS });
  return value;
}
function takeChallenge(value, kind, userId = null) {
  const entry = typeof value === 'string' ? challenges.get(value) : null;
  if (entry) challenges.delete(value);
  if (!entry || entry.kind !== kind || entry.exp <= Date.now() || (userId != null && entry.userId !== userId)) {
    fail(400, 'The passkey request has expired. Try again.');
  }
  return entry;
}

/* Checks shared by adding and using a passkey: what the browser signed, for which site, and that the person was verified. */
function checkClient(req, body, kind, challengeKind, userId = null) {
  const { rpId, origins } = site(req);
  const clientRaw = unb64(body.clientDataJSON, 4096);
  let client;
  try { client = JSON.parse(clientRaw.toString('utf8')); } catch { fail(400, 'The passkey response is not valid.'); }
  if (client.type !== kind || !origins.has(client.origin)) fail(400, 'The passkey was made for a different site.');
  const entry = takeChallenge(client.challenge, challengeKind, userId);
  const auth = unb64(body.authenticatorData, 4096);
  if (auth.length < 37 || !auth.subarray(0, 32).equals(sha256(rpId))) fail(400, 'The passkey was made for a different site.');
  const flags = auth[32];
  if (!(flags & 0x01) || !(flags & 0x04)) fail(400, 'Unlock with your fingerprint, face or screen lock to use the passkey.');
  return { clientRaw, auth, entry, signCount: auth.readUInt32BE(33) };
}

/* ---------- Adding a passkey (signed-in administrator) ---------- */
route('POST', '/api/admin/passkeys/options', (u, b, req) => {
  role(u, 'superadmin');
  if (!u.admin_mfa) fail(403, 'Sign in with your authenticator code before adding a passkey.');
  const { rpId } = site(req);
  const existing = q.all('SELECT cred_id FROM admin_passkeys WHERE user_id=?', u.id);
  if (existing.length >= 10) fail(400, 'Remove an old passkey before adding another one.');
  return {
    challenge: newChallenge('create', u.id),
    rp: { id: rpId, name: 'HUGO KID Admin' },
    user: { id: b64(Buffer.from('hk-admin-' + u.id)), name: u.email || u.phone || 'admin', displayName: u.name || 'HUGO TECH' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' },
    excludeCredentials: existing.map(row => ({ type: 'public-key', id: row.cred_id })),
    timeout: 60000,
    attestation: 'none',
  };
});
route('POST', '/api/admin/passkeys', (u, b, req) => {
  role(u, 'superadmin');
  if (!u.admin_mfa) fail(403, 'Sign in with your authenticator code before adding a passkey.');
  const { auth } = checkClient(req, b, 'webauthn.create', 'create', u.id);
  if (!(auth[32] & 0x40) || auth.length < 55) fail(400, 'The passkey response is not valid.');
  const credId = unb64(b.id, 1024);
  const idLength = auth.readUInt16BE(53);
  if (!auth.subarray(55, 55 + idLength).equals(credId)) fail(400, 'The passkey response is not valid.');
  const alg = Number(b.algorithm);
  if (![-7, -257].includes(alg)) fail(400, 'This device offers a passkey type HUGO KID does not support.');
  let key;
  try { key = crypto.createPublicKey({ key: unb64(b.publicKey, 2048), format: 'der', type: 'spki' }); }
  catch { fail(400, 'This browser cannot add passkeys. Use an up-to-date Chrome, Edge or Safari.'); }
  if ((alg === -7) !== (key.asymmetricKeyType === 'ec')) fail(400, 'The passkey response is not valid.');
  const label = (typeof b.label === 'string' ? b.label : '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60) || 'Passkey';
  try {
    q.run('INSERT INTO admin_passkeys(user_id, cred_id, public_key, alg, sign_count, label, created) VALUES (?,?,?,?,?,?,?)',
      u.id, b64(credId), key.export({ type: 'spki', format: 'pem' }), alg, auth.readUInt32BE(33), label, Date.now());
  } catch { fail(409, 'This passkey is already added.'); }
  securityEvent('admin_passkey_added', { actor: u.id, severity: 'alert' });
  return { ok: true };
});
route('GET', '/api/admin/passkeys', u => {
  role(u, 'superadmin');
  return q.all('SELECT id, label, created, last_used FROM admin_passkeys WHERE user_id=? ORDER BY created', u.id);
});
route('DELETE', '/api/admin/passkeys/:id', (u, b, req, p) => {
  role(u, 'superadmin');
  const row = q.get('SELECT id FROM admin_passkeys WHERE id=? AND user_id=?', +p.id, u.id);
  if (!row) fail(404, 'Not found.');
  q.run('DELETE FROM admin_passkeys WHERE id=?', row.id);
  securityEvent('admin_passkey_removed', { actor: u.id, severity: 'alert' });
  return { ok: true };
});

/* ---------- Signing in with a passkey ---------- */
route('POST', '/api/login/passkey/options', (u, b, req) => {
  limits.hit('passkey-ip:' + limits.clientIp(req), 60, 15 * 60e3, 'Too many sign-in attempts. Try again in 15 minutes.');
  const { rpId } = site(req);
  return { challenge: newChallenge('get'), rpId, timeout: 60000, userVerification: 'required' };
});
route('POST', '/api/login/passkey', (u, b, req) => {
  const ipKey = 'passkey-fail:' + limits.clientIp(req);
  if (limits.blocked(ipKey, 20)) fail(429, 'Too many sign-in attempts. Try again in 15 minutes.');
  const denied = reason => {
    try { limits.hit(ipKey, 20, 15 * 60e3); } catch {}
    securityEvent('admin_passkey_denied', { reason, severity: 'alert' });
    fail(401, 'The passkey was not accepted. Try again or sign in with your password.');
  };
  const credId = b64(unb64(b.id, 1024));
  const pass = q.get('SELECT * FROM admin_passkeys WHERE cred_id=?', credId);
  if (!pass) denied('unknown');
  const user = q.get('SELECT * FROM users WHERE id=?', pass.user_id);
  if (!user || user.role !== 'superadmin' || A.accessStatus(user) !== 'active') denied('account');
  const { clientRaw, auth, signCount } = checkClient(req, b, 'webauthn.get', 'get');
  const signed = Buffer.concat([auth, sha256(clientRaw)]);
  let ok = false;
  try { ok = crypto.verify('sha256', signed, crypto.createPublicKey(pass.public_key), unb64(b.signature, 1024)); } catch {}
  if (!ok) denied('signature');
  /* A counter that goes backwards means the passkey may have been copied. */
  if ((signCount || pass.sign_count) && signCount <= pass.sign_count) denied('counter');
  q.run('UPDATE admin_passkeys SET sign_count=?, last_used=? WHERE id=?', signCount, Date.now(), pass.id);
  securityEvent('admin_passkey_signin', { actor: user.id });
  return { token: A.newToken(user.id, true), user: A.publicUser(user) };
});

module.exports = { site };
