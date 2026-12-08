/* HTTP server, static assets, API and WebSocket entry point. */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('node:stream/promises');
const zlib = require('zlib');
const { q } = require('./db');
const A = require('./auth');
const hub = require('./hub');
const router = require('./router');
const tts = require('./tts');
const wsTickets=require('./ws-tickets');
const {securityEvent,requestId}=require('./security-events');
const devices = require('./child-devices');
const { MAX_APK, sendAndroidApk } = require('./android-download');
require('./routes-core');
require('./routes-registration');
require('./password-reset');
require('./routes-homework');
require('./routes-family');
require('./routes-school');
require('./routes-admin');
require('./passkey');
const mailer = require('./mailer');

const PORT = Number(process.env.PORT ?? 8800);
const WEB = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');
const APP_VERSION = (() => { try { return require('../package.json').version || ''; } catch { return ''; } })();
/* Older browsers (smart TVs, old phones) get copies of the JavaScript and CSS made by scripts/build-legacy.cjs.
   A copy is only used while it still matches its source file, so a forgotten rebuild never serves stale code. */
const LEGACY = path.join(__dirname, 'legacy');
const LEGACY_OK = (() => {
  const ok = new Set();
  try {
    const list = JSON.parse(fs.readFileSync(path.join(LEGACY, 'manifest.json'), 'utf8'));
    for (const [rel, hash] of Object.entries(list)) {
      try {
        const now = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(WEB, rel))).digest('hex');
        if (now === hash && fs.existsSync(path.join(LEGACY, rel))) ok.add('/' + rel);
      } catch {}
    }
  } catch {}
  return ok;
})();
function oldBrowser(ua = '') {
  if (/Tizen|Web0S|webOS|SMART-TV|SmartTV|NetCast|HbbTV|BRAVIA|VIDAA|Roku|AFT[A-Z]/i.test(ua)) return true;
  let m = ua.match(/(?:Chrome|Chromium|CriOS)\/(\d+)/);
  if (m) return +m[1] < 90;
  m = ua.match(/Firefox\/(\d+)/);
  if (m) return +m[1] < 90;
  m = ua.match(/Version\/(\d+)[\d.]* (?:Mobile\/\S+ )?Safari/);
  if (m) return +m[1] < 15;
  return false;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };

A.bootstrap();
router.route('POST','/api/ws/ticket',(u,b,req)=>wsTickets.issue(A.tokenOf(req),b.child_id));

const limits = require('./rate-limit');
/* Only the Android app and this site's own address may call the API from a browser. Extra origins: CORS_ORIGINS="https://a.example,https://b.example". */
function allowedOrigins(req) {
  const set = new Set(['https://appassets.androidplatform.net']);
  for (const value of [process.env.PUBLIC_APP_URL, ...(process.env.CORS_ORIGINS || '').split(',')]) {
    try { if (value && value.trim()) set.add(new URL(value.trim()).origin); } catch {}
  }
  const host = req.headers.host;
  if (host) {
    set.add('https://' + host);
    if (/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host)) set.add('http://' + host);
  }
  return set;
}
function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && allowedOrigins(req).has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  res.setHeader('Vary', 'Origin');
}
/* Browser protections for every response. */
const PAGE_POLICY = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:",
  "font-src 'self'", "connect-src 'self' wss: ws:", "frame-src 'none'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "worker-src 'self' blob:"].join('; ');
function securityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}
function json(res, code, obj, extra = {}) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra });
  res.end(JSON.stringify(obj));
}
/* Request bodies: 64 KB before sign-in, 1 MB normally, 30 MB only where worksheets, photos or receipts are sent. */
const LARGE_BODY = [/^\/api\/homework$/, /^\/api\/children\/\d+\/submit$/, /^\/api\/submissions\/\d+\/review$/, /^\/api\/ai\/assist$/, /^\/api\/billing\/\d+\/pay$/, /^\/api\/children\/\d+\/progress$/, /^\/api\/children\/\d+\/curriculum$/];
function bodyLimit(req, pathname) {
  if (!req.headers.authorization) return 64 * 1024;
  return LARGE_BODY.some(pattern => pattern.test(pathname)) ? 30 * 1024 * 1024 : 1024 * 1024;
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let oversized = Number(req.headers['content-length']) > limit;
    const rejectSize = () => reject(new router.HttpError(413, 'The request is too large.'));
    if (oversized) rejectSize();
    req.on('data', chunk => {
      if (oversized) return;
      received += chunk.length;
      if (received > limit) {
        oversized = true;
        chunks.length = 0;
        rejectSize();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => { if (!oversized) resolve(Buffer.concat(chunks, received)); });
    req.on('aborted', () => reject(new router.HttpError(400, 'The request was interrupted.')));
    req.on('error', reject);
  });
}

