const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID, createHash, timingSafeEqual } = require('node:crypto');
const { pipeline } = require('node:stream/promises');
const { DATA_DIR } = require('./db');
const { route, role, fail } = require('./router');

const APK = path.join(DATA_DIR, 'HUGO-KID.apk');
const META = path.join(DATA_DIR, 'HUGO-KID.json');
const MAX_APK = 40 * 1024 * 1024;

/* What the apps compare against to offer an update: version number, checksum and when it was published. */
async function androidDownloadInfo() {
  const info = await fs.stat(APK).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  let meta = {};
  if (info) { try { meta = JSON.parse(await fs.readFile(META, 'utf8')); } catch {} }
  return { available: !!info, size: info?.size || 0, versionCode: +meta.versionCode || 0, versionName: meta.versionName || '', sha256: meta.sha256 || '', published: meta.published || 0 };
}

async function store(bytes, meta) {
  const temporary = APK + '.' + randomUUID() + '.tmp';
  try {
    await fs.writeFile(temporary, bytes, { flag: 'wx' });
    await fs.rename(temporary, APK);
  } finally {
    await fs.rm(temporary, { force: true });
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  await fs.writeFile(META + '.tmp', JSON.stringify({ ...meta, sha256, size: bytes.length, published: Date.now() }));
  await fs.rename(META + '.tmp', META);
  return { available: true, size: bytes.length, sha256, ...meta };
}

/* GitHub Actions publishes each signed build here by itself, with the deploy token that only GitHub and Railway hold. */
async function publishFromBuild(req, bytes) {
  const token = String(process.env.HK_DEPLOY_TOKEN || '');
  const given = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (token.length < 32) fail(503, 'Automatic publishing is not set up (HK_DEPLOY_TOKEN).');
  if (given.length !== token.length || !timingSafeEqual(Buffer.from(given), Buffer.from(token))) fail(401, 'Wrong deploy token.');
  const versionCode = Number(req.headers['x-version-code']);
  const versionName = String(req.headers['x-version-name'] || '').replace(/[^0-9A-Za-z.\-+ ]/g, '').slice(0, 32);
  if (!Number.isSafeInteger(versionCode) || versionCode < 1) fail(400, 'Missing X-Version-Code.');
  if (!Buffer.isBuffer(bytes) || bytes.length > MAX_APK || !hasAndroidManifest(bytes)) fail(400, 'Not a valid Android APK of up to 40 MB.');
  const current = await androidDownloadInfo();
  if (current.versionCode && versionCode < current.versionCode) fail(409, `Version ${versionCode} is older than the published ${current.versionCode}.`);
  const result = await store(bytes, { versionCode, versionName, source: 'build' });
  require('./security-events').securityEvent('android_release_published', { versionCode, severity: 'alert' });
  if (current.versionCode && versionCode > current.versionCode) announceRelease(versionName);
  return result;
}

/* Parents who keep update emails switched on hear about each new version once. */
function announceRelease(versionName) {
  try {
    const { q } = require('./db');
    const mailer = require('./mailer');
    const text = `A new version of HUGO KID${versionName ? ' (' + versionName + ')' : ''} is ready, with new lessons and fixes.\n\nOpen HUGO KID on your Android phone and tap Update now. Your children's progress is kept.`;
    for (const user of q.all("SELECT * FROM users WHERE role='parent' AND email IS NOT NULL AND email<>''")) mailer.announcement(user, 'A new version of HUGO KID is ready', text);
  } catch (error) { console.error('release email', error.message); }
}

function hasAndroidManifest(bytes) {
  if (bytes.length < 22 || bytes.readUInt32LE(0) !== 0x04034b50) return false;
  const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0 || end + 22 > bytes.length) return false;
  const start = bytes.readUInt32LE(end + 16);
  const size = bytes.readUInt32LE(end + 12);
  const last = start + size;
  if (last > end) return false;
  for (let offset = start; offset + 46 <= last;) {
    if (bytes.readUInt32LE(offset) !== 0x02014b50) return false;
    const nameLength = bytes.readUInt16LE(offset + 28);
    const nameEnd = offset + 46 + nameLength;
    if (nameEnd > last) return false;
    if (bytes.toString('utf8', offset + 46, nameEnd) === 'AndroidManifest.xml') return true;
    offset = nameEnd + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
  }
  return false;
}

route('GET', '/api/android-download', () => androidDownloadInfo());
route('APK_UPLOAD', '/api/admin/android-download', async (user, bytes) => {
  role(user, 'superadmin');
  if (user.must_change) fail(403, 'Change your temporary password before publishing.');
  if (!Buffer.isBuffer(bytes) || bytes.length > MAX_APK || !hasAndroidManifest(bytes)) {
    fail(400, 'Select a valid Android APK of up to 40 MB.');
  }
  /* Accept the value however it was copied: with spaces or colons between pairs (older Windows certutil) or with the file name after it. */
  const approved=(/[a-f0-9]{64}/i.exec(String(process.env.HUGO_APK_SHA256 || '').replace(/[\s:]/g,'')) || [''])[0].toLowerCase();
  const actual=createHash('sha256').update(bytes).digest('hex');
  if (!approved) fail(409,'HUGO_APK_SHA256 is not set on the server. Add it in Railway (service hugokid) with this value, wait for the redeploy, then publish again: '+actual);
  if (actual!==approved) fail(400,'This APK does not match HUGO_APK_SHA256 on the server (the server expects '+approved.slice(0,8)+'…, this file is '+actual.slice(0,8)+'…). Set HUGO_APK_SHA256 to '+actual+' if this is the release you want, wait for the redeploy, then publish again.');
  await require('./upload-security').scanUploads(user.id,[bytes]);
  /* A manual upload has no version number, so apps are not prompted to update to it. */
  return store(bytes, { versionCode: 0, versionName: '', source: 'admin' });
});

async function sendAndroidApk(req, res) {
  const handle = await fs.open(APK, 'r').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (!handle) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
    return res.end('The Android download is not available yet.');
  }
  try {
    const { size } = await handle.stat();
    res.writeHead(200, {
      'content-type': 'application/vnd.android.package-archive',
      'content-disposition': 'attachment; filename="HUGO-KID.apk"',
      'content-length': size,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    await pipeline(handle.createReadStream({ autoClose: false }), res);
  } finally {
    await handle.close();
  }
}

module.exports = { MAX_APK, sendAndroidApk, publishFromBuild, androidDownloadInfo };
