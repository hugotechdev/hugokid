// Majaribio ya ukaguzi wa 2.9.5: MFA ya kujiwekea, server bila ClamAV, sauti kwa kila lugha.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

function run(t, code, env = {}) {
  return fs.mkdtemp(join(tmpdir(), 'hk-audit-')).then(dir => {
    t.after(() => fs.rm(dir, { recursive: true, force: true }));
    const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
      cwd: join(__dirname, '..'), encoding: 'utf8',
      env: { ...process.env, DATA_DIR: dir, SECURITY_ALERT_URL: '', CLAMDSCAN_PATH: '', UPLOAD_SCAN: '', ...env },
    });
    assert.equal(r.status, 0, r.stderr || r.stdout);
    return r;
  });
}

test('admins with MFA on get a setup key instead of a lockout', t => run(t, `
  const assert=require('node:assert/strict');
  const {q}=require('./server/db');
  const mfa=require('./server/mfa');
  const id=Number(q.run("INSERT INTO users(role,name,email,pass,created) VALUES('superadmin','Admin','a@example.test','x',1)").lastInsertRowid);
  assert.equal(mfa.required({role:'superadmin'}),true);
  assert.equal(mfa.required({role:'parent'}),false);
  assert.equal(mfa.enrolled(id),false);
  const s=mfa.beginSetup(id);
  assert.match(s.key,/^[A-Z2-7]{32}$/);
  assert.equal(mfa.finishSetup(s.setup,'000000'),null);
  assert.equal(mfa.finishSetup('not-a-setup','123456'),null);
`, { ADMIN_MFA_SECRET: '4c'.repeat(32) }));

test('self enrolment stores the authenticator and the code cannot be reused', t => run(t, `
  const assert=require('node:assert/strict');
  const {q}=require('./server/db');
  const mfa=require('./server/mfa');
  const id=Number(q.run("INSERT INTO users(role,name,email,pass,created) VALUES('school_admin','Head','h@example.test','x',1)").lastInsertRowid);
  const s=mfa.beginSetup(id);
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits='';for(const ch of s.key) bits+=alphabet.indexOf(ch).toString(2).padStart(5,'0');
  const hex=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2))).toString('hex');
  const now=Date.now(), code=mfa.otp(hex,Math.floor(now/30000));
  assert.equal(mfa.finishSetup(s.setup,code,now),id);
  assert.equal(mfa.enrolled(id),true);
  assert.equal(mfa.finishSetup(s.setup,code,now),null);
  assert.equal(mfa.verify(id,code,now),'reused');
`, { ADMIN_MFA_SECRET: '4c'.repeat(32) }));

test('without ADMIN_MFA_SECRET administrators are not locked out', t => run(t, `
  const assert=require('node:assert/strict');
  const mfa=require('./server/mfa');
  assert.equal(mfa.enabled(),false);
  assert.equal(mfa.required({role:'superadmin'}),false);
`, { ADMIN_MFA_SECRET: '' }));

test('a server without ClamAV accepts validated uploads unless scanning is required', t => run(t, `
  const assert=require('node:assert/strict');
  const fs=require('node:fs');
  if (fs.existsSync('/usr/bin/clamdscan')) process.exit(0);
  const {scanUploads}=require('./server/upload-security');
  (async()=>{
    await scanUploads(1,[Buffer.from('validated image bytes')]);
    process.env.UPLOAD_SCAN='required';
    await assert.rejects(scanUploads(1,[Buffer.from('validated image bytes')]),{code:503});
  })().catch(e=>{console.error(e);process.exit(1);});
`));

test('Nuru speaks each language with its own voice', t => run(t, `
  const assert=require('node:assert/strict');
  const tts=require('./server/tts');
  assert.equal(tts.voiceFor('sw').name,'sw-TZ-RehemaNeural');
  assert.equal(tts.voiceFor('en').name,'en-TZ-ImaniNeural');
  assert.equal(tts.voiceFor('fr').name,'fr-FR-DeniseNeural');
  assert.equal(tts.voiceFor('unknown').name,'en-TZ-ImaniNeural');
`));