/* Text assets are compressed once per file version and kept in memory (about 300 KB for the whole app). */
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.ttf', '.txt', '.xml']);
const packedCache = new Map();
async function compressed(file, st, ext, accept = '') {
  if (!COMPRESSIBLE.has(ext) || st.size < 1024) return null;
  const encoding = /\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : '';
  if (!encoding) return null;
  const key = file + '|' + encoding;
  const hit = packedCache.get(key);
  if (hit && hit.mtime === st.mtimeMs && hit.size === st.size) return hit;
  const raw = await fs.promises.readFile(file);
  const body = encoding === 'br'
    ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
    : zlib.gzipSync(raw, { level: 9 });
  const entry = { encoding, body, mtime: st.mtimeMs, size: st.size };
  packedCache.set(key, entry);
  return entry;
}

async function sendFile(req, res, file, mime) {
  const st = await fs.promises.stat(file).catch(error => {
    if (error.code === 'ENOENT') throw new router.HttpError(404, 'File not found.');
    throw error;
  });
  if (!st.isFile()) throw new router.HttpError(404, 'File not found.');
  const headers = { 'content-type': mime, 'accept-ranges': 'bytes', 'cache-control': 'private, no-store' };
  if (mime.startsWith('application/')) headers['content-disposition']='attachment';
  headers['content-security-policy']="default-src 'none'; sandbox";
  const range = req.headers.range;
  let start = 0, end = st.size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match?.[1]) {
      start = Number(match[1]);
      if (match[2]) end = Math.min(end, Number(match[2]));
    } else if (match?.[2]) start = Math.max(0, st.size - Number(match[2]));
    if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || start > end) {
      res.writeHead(416, { ...headers, 'content-range': 'bytes */' + st.size });
      return res.end();
    }
    headers['content-range'] = `bytes ${start}-${end}/${st.size}`;
  }
  res.writeHead(range ? 206 : 200, { ...headers, 'content-length': end - start + 1 });
  if (req.method === 'HEAD' || !st.size) return res.end();
  await pipeline(fs.createReadStream(file, { start, end }), res);
}

