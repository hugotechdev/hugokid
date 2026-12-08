// Ukaguzi wa usalama 2.9.8: nenosiri, vikomo vya maombi, anwani ya mteja na muda wa sessions.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

function run(t, code, env = {}) {
  return fs.mkdtemp(join(tmpdir(), 'hk-sec-')).then(dir => {
    t.after(() => fs.rm(dir, { recursive: true, force: true }));
    const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
      cwd: join(__dirname, '..'), encoding: 'utf8',
      env: { ...process.env, DATA_DIR: dir, SECURITY_ALERT_URL: '', ...env },
    });
    assert.equal(r.status, 0, r.stderr || r.stdout);
  });
}

test('weak and common passwords are refused', t => run(t, `
  const assert=require('node:assert/strict');
  const A=require('./server/auth');
  for (const bad of ['123456','12345678','password','aaaaaaaaaa','Tanzania']) assert.ok(A.passwordProblem(bad), bad);
  for (const good of ['Mango-tree-42','kilimanjaro 2026']) assert.equal(A.passwordProblem(good), '', good);
  process.exit(0);
`));

test('rate limits block after the allowed number and use the proxy-added client address', t => run(t, `
  const assert=require('node:assert/strict');
  const L=require('./server/rate-limit');
  for (let i=0;i<3;i++) L.hit('t:x',3,60000);
  assert.throws(()=>L.hit('t:x',3,60000), e=>e.code===429 && e.retryAfter>0);
  assert.equal(L.blocked('t:x',3), true);
  assert.equal(L.clientIp({headers:{'x-forwarded-for':'6.6.6.6, 41.59.1.2'},socket:{}}), '41.59.1.2');
  assert.equal(L.clientIp({headers:{},socket:{remoteAddress:'::ffff:10.0.0.7'}}), '10.0.0.7');
  process.exit(0);
`));

test('idle sessions expire', t => run(t, `
  const assert=require('node:assert/strict');
  const {q}=require('./server/db');
  require('./server/mfa');
  const A=require('./server/auth');
  const id=Number(q.run("INSERT INTO users(role,name,phone,pass,created,access_status) VALUES('parent','P','0711000000',?,1,'active')",A.hashPass('Mango-tree-42')).lastInsertRowid);
  const token=A.newToken(id);
  assert.equal(A.userFromToken(token).id,id);
  q.run('UPDATE sessions SET last_used=? WHERE token=?',Date.now()-31*86400e3,token);
  assert.equal(A.userFromToken(token),null);
  assert.equal(q.get('SELECT count(*) n FROM sessions WHERE token=?',token).n,0);
  process.exit(0);
`));
