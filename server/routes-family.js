
const { db, q } = require('./db');
const A = require('./auth');
const hub = require('./hub');
const limits = require('./rate-limit');
const { route, fail, need, J, now, role, classFor, childFor, className, childOut, hwOut, uniqueLinkCode, LEVELS, TERMS_VERSION } = require('./router');

route('GET', '/api/children', u => { role(u, 'parent'); return q.all('SELECT * FROM children WHERE parent_id = ? ORDER BY id', u.id).map(childOut); });
route('POST', '/api/children', (u, b) => {
  role(u, 'parent');
  if (b.name != null && (typeof b.name !== 'string' || b.name.length > 100)) fail(400, 'Enter a name of up to 100 characters.');
  if (b.birth != null && b.birth !== '' && (typeof b.birth !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.birth))) fail(400, 'Enter a valid date of birth.');
  if (b.local_id != null && (typeof b.local_id !== 'string' || b.local_id.length > 80)) fail(400, 'Invalid profile.');
  if (q.get('SELECT count(*) n FROM children WHERE parent_id = ?', u.id).n >= 25 && !b.local_id) fail(409, 'A family account can hold up to 25 children.');
  if (b.local_id) {
    const ex = q.get('SELECT * FROM children WHERE parent_id = ? AND local_id = ?', u.id, b.local_id);
    if (ex) { q.run('UPDATE children SET name = ?, birth = ?, color = ? WHERE id = ?', b.name || ex.name, b.birth || ex.birth, b.color || ex.color, ex.id); return childOut(q.get('SELECT * FROM children WHERE id = ?', ex.id)); }
  }
  const id = q.run('INSERT INTO children(name, birth, color, parent_id, local_id, created) VALUES (?,?,?,?,?,?)', need(b.name, "Enter a name"), b.birth || null, b.color || null, u.id, b.local_id || null, now()).lastInsertRowid;
  return childOut(q.get('SELECT * FROM children WHERE id = ?', Number(id)));
});

/* A parent removes a child profile from the family. A child who is also on a school's register stays with the school. */
route('DELETE', '/api/children/:id', (u, b, req, p) => {
  role(u, 'parent');
  const ch = q.get('SELECT * FROM children WHERE id = ? AND parent_id = ?', +p.id, u.id);
  if (!ch) fail(404, 'Child profile not found.');
  if (ch.school_id) q.run('UPDATE children SET parent_id = NULL, progress = NULL, local_id = NULL WHERE id = ?', ch.id);
  else q.run('DELETE FROM children WHERE id = ?', ch.id);
  return { ok: true };
});

route('POST', '/api/children/link', (u, b, req) => {
  role(u, 'parent');
  /* School codes are 6 characters, so guessing is limited: 10 wrong codes per account and per network each hour. */
  const keys = ['link-user:' + u.id, 'link-ip:' + limits.clientIp(req)];
  if (keys.some(key => limits.blocked(key, 10))) fail(429, 'Too many wrong codes. Ask the school to confirm the code and try again in an hour.');
  const code = need(b.code, "Enter a code").toUpperCase().replace(/\s+/g, '').slice(0, 20);
  const st = q.get('SELECT * FROM children WHERE link_code = ?', code);
  if (!st) { keys.forEach(key => { try { limits.hit(key, 10, 3600e3); } catch {} }); fail(404, "Code not found. Check with the school"); }
  if (st.parent_id && st.parent_id !== u.id) fail(409, "This code has already been used by another parent");
  const mine = b.child_id ? q.get('SELECT * FROM children WHERE id = ? AND parent_id = ?', +b.child_id, u.id) : null;
  if (b.child_id != null && !mine) fail(403,'Choose a child profile you own.');
  if (mine && mine.id !== st.id) {

    if (st.parent_id || mine.school_id) fail(409, 'A child profile is already linked. Check the selected child and school code.');
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const table of ['attendance', 'submissions', 'files', 'messages']) {
        q.run(`UPDATE ${table} SET child_id = ? WHERE child_id = ?`, mine.id, st.id);
      }
      q.run('UPDATE children SET link_code = NULL WHERE id = ?', st.id);
      q.run('UPDATE children SET school_id = ?, class_id = ?, link_code = ? WHERE id = ?', st.school_id, st.class_id, code, mine.id);
      q.run('DELETE FROM children WHERE id = ?', st.id);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    return childOut(q.get('SELECT * FROM children WHERE id = ?', mine.id));
  }
  q.run('UPDATE children SET parent_id = ?, local_id = COALESCE(?, local_id), color = COALESCE(?, color), birth = COALESCE(?, birth) WHERE id = ?', u.id, b.local_id || null, b.color || null, b.birth || null, st.id);
  return childOut(q.get('SELECT * FROM children WHERE id = ?', st.id));
});
route('PUT', '/api/children/:id', (u, b, req, p) => {
  role(u, 'parent');
  const ch = childFor(u, p.id);
  for (const key of ['allow_audio','allow_video']) if (b[key] !== undefined && typeof b[key] !== 'boolean') fail(400,'Choose a Boolean call permission.');
  if (b.name != null && (typeof b.name !== 'string' || b.name.length > 100)) fail(400, 'Enter a name of up to 100 characters.');
  q.run('UPDATE children SET name = ?, birth = ?, color = ?, allow_audio = ?, allow_video = ? WHERE id = ?',
    b.name || ch.name, b.birth || ch.birth, b.color || ch.color,
    b.allow_audio === undefined ? ch.allow_audio : (b.allow_audio ? 1 : 0), b.allow_video === undefined ? ch.allow_video : (b.allow_video ? 1 : 0), ch.id);
  if (b.allow_audio === false || b.allow_video === false) hub.closeChild(ch.id);
  return childOut(q.get('SELECT * FROM children WHERE id = ?', ch.id));
});

