const {createHmac,randomBytes,timingSafeEqual}=require('node:crypto');
const {db,q}=require('./db');
const {seal,open}=require('./ai-secrets');
const {securityEvent}=require('./security-events');
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const purpose='admin-mfa';
if (!q.all('PRAGMA table_info(sessions)').some(c=>c.name==='admin_mfa')) {
  db.exec('ALTER TABLE sessions ADD COLUMN admin_mfa INTEGER NOT NULL DEFAULT 0');
}
db.exec(`CREATE TABLE IF NOT EXISTS admin_mfa (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  seed TEXT NOT NULL, last_step INTEGER NOT NULL DEFAULT -1
)`);
/* MFA inatumika pale tu ADMIN_MFA_SECRET (hex 64) imewekwa kwenye server.
   Bila hiyo, admin wanaingia kwa nenosiri pekee, na tukio la onyo linaandikwa. */
const enabled=()=>/^[a-f0-9]{64}$/i.test(process.env.ADMIN_MFA_SECRET||'');
const role=user=>['superadmin','school_admin'].includes(user?.role);
const required=user=>enabled() && role(user);
const enrolled=userId=>!!q.get('SELECT 1 FROM admin_mfa WHERE user_id=?',userId);
/* Lost phone: set ADMIN_MFA_RESET to the administrator's email on Railway, restart once, set up the authenticator again,
   then delete ADMIN_MFA_RESET. Only someone with access to the server settings can do this. */
{
  /* Runs once per value: "hugo@example.tz", and later "hugo@example.tz 2" for another reset. */
  const request=String(process.env.ADMIN_MFA_RESET||'').trim().toLowerCase();
  const email=request.split(/\s+/)[0];
  const done=q.get("SELECT value FROM settings WHERE key='admin_mfa_reset'")?.value;
  const admin=email && done!==JSON.stringify(request) && q.get("SELECT id FROM users WHERE lower(email)=? AND role IN ('superadmin','school_admin')",email);
  if(admin) q.run("INSERT INTO settings(key,value) VALUES('admin_mfa_reset',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",JSON.stringify(request));
  if(admin && q.run('DELETE FROM admin_mfa WHERE user_id=?',admin.id).changes) {
    q.run('DELETE FROM sessions WHERE user_id=?',admin.id);
    securityEvent('admin_mfa_reset',{actor:admin.id,severity:'alert'});
    console.warn('[HUGO KID] Authenticator removed for '+email+'. Sign in to set it up again, then delete ADMIN_MFA_RESET.');
  }
}
function encode(bytes) {
  let value=0,bits=0,out='';
  for(const byte of bytes) {
    value=(value<<8)|byte; bits+=8;
    while(bits>=5){bits-=5;out+=alphabet[(value>>>bits)&31];}
  }
  return bits ? out+alphabet[(value<<(5-bits))&31] : out;
}
function otp(seed,step) {
  const counter=Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(step));
  const hash=createHmac('sha1',Buffer.from(seed,'hex')).update(counter).digest();
  return String((hash.readUInt32BE(hash[19]&15)&0x7fffffff)%1000000).padStart(6,'0');
}
function verify(userId,code,now=Date.now()) {
  const row=q.get('SELECT seed,last_step FROM admin_mfa WHERE user_id=?',userId);
  if(!row) return 'unenrolled';
  const seed=open(row.seed,process.env.ADMIN_MFA_SECRET||'',purpose);
  if(!seed) return 'unavailable';
  if(typeof code!=='string' || !/^\d{6}$/.test(code)) return 'invalid';
  const step=Math.floor(now/30000);
  for(const candidate of [step,step-1,step+1]) {
    if(candidate<0 || !timingSafeEqual(Buffer.from(otp(seed,candidate)),Buffer.from(code))) continue;
    if(candidate<=row.last_step) return 'reused';
    return q.run('UPDATE admin_mfa SET last_step=? WHERE user_id=? AND last_step<?',candidate,userId,candidate).changes?'ok':'reused';
  }
  return 'invalid';
}
function enroll(userId) {
  const user=q.get('SELECT id,role FROM users WHERE id=?',userId);
  if(!required(user)) throw Error('Select a school administrator or superadmin.');
  const seed=randomBytes(20);
  const encrypted=seal(seed.toString('hex'),process.env.ADMIN_MFA_SECRET||'',purpose);
  db.exec('BEGIN IMMEDIATE');
  try {
    q.run('INSERT INTO admin_mfa(user_id,seed,last_step) VALUES(?,?,-1) ON CONFLICT(user_id) DO UPDATE SET seed=excluded.seed,last_step=-1',userId,encrypted);
    q.run('DELETE FROM sessions WHERE user_id=?',userId);
    db.exec('COMMIT');
  } catch(error){db.exec('ROLLBACK');throw error;}
  securityEvent('admin_mfa_enrolled',{actor:userId});
  return encode(seed);
}
/* Kuwasha MFA mwenyewe mara ya kwanza (baada ya nenosiri sahihi):
   server inatoa ufunguo, admin anauweka kwenye Google Authenticator, kisha anathibitisha kwa namba 6. */
const setups=new Map();
function beginSetup(userId) {
  const now=Date.now();
  for(const [k,v] of setups) if(v.exp<now) setups.delete(k);
  if(setups.size>500) setups.delete(setups.keys().next().value);
  const seed=randomBytes(20);
  const token=randomBytes(24).toString('hex');
  setups.set(token,{userId,seed:seed.toString('hex'),exp:now+600000,tries:0});
  return {setup:token,key:encode(seed)};
}
function finishSetup(token,code,now=Date.now()) {
  const s=typeof token==='string' && setups.get(token);
  if(!s || s.exp<now) return null;
  if(typeof code!=='string' || !/^\d{6}$/.test(code)) return null;
  if(++s.tries>5){setups.delete(token);return null;}
  const step=Math.floor(now/30000);
  const hit=[step,step-1,step+1].find(c=>c>=0 && timingSafeEqual(Buffer.from(otp(s.seed,c)),Buffer.from(code)));
  if(hit===undefined) return null;
  setups.delete(token);
  const encrypted=seal(s.seed,process.env.ADMIN_MFA_SECRET||'',purpose);
  q.run('INSERT INTO admin_mfa(user_id,seed,last_step) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET seed=excluded.seed,last_step=excluded.last_step',s.userId,encrypted,hit);
  securityEvent('admin_mfa_enrolled',{actor:s.userId,method:'self'});
  return s.userId;
}
if(!enabled()) securityEvent('admin_mfa_disabled',{severity:'notice',reason:'ADMIN_MFA_SECRET is not set'});
module.exports={required,enabled,enrolled,verify,enroll,otp,beginSetup,finishSetup};
