// Makes copies of the web app's JavaScript and CSS that older browsers (smart TVs, old phones) can run,
// into server/legacy/. The server sends these copies only to old browsers, and only while each copy
// still matches its source file (checked with the hashes in server/legacy/manifest.json).
// Run before each release:  node scripts/build-legacy.cjs   (needs esbuild)
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
let esbuild;
try { esbuild = require('esbuild'); } catch { esbuild = require('/opt/npm-tools/node_modules/esbuild'); }

const WEB = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');
const OUT = path.join(__dirname, '..', 'server', 'legacy');
const TARGET = ['chrome56', 'firefox60', 'edge79'];
const sha = buf => createHash('sha256').update(buf).digest('hex');

/* Splits "a, b(c, d), e" on top-level commas or spaces. */
function split(value, sep) {
  const out = []; let depth = 0, cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth === 0 && (sep === ',' ? ch === ',' : /\s/.test(ch))) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
/* Old browsers drop a whole declaration they do not understand, so give them a plain value first. */
function oldCss(css) {
  css = css.replace(/(^|[{;\s])inset\s*:\s*([^;{}!]+?)(\s*!important)?\s*(;|(?=}))/g, (m, pre, value, imp = '') => {
    const v = split(value, ' ');
    const [t, r = t, b = t, l = r] = v;
    if (v.length > 4) return m;
    return `${pre}top:${t}${imp};right:${r}${imp};bottom:${b}${imp};left:${l}${imp};`;
  });
  css = css.replace(/(^|[{;\s])([a-z-]+)\s*:\s*((?:clamp|min|max)\((.*?)\))(\s*!important)?\s*(;|(?=}))/g, (m, pre, prop, whole, inner, imp = '', end) => {
    if (prop.startsWith('--')) return m;
    let open = 0;
    for (const ch of whole) { if (ch === '(') open++; if (ch === ')') open--; }
    if (open !== 0) return m;
    const fn = whole.slice(0, whole.indexOf('('));
    const args = split(whole.slice(fn.length + 1, -1), ',');
    const plain = fn === 'clamp' ? args[2] : args[0];
    if (!plain || /\b(clamp|min|max)\(/.test(plain)) return m;
    return `${pre}${prop}:${plain}${imp};${prop}:${whole}${imp}${end}`;
  });
  return css;
}

fs.rmSync(OUT, { recursive: true, force: true });
const manifest = {};
for (const dir of ['js', 'css']) {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  for (const name of fs.readdirSync(path.join(WEB, dir)).sort()) {
    const ext = path.extname(name);
    if (ext !== '.js' && ext !== '.css') continue;
    const rel = dir + '/' + name;
    const src = fs.readFileSync(path.join(WEB, rel));
    const { code, warnings } = esbuild.transformSync(src.toString('utf8'), {
      loader: ext.slice(1), target: TARGET, charset: 'utf8', legalComments: 'none', minifyWhitespace: false,
    });
    for (const w of warnings) if (!/Duplicate key/.test(w.text)) console.warn(rel + ': ' + w.text);
    fs.writeFileSync(path.join(OUT, rel), ext === '.css' ? oldCss(code) : code);
    manifest[rel] = sha(src);
  }
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log('Legacy copies written:', Object.keys(manifest).length);
