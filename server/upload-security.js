const {execFile}=require('node:child_process');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {db,q}=require('./db');
const {fail}=require('./router');
const {securityEvent}=require('./security-events');

const MiB=1024*1024;
const hour=3600000;
const day=24*hour;
const maxBytes=200*MiB;
const maxFiles=60;
let active=0;
db.exec(`CREATE TABLE IF NOT EXISTS upload_attempts (
  account_id INTEGER NOT NULL, bytes INTEGER NOT NULL, files INTEGER NOT NULL, at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS upload_attempts_account_at ON upload_attempts(account_id,at);
CREATE INDEX IF NOT EXISTS upload_attempts_at ON upload_attempts(at);`);
function reserve(account,files) {
  const now=Date.now();
  const size=files.reduce((total,bytes)=>total+bytes.length,0);
  db.exec('BEGIN IMMEDIATE');
  try {
    q.run('DELETE FROM upload_attempts WHERE at<=?',now-day);
    const row=q.get('SELECT COALESCE(SUM(bytes),0) bytes, COALESCE(SUM(files),0) files FROM upload_attempts WHERE account_id=? AND at>?',account,now-day);
    if(row.bytes+size>maxBytes || row.files+files.length>maxFiles){
      securityEvent('upload_quota_exceeded',{actor:account});
      fail(429,'Daily upload quota reached.');
    }
    q.run('INSERT INTO upload_attempts VALUES(?,?,?,?)',account,size,files.length,now);
    db.exec('COMMIT');
  } catch(error){db.exec('ROLLBACK');throw error;}
}
function run(scanner,file) {
  return new Promise(resolve=>{
    execFile(scanner,['--no-summary','--fdpass',file],{timeout:25000,maxBuffer:65536,env:{PATH:'/usr/local/bin:/usr/bin:/bin',LANG:'C'}},
      (error,stdout)=>{
        if(!error && /:\s+OK\s*$/.test(stdout)) return resolve('clean');
        resolve(error?.code===1?'infected':'unavailable');
      });
  });
}
/* ClamAV inatumika ikiwa imewekwa. Server ambayo haina ClamAV kabisa (mf. Railway ya kawaida)
   inakubali faili ambazo tayari zimepita ukaguzi wa aina ya faili, na inaandika onyo.
   Weka UPLOAD_SCAN=required (au CLAMDSCAN_PATH) ili kukataa upakiaji bila skana. */
let warnedMissing=false;
function scannerMode() {
  const configured=process.env.CLAMDSCAN_PATH;
  const scanner=configured || '/usr/bin/clamdscan';
  const required=process.env.UPLOAD_SCAN==='required' || !!configured;
  let installed=false;
  try { installed=path.isAbsolute(scanner) && require('node:fs').statSync(scanner).isFile(); } catch {}
  return {scanner,required,installed};
}
async function scanUploads(account,files) {
  if(!files.length) return;
  const mode=scannerMode();
  if(!mode.installed && !mode.required) {
    reserve(account,files);
    if(!warnedMissing){warnedMissing=true;securityEvent('upload_scanner_not_installed',{severity:'notice'});}
    return;
  }
  if(active>=4) fail(503,'Upload scanning is busy. Try again shortly.');
  const scanner=mode.scanner;
  if(!path.isAbsolute(scanner)) fail(503,'Upload scanning is unavailable.');
  reserve(account,files);
  active++;
  let dir;
  try {
    dir=await fs.mkdtemp(path.join(os.tmpdir(),'hk-upload-'));
    const file=path.join(dir,'payload');
    for(const bytes of files) {
      await fs.writeFile(file,bytes,{mode:0o600});
      const result=await run(scanner,file);
      if(result==='infected'){
        securityEvent('upload_rejected_by_scanner',{actor:account,severity:'alert'});
        fail(422,'The upload did not pass security scanning.');
      }
      if(result!=='clean'){
        securityEvent('upload_scanner_unavailable',{severity:'alert'});
        fail(503,'Upload scanning is unavailable. Try again later.');
      }
    }
  } finally {
    active--;
    if(dir) await fs.rm(dir,{recursive:true,force:true});
  }
}
function imageBytes(images) {
  return images.filter(Boolean).map(value=>Buffer.from(value.slice(value.indexOf(',')+1),'base64'));
}
module.exports={scanUploads,imageBytes};