route('PUT', '/api/children/:id/progress', (u, b, req, p) => {
  role(u, 'parent');
  const ch = childFor(u, p.id);
  if (b.progress != null && (typeof b.progress !== 'object' || Array.isArray(b.progress))) fail(400, 'Enter valid progress data.');
  const txt = JSON.stringify(require('./progress-backup').backup(b.progress));
  if (txt.length > 300000) fail(413, "Too much data");
  q.run('UPDATE children SET progress = ?, name = COALESCE(?, name), birth = COALESCE(?, birth), color = COALESCE(?, color) WHERE id = ?', txt, b.name || null, b.birth || null, b.color || null, ch.id);
  return { ok: true };
});

route('PUT', '/api/children/:id/curriculum', (u, b, req, p) => {
  role(u,'parent');
  return require('./curriculum-progress').syncCurriculum(childFor(u,p.id),b.progress);
});

route('DELETE', '/api/account', (u) => {
  role(u, 'parent');
  db.exec('BEGIN IMMEDIATE');
  try {
    q.run('UPDATE children SET parent_id = NULL, progress = NULL, local_id = NULL WHERE parent_id = ? AND school_id IS NOT NULL', u.id);
    q.run('DELETE FROM children WHERE parent_id = ?', u.id);
    q.run('DELETE FROM messages WHERE from_id = ? OR to_id = ?', u.id, u.id);
    q.run('DELETE FROM users WHERE id = ?', u.id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  hub.closeUser(u.id);
  return { ok: true };
});

/* Marafiki (wazazi wote wawili wanakubali) */
route('POST', '/api/children/:id/invite', (u, b, req, p) => {
  role(u, 'parent');
  const ch = childFor(u, p.id);
  q.run('DELETE FROM invites WHERE child_id = ? OR expires < ?', ch.id, now());
  let c; do { c = A.code(6); } while (q.get('SELECT code FROM invites WHERE code = ?', c));
  q.run('INSERT INTO invites(code, child_id, expires) VALUES (?,?,?)', c, ch.id, now() + 48 * 3600e3);
  return { code: c, expires: now() + 48 * 3600e3 };
});
route('POST', '/api/children/:id/friends', (u, b, req, p) => {
  role(u, 'parent');
  const ch = childFor(u, p.id);
  const keys = ['friend-user:' + u.id, 'friend-ip:' + limits.clientIp(req)];
  if (keys.some(key => limits.blocked(key, 10))) fail(429, 'Too many wrong codes. Try again in an hour.');
  const inv = q.get('SELECT * FROM invites WHERE code = ? AND expires > ?', need(b.code, "Enter a code").toUpperCase().replace(/\s+/g, '').slice(0, 20), now());
  if (!inv) { keys.forEach(key => { try { limits.hit(key, 10, 3600e3); } catch {} }); fail(404, "The code is wrong or has expired"); }
  if (inv.child_id === ch.id) fail(400, "This is your own child's code");
  const [a, bb] = [Math.min(inv.child_id, ch.id), Math.max(inv.child_id, ch.id)];
  q.run('INSERT OR IGNORE INTO friends(a, b, created) VALUES (?,?,?)', a, bb, now());
  q.run('DELETE FROM invites WHERE code = ?', inv.code);
  const other = q.get('SELECT * FROM children WHERE id = ?', inv.child_id);
  if (other.parent_id) hub.toUser(other.parent_id, { t: 'refresh', what: 'friends' });
  return { ok: true, friend: { id: other.id, name: other.name } };
});
route('GET', '/api/children/:id/friends', (u, b, req, p) => {
  if (!u) fail(401, "Sign in first");
  const ch = childFor(u, p.id);
  return q.all('SELECT * FROM friends WHERE a = ? OR b = ?', ch.id, ch.id).map(f => {
    const o = q.get('SELECT * FROM children WHERE id = ?', f.a === ch.id ? f.b : f.a);
    return { id: f.id, child_id: o.id, name: o.name, color: o.color, online: hub.isOnline(o.id), allow_audio: !!(o.allow_audio && ch.allow_audio), allow_video: !!(o.allow_video && ch.allow_video) };
  });
});
route('DELETE', '/api/friends/:id', (u, b, req, p) => {
  role(u, 'parent');
  const f = q.get('SELECT * FROM friends WHERE id = ?', +p.id); if (!f) fail(404, 'Not found.');
  const mine = q.get('SELECT id FROM children WHERE id IN (?, ?) AND parent_id = ?', f.a, f.b, u.id);
  if (!mine) fail(403, 'You do not have permission for this.');
  q.run('DELETE FROM friends WHERE id = ?', f.id);
  hub.closeChild(f.a);
  hub.closeChild(f.b);
  return { ok: true };
});
route('GET', '/api/children/:id/calls', (u, b, req, p) => {
  role(u, 'parent');
  const ch = childFor(u, p.id);
  return q.all('SELECT * FROM calls WHERE a = ? OR b = ? ORDER BY started DESC LIMIT 50', ch.id, ch.id).map(c => {
    const o = q.get('SELECT name FROM children WHERE id = ?', c.a === ch.id ? c.b : c.a);
    return { with: o ? o.name : '?', media: c.media, started: c.started, ended: c.ended };
  });
});

