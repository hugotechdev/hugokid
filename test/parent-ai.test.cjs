// A parent's own AI key is used for that family only, is stored encrypted, and other requests keep the HUGO KID key.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

test('parent AI keys apply only inside that family', async t => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'hk-pai-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const code = `
  const assert=require('node:assert/strict');
  const ai=require('./server/ai');
  const secrets=require('./server/ai-secrets');
  const { q }=require('./server/db');
  const parentKey='AIzaParentFixtureKey-0123456789abcdef';
  q.run('INSERT INTO settings(key,value) VALUES (?,?)', ai.parentKeyName(7), JSON.stringify({ provider:'openai', model:'', sealedKey:secrets.seal(parentKey,undefined,'parent-ai'), hint:'cdef' }));
  const stored=q.get('SELECT value FROM settings WHERE key=?', ai.parentKeyName(7)).value;
  assert.ok(!stored.includes(parentKey), 'key is encrypted at rest');
  assert.equal(ai.cfg().key, 'admin-fixture-key-000000000000', 'outside a family the HUGO KID key is used');
  ai.withOwner(7, () => { const c=ai.cfg(); assert.equal(c.key, parentKey); assert.equal(c.provider,'openai'); assert.equal(c.own,true); });
  ai.withOwner(8, () => assert.equal(ai.cfg().key, 'admin-fixture-key-000000000000', 'another parent does not get this key'));
  assert.equal(ai.parentSettings(7).hint,'cdef');
  `;
  const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
    cwd: join(__dirname, '..'), encoding: 'utf8',
    env: { ...process.env, DATA_DIR: dir, AI_SETTINGS_SECRET: 'ab'.repeat(32), AI_KEY: 'admin-fixture-key-000000000000', AI_PROVIDER: 'gemini' },
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
