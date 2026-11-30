// Administrator passkeys: a correct signature signs in; a wrong signature, another site or a missing check is refused.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

test('administrator passkeys are checked before they sign anyone in', async t => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'hk-passkey-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const code = `
  const assert=require('node:assert/strict');
  const crypto=require('node:crypto');
  const { q }=require('./server/db');
  const A=require('./server/auth');
  require('./server/routes-core'); require('./server/passkey');
  const router=require('./server/router');
  (async()=>{
    q.run("INSERT INTO users(role,name,email,pass,must_change,created) VALUES ('superadmin','HUGO TECH','owner@example.test',?,0,?)", A.hashPass('Owner-Pass-2026!'), Date.now());
    const admin=q.get("SELECT * FROM users WHERE email='owner@example.test'");
    const token=A.newToken(admin.id,true);
    const host='kid.example.test', origin='https://'+host;
    const call=(method,url,body,auth)=>router.handle({url,method,headers:{host,...(auth?{authorization:'Bearer '+auth}:{})},socket:{}},{},body,method);
    const sha=d=>crypto.createHash('sha256').update(d).digest();
    const b64=x=>Buffer.from(x).toString('base64url');
    const { privateKey, publicKey }=crypto.generateKeyPairSync('ec',{namedCurve:'P-256'});
    const credId=crypto.randomBytes(16);
    const authData=(flags,count,withCred)=>{
      const head=Buffer.concat([sha(host),Buffer.from([flags]),Buffer.from([0,0,0,count])]);
      if(!withCred) return head;
      const len=Buffer.alloc(2); len.writeUInt16BE(credId.length);
      return Buffer.concat([head,Buffer.alloc(16),len,credId]);
    };
    const reg=await call('POST','/api/admin/passkeys/options',{},token);
    const cd=Buffer.from(JSON.stringify({type:'webauthn.create',challenge:reg.challenge,origin}));
    await call('POST','/api/admin/passkeys',{id:b64(credId),clientDataJSON:b64(cd),authenticatorData:b64(authData(0x45,0,true)),publicKey:b64(publicKey.export({type:'spki',format:'der'})),algorithm:-7,label:'Laptop'},token);
    assert.equal((await call('GET','/api/admin/passkeys',undefined,token)).length,1);
    const login=async({count=1,flags=0x05,site=origin,tamper=false}={})=>{
      const o=await call('POST','/api/login/passkey/options',{});
      const c=Buffer.from(JSON.stringify({type:'webauthn.get',challenge:o.challenge,origin:site}));
      const ad=authData(flags,count,false);
      const sig=crypto.sign('sha256',Buffer.concat([ad,sha(c)]),privateKey);
      if(tamper) sig[sig.length-1]^=1;
      return call('POST','/api/login/passkey',{id:b64(credId),clientDataJSON:b64(c),authenticatorData:b64(ad),signature:b64(sig),userHandle:''});
    };
    const ok=await login({count:1});
    assert.equal(A.userFromToken(ok.token)?.role,'superadmin');
    await assert.rejects(login({count:2,tamper:true}),e=>e.code===401);
    await assert.rejects(login({count:3,site:'https://evil.example'}),e=>e.code===400);
    await assert.rejects(login({count:4,flags:0x01}),e=>e.code===400);
    await assert.rejects(login({count:1}),e=>e.code===401);
    assert.ok((await login({count:5})).token);
    q.run("UPDATE sessions SET admin_mfa=0 WHERE token=?",token);
    await assert.rejects(call('POST','/api/admin/passkeys/options',{},token));
    process.exit(0);
  })().catch(e=>{console.error(e);process.exit(1);});`;
  const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
    cwd: join(__dirname, '..'), encoding: 'utf8',
    /* A throwaway test secret, not the real administrator secret. */
    env: { ...process.env, DATA_DIR: dir, SECURITY_ALERT_URL: '', ADMIN_MFA_SECRET: 'test-only-secret-0123456789abcdef0123456789abcdef' },
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