const server = http.createServer(async (req, res) => {
  const trace=requestId();
  res.setHeader('X-Request-Id',trace);
  cors(req, res);
  securityHeaders(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/download/HUGO-KID.apk' && ['GET', 'HEAD'].includes(req.method)) {
      return await sendAndroidApk(req, res);
    }
    /* "Stop update emails" link at the bottom of announcement emails. Billing and account emails still arrive. */
    if (url.pathname === '/email/unsubscribe' && req.method === 'GET') {
      const done = mailer.unsubscribe(url.searchParams.get('u'), url.searchParams.get('t'));
      res.writeHead(done ? 200 : 400, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>HUGO KID</title><body style="font-family:Arial,sans-serif;color:#0D2461;max-width:480px;margin:60px auto;padding:0 20px"><h2>HUGO KID</h2><p>${done ? 'You will no longer receive update emails. Emails about your invoices and account will still arrive.' : 'This link is not valid.'}</p></body>`);
    }
    /* Copy of all accounts, schools, children and homework records, for the administrator to keep safe. */
    if (url.pathname === '/api/admin/backup' && req.method === 'GET') {
      const admin = router.userFromReq(req);
      router.role(admin, 'superadmin');
      if (admin.must_change) throw new router.HttpError(403, 'Change your temporary password before continuing.');
      const { db } = require('./db');
      const file = require('node:path').join(require('node:os').tmpdir(), 'hk-backup-' + require('node:crypto').randomUUID() + '.db');
      try {
        db.prepare('VACUUM INTO ?').run(file);
        const data = await require('node:fs/promises').readFile(file);
        require('./security-events').securityEvent('admin_backup_downloaded', { actor: admin.id, severity: 'alert' });
        res.writeHead(200, { 'content-type': 'application/vnd.sqlite3', 'content-disposition': `attachment; filename="hugokid-backup-${new Date().toISOString().slice(0, 10)}.db"`, 'content-length': data.length, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        return res.end(data);
      } finally { await require('node:fs/promises').rm(file, { force: true }); }
    }
    if (url.pathname === '/api/ci/android-release' && req.method === 'POST') {
      limits.hit('ci-ip:' + limits.clientIp(req), 20, 60 * 60e3, 'Too many uploads. Try again later.');
      const bytes = await readBody(req, MAX_APK);
      return json(res, 200, await require('./android-download').publishFromBuild(req, bytes));
    }
    if (url.pathname === '/api/admin/android-download' && req.method === 'POST') {
      const admin = router.userFromReq(req);
      router.role(admin, 'superadmin');
      if (admin.must_change) throw new router.HttpError(403, 'Change your temporary password before continuing.');
      if ([...url.searchParams].length) throw new router.HttpError(400,'Unsupported upload parameter.');
      const bytes = await readBody(req, MAX_APK);
      return json(res, 200, await router.handle(req, res, bytes, 'APK_UPLOAD'));
    }
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/health' && req.method === 'GET') return json(res, 200, { ok: true });
      /* The web app compares this with its own version and offers a reload when a new release is live. */
      if (url.pathname === '/api/version' && req.method === 'GET') return json(res, 200, { version: APP_VERSION }, { 'cache-control': 'no-store' });
      /* Overall ceiling per network address: 600 API requests a minute. */
      limits.hit('api-ip:' + limits.clientIp(req), 600, 60e3, 'Too many requests. Slow down and try again.');

      if (url.pathname === '/api/tts/status' && req.method === 'GET') return json(res, 200, { enabled: tts.ready() });
      if (url.pathname === '/api/tts' && req.method === 'GET') {
        try {
          const ip = limits.clientIp(req);
          const f = await tts.file(url.searchParams.get('text') || '', ip, url.searchParams.get('lang') || 'en');
          const st = fs.statSync(f);
          res.writeHead(200, { 'content-type': 'audio/mpeg', 'content-length': st.size, 'cache-control': 'public, max-age=2592000, immutable' });
          return fs.createReadStream(f).pipe(res);
        } catch (e) { return json(res, e.code || 500, { error: e.message }); }
      }
      if (url.pathname === '/api/upload' && req.method === 'POST') {
        const child = devices.authorize(req, url.pathname, 'UPLOAD', {});
        if (!child?.parent && !router.userFromReq(req)) throw new router.HttpError(401, 'Sign in first.');
        const buf = await readBody(req, 60 * 1024 * 1024);
        return json(res, 200, await router.handle(req, res, buf, 'UPLOAD'));
      }
      if (url.pathname.startsWith('/api/files/') && ['GET', 'HEAD'].includes(req.method)) {
        const f = await router.handle(req, res, null, 'FILE');
        return await sendFile(req, res, f.path, f.mime);
      }
      const raw = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) ? await readBody(req, bodyLimit(req, url.pathname)) : null;
      let body = {};
      if (raw?.length) {
        try { body = JSON.parse(raw.toString()); } catch { throw new router.HttpError(400, 'Invalid JSON.'); }
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new router.HttpError(400, 'Expected a JSON object.');
      }
      return json(res, 200, await router.handle(req, res, body));
    }

    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { allow: 'GET, HEAD' }); return res.end(); }
    let p = decodeURIComponent(url.pathname);
    /* Short address that is easy to type with a TV remote in the Downloader app. */
    if (/^\/(tv|apk)\/?$/i.test(p)) { res.writeHead(302, { location: '/download/HUGO-KID.apk', 'cache-control': 'no-store' }); return res.end(); }
    /* Google Search Console: set GOOGLE_SITE_VERIFICATION in Railway to the file name Google gives (googleXXXX.html). */
    const gsv = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
    if (gsv && /^google[a-z0-9]+\.html$/i.test(gsv) && p === '/' + gsv) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end('google-site-verification: ' + gsv); }
    /* Public page for search engines, in English and Kiswahili addresses. */
    if (/^\/(kids-games|michezo-ya-watoto|about|kids-learning-app)\/?$/i.test(p)) {
      if (!/^\/kids-games$/.test(p)) { res.writeHead(301, { location: '/kids-games' }); return res.end(); }
      p = '/about.html';
    }
    else if (p === '/download' || p === '/download/') p = '/download.html';
    else if (p === '/' || !path.extname(p)) p = '/index.html';
    let file = path.normalize(path.join(WEB, p));
    if (p.includes('\0') || !file.startsWith(WEB + path.sep)) { res.writeHead(404); return res.end('Not found'); }
    const legacy = /\.(js|css)$/.test(p) && LEGACY_OK.has(p) && oldBrowser(req.headers['user-agent']);
    if (legacy) file = path.join(LEGACY, p);
    const st = await fs.promises.stat(file).catch(error => {
      if (['ENOENT', 'ENOTDIR'].includes(error.code)) return null;
      throw error;
    });
    if (!st?.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(file);
    const etag = '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '"';
    const code = ['.html', '.js', '.css', '.webmanifest', '.json'].includes(ext);
    /* Files requested with ?v= change name on every release, so the browser may keep them for a year. */
    const versioned = url.searchParams.has('v') && ext !== '.html';
    const cache = versioned ? 'public, max-age=31536000, immutable' : code ? 'no-cache' : 'public, max-age=604800';
    const head = { 'content-type': MIME[ext] || 'application/octet-stream', etag: legacy ? etag.replace('"', '"L') : etag, 'cache-control': cache, vary: /\.(js|css)$/.test(p) ? 'accept-encoding, user-agent' : 'accept-encoding' };
    if (ext === '.html') head['content-security-policy'] = PAGE_POLICY;
    /* Admin and account pages stay out of search results. */
    if (ext === '.html' && /^\/(admin|api)\b/.test(url.pathname)) head['x-robots-tag'] = 'noindex, nofollow';
    if (req.headers['if-none-match'] === head.etag) { res.writeHead(304, head); return res.end(); }
    const packed = await compressed(file, st, ext, req.headers['accept-encoding']);
    if (packed) {
      res.writeHead(200, { ...head, 'content-encoding': packed.encoding, 'content-length': packed.body.length });
      return res.end(req.method === 'HEAD' ? undefined : packed.body);
    }
    res.writeHead(200, { ...head, 'content-length': st.size });
    if (req.method === 'HEAD') return res.end();
    await pipeline(fs.createReadStream(file), res);
  } catch (e) {
    if (res.destroyed) return;
    if (res.headersSent) return res.destroy();
    if (e instanceof URIError || e.code === 'ERR_INVALID_URL') return json(res, 400, { error: 'Invalid URL.' });
    if (e instanceof router.HttpError) {
      if (e.code===403 || e.code===413 || e.code===429) securityEvent('request_denied',{requestId:trace,reason:String(e.code)});
      return json(res, e.code, { error: e.message, access_status: e.accessStatus }, e.retryAfter ? { 'retry-after': String(e.retryAfter) } : {});
    }
    console.error('[HUGO KID] Request failed:',e.name,typeof e.code==='number'?e.code:'');
    json(res, 500, { error: 'The server could not complete the request.' });
  }
});

/* ---------- WebSocket: /ws?token=...&child=... ---------- */
const friendsOf = id => q.all('SELECT a, b FROM friends WHERE a = ? OR b = ?', id, id).map(f => f.a === id ? f.b : f.a);
const pendingCalls = new Map();
const areFriends = (x, y) => !!q.get('SELECT 1 FROM friends WHERE a = ? AND b = ?', Math.min(x, y), Math.max(x, y));
function clearCall(id, other) {
  if (hub.calls.get(id) !== other || hub.calls.get(other) !== id) return false;
  hub.calls.delete(id);
  hub.calls.delete(other);
  q.run('UPDATE calls SET ended = ? WHERE ended IS NULL AND ((a = ? AND b = ?) OR (a = ? AND b = ?))',
    Date.now(), id, other, other, id);
  return true;
}

function disconnectChild(id) {
  const partner = hub.calls.get(id);
  if (partner && clearCall(id, partner)) hub.toChild(partner, { t: 'hangup', from: id });
  pendingCalls.delete(id);
  for (const [target, call] of pendingCalls) {
    if (call.from === id) {
      pendingCalls.delete(target);
      hub.toChild(target, { t: 'hangup', from: id });
    }
  }
}

server.on('upgrade', (req, sock, head) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/ws') return sock.destroy();
  const origin=req.headers.origin;
  const permitted=new Set(['https://appassets.androidplatform.net']);
  if (process.env.PUBLIC_APP_URL) {
    try { permitted.add(new URL(process.env.PUBLIC_APP_URL).origin); } catch {}
  }
  const host=req.headers.host;
  if (host) {
    permitted.add('https://'+host);
    if (/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host)) permitted.add('http://'+host);
  }
  if (origin && !permitted.has(origin)) { securityEvent('ws_origin_denied'); return sock.destroy(); }
  const record = wsTickets.consume(url.searchParams.get('ticket'));
  if (!record) {
    securityEvent('ws_ticket_denied');
    return sock.destroy();
  }
  const identity=()=>wsTickets.identity(record.token,record.childId);
  const connection=identity();
  if(!connection) {securityEvent('ws_identity_denied');return sock.destroy();}

  hub.attach(req, sock, {
    ...connection, friendsOf, onDisconnect: disconnectChild, authorized:()=>!!identity(),
    onMessage: (socket, message) => {
      const current = identity();
      if (!current) return socket.destroy();
      const id = current.child?.id;
      const to = Number(message?.to);
      if (!id || !Number.isSafeInteger(to) || to === id) return;
      const active = hub.calls.get(id) === to;
      if (message.t === 'hangup') {
        const outgoing = pendingCalls.get(to)?.from === id;
        const incoming = pendingCalls.get(id)?.from === to;
        if (outgoing) pendingCalls.delete(to);
        if (incoming) pendingCalls.delete(id);
        if (clearCall(id, to) || outgoing || incoming) hub.toChild(to, { t: 'hangup', from: id });
        return;
      }
      if (!areFriends(id, to)) return;
      const me = q.get('SELECT name, color, allow_audio, allow_video FROM children WHERE id = ?', id);
      const other = q.get('SELECT name, allow_audio, allow_video FROM children WHERE id = ?', to);
      const allows = media => media === 'video' ? me.allow_video && other.allow_video : me.allow_audio && other.allow_audio;

      if (message.t === 'call') {
        const media = message.media === 'video' ? 'video' : 'audio';
        if (!allows(media)) return hub.send(socket, { t: 'denied', reason: 'A parent has disabled these calls.' });
        if (!hub.isOnline(to)) return hub.send(socket, { t: 'denied', reason: other.name + ' is offline.' });
        const existing = pendingCalls.get(to);
        if (existing?.expires > Date.now() || hub.calls.has(id) || hub.calls.has(to)) {
          return hub.send(socket, { t: 'denied', reason: 'A call is already in progress.' });
        }
        pendingCalls.set(to, { from: id, media, expires: Date.now() + 45_000 });
        return hub.toChild(to, { t: 'ring', from: id, name: me.name, color: me.color, media });
      }
      if (message.t === 'accept' || message.t === 'decline') {
        const call = pendingCalls.get(id);
        if (!call || call.from !== to) return;
        pendingCalls.delete(id);
        if (call.expires <= Date.now() || !hub.isOnline(to) || !allows(call.media) || hub.calls.has(id) || hub.calls.has(to)) {
          return hub.send(socket, { t: 'denied', reason: 'This call is no longer available.' });
        }
        if (message.t === 'decline') return hub.toChild(to, { t: 'declined', from: id });
        q.run('INSERT INTO calls(a, b, media, started) VALUES (?,?,?,?)', to, id, call.media, Date.now());
        hub.calls.set(id, to);
        hub.calls.set(to, id);
        return hub.toChild(to, { t: 'accepted', from: id });
      }
      if (message.t === 'signal' && active) {
        const {sdp,ice}=message.data || {};
        const data=sdp && ['offer','answer'].includes(sdp.type) && typeof sdp.sdp==='string' && sdp.sdp.length<=48000
          ? {sdp:{type:sdp.type,sdp:sdp.sdp}}
          : ice && typeof ice.candidate==='string' && ice.candidate.length<=4096
            ? {ice:{candidate:ice.candidate,sdpMid:typeof ice.sdpMid==='string'?ice.sdpMid.slice(0,80):null,sdpMLineIndex:Number.isSafeInteger(ice.sdpMLineIndex)?ice.sdpMLineIndex:null,usernameFragment:typeof ice.usernameFragment==='string'?ice.usernameFragment.slice(0,256):null}} : null;
        if (!data) return;
        const call = q.get('SELECT media FROM calls WHERE ended IS NULL AND ((a = ? AND b = ?) OR (a = ? AND b = ?)) ORDER BY id DESC LIMIT 1', id, to, to, id);
        if (call && allows(call.media)) hub.toChild(to, { t: 'signal', from: id, data });
      }
      if (message.t === 'game') {
        const {type,seed,group,score,done}=message.data || {};
        const data=(type==='invite' && (Number.isSafeInteger(seed) || (typeof seed==='string' && seed.length<=30)) && Number.isInteger(group) && group>=0 && group<=2) ? {type,seed,group}
          : (type==='score' && Number.isInteger(score) && score>=0 && score<=100 && typeof done==='boolean') ? {type,score,done}
          : ['accept','decline'].includes(type) ? {type} : null;
        if (data) hub.toChild(to, {t:'game',from:id,name:me.name,data});
      }
    },
  }, head);
});

setInterval(() => {
  for (const [target, call] of pendingCalls) {
    if (call.expires > Date.now()) continue;
    pendingCalls.delete(target);
    hub.toChild(call.from, { t: 'denied', reason: 'No answer.' });
  }
}, 5000).unref();

server.listen(PORT, () => console.log(`[HUGO KID] Server listening at http://localhost:${server.address().port}`));
