
const { q } = require('./db');
const A = require('./auth');
const {schemas,validBody}=require('./write-fields');
const userFromReq = req => A.userFromToken(A.tokenOf(req) || queryToken(req));

function queryToken(req) {
  const url = new URL(req.url, 'http://x');
  return url.pathname.startsWith('/api/files/') ? url.searchParams.get('token') : null;
}

const LEVELS = [
  'Awali - Baby Class', 'Awali - Middle Class', 'Awali - Pre-Unit',
  'Darasa la 1', 'Darasa la 2', 'Darasa la 3', 'Darasa la 4', 'Darasa la 5', 'Darasa la 6', 'Darasa la 7',
];
const TERMS_VERSION = '1.0';

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (code, msg) => { throw new HttpError(code, msg); };
const need = (v, msg) => { if (!['string', 'number'].includes(typeof v) || String(v).trim() === '') fail(400, msg); return typeof v === 'string' ? v.trim() : v; };
const J = s => { try { return JSON.parse(s || 'null'); } catch (e) { return null; } };
const now = () => Date.now();

function role(u, ...roles) { if (!u) fail(401, "Sign in first"); if (!roles.includes(u.role)) fail(403, 'You do not have permission for this.'); }
function classFor(u, classId) {
  role(u, 'superadmin', 'school_admin', 'teacher');
  const c = q.get('SELECT * FROM classes WHERE id = ?', +classId);
  if (!c) fail(404, 'Class not found.');
  if (u.role === 'superadmin') return c;
  if (c.school_id !== u.school_id) fail(403, "You don't have access to this class");
  if (u.role === 'teacher' && c.teacher_id !== u.id) fail(403, "Not your class");
  return c;
}
function childFor(u, childId) {
  role(u,'parent','school_admin','teacher','superadmin');
  const ch = q.get('SELECT * FROM children WHERE id = ?', +childId);
  if (!ch) fail(404, "Child not found");
  if (u.role === 'parent' && ch.parent_id === u.id) return ch;
  if (u.role === 'school_admin' && ch.school_id === u.school_id) return ch;
  if (u.role === 'teacher' && ch.school_id === u.school_id && ch.class_id && q.get('SELECT id FROM classes WHERE id = ? AND teacher_id = ?', ch.class_id, u.id)) return ch;
  if (u.role === 'superadmin') return ch;
  fail(403, "You don't have access to this child");
}
const className = c => c ? (c.level + (c.stream ? ' ' + c.stream : '')) : '';
const childOut = ch => {
  const cls = ch.class_id ? q.get('SELECT * FROM classes WHERE id = ?', ch.class_id) : null;
  const sch = ch.school_id ? q.get('SELECT name FROM schools WHERE id = ?', ch.school_id) : null;
  return { id: ch.id, name: ch.name, birth: ch.birth, color: /^#[a-f0-9]{6}$/i.test(ch.color || '') ? ch.color : null, local_id: ch.local_id, progress: require('./progress-backup').backup(J(ch.progress)), class_id: ch.class_id, class_name: className(cls), school: sch ? sch.name : null, link_code: ch.link_code, linked: !!ch.parent_id, allow_audio: !!ch.allow_audio, allow_video: !!ch.allow_video };
};
const hwOut = (h, full) => ({
  id: h.id, class_id: h.class_id, title: h.title, subject: h.subject, kind: h.kind, due: h.due, max_score: h.max_score, created: h.created,
  ...(full ? { instructions: h.instructions || '', pages: J(h.pages) || [], questions: J(h.questions) || [], attachments: J(h.attachments) || [] } : {}),
});
function uniqueLinkCode() { let c; do { c = A.code(6); } while (q.get('SELECT id FROM children WHERE link_code = ?', c)); return c; }

const R = [];
const route = (method, pattern, fn) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  const write=['POST','PUT','PATCH'].includes(method);
  if (write && !schemas.has(method+' '+pattern)) throw new Error('Missing write schema: '+method+' '+pattern);
  R.push({ method, re, keys, fn, pattern, write });
};

async function handle(req, res, body, method) {
  const url = new URL(req.url, 'http://x');
  const M = method || req.method;
  const device = require('./child-devices').authorize(req,url.pathname,M,body || {});
  if (device?.result) return device.result;
  const r = R.find(x => x.method === M && x.re.test(url.pathname));
  if (!r) throw new HttpError(404, "Route not found");
  const m = url.pathname.match(r.re);
  const params = {}; r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
  const u = device?.parent || userFromReq(req);
  const recoveryRoute = ['/api/me', '/api/password', '/api/logout', '/api/billing', '/api/registration', '/api/customer/notices', '/api/customer/notices/read'].includes(url.pathname) ||
    /^\/api\/billing\/\d+\/(?:pay|receipt)$/.test(url.pathname);
  if (u?.must_change && !['/api/me', '/api/password', '/api/logout'].includes(url.pathname)) {
    fail(403, 'Change your temporary password before continuing.');
  }
  const status = A.accessStatus(u);
  if (u && status !== 'active' && !recoveryRoute) {
    const error = new HttpError(403, status === 'pending' ? 'Your account is awaiting approval.' : 'Your account is suspended.');
    error.accessStatus = status;
    throw error;
  }
  if (r.write) requireFields(M,r.pattern,body || {});
  const result=await r.fn(u, body === undefined ? {} : body, req, params);
  if(u && ['school_admin','superadmin'].includes(u.role) && (r.write || ['DELETE','APK_UPLOAD','UPLOAD'].includes(M))) {
    const privileged=M==='APK_UPLOAD' || r.pattern.includes('/reset') || r.pattern.includes('/status') || r.pattern.endsWith('/customers/action');
    require('./security-events').securityEvent('admin_write_completed',{actor:u.id,reason:M+' '+r.pattern,severity:privileged?'alert':'notice'});
  }
  return result;
}

function requireFields(method,pattern,body) {
  if (!validBody(method,pattern,body)) fail(400,'Request contains unsupported fields.');
  if (body.color!=null && body.color!=='' && (typeof body.color!=='string' || !/^#[a-f0-9]{6}$/i.test(body.color))) fail(400,'Choose a valid profile colour.');
}

module.exports = { requireFields, route, handle, userFromReq, HttpError, fail, need, J, now, role, classFor, childFor, className, childOut, hwOut, uniqueLinkCode, LEVELS, TERMS_VERSION };
