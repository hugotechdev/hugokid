// Older browsers (smart TVs) get the copies in server/legacy. This fails when a JavaScript or CSS file
// changed without running `node scripts/build-legacy.cjs`, so a TV never falls back to code it cannot run.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

test('legacy copies match every web script and stylesheet', () => {
  const web = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');
  const legacy = path.join(__dirname, '..', 'server', 'legacy');
  const manifest = JSON.parse(fs.readFileSync(path.join(legacy, 'manifest.json'), 'utf8'));
  for (const dir of ['js', 'css']) {
    for (const name of fs.readdirSync(path.join(web, dir)).filter(n => /\.(js|css)$/.test(n))) {
      const rel = dir + '/' + name;
      const hash = createHash('sha256').update(fs.readFileSync(path.join(web, rel))).digest('hex');
      assert.equal(manifest[rel], hash, rel + ' changed: run node scripts/build-legacy.cjs');
      assert.ok(fs.existsSync(path.join(legacy, rel)), rel + ' has no legacy copy');
    }
  }
  const sample = fs.readFileSync(path.join(legacy, 'js', 'net.js'), 'utf8');
  assert.ok(!/\?\.[a-zA-Z_$(\[]/.test(sample), 'optional chaining must be rewritten for old browsers');
});
