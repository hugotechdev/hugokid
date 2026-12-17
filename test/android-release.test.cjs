// Automatic Android releases: only GitHub (with the deploy token) can publish, versions only go forward,
// and the apps can read the version and checksum they need to offer the update.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

test('signed builds publish themselves and apps see the new version', async t => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'hk-rel-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const code = `
  (async()=>{
  const assert=require('node:assert/strict');
  const { createHash }=require('node:crypto');
  const zlib=require('node:zlib');
  const A=require('./server/android-download');
  // A minimal zip that contains AndroidManifest.xml, like a real APK.
  const name=Buffer.from('AndroidManifest.xml'), data=Buffer.from('manifest');
  const local=Buffer.alloc(30); local.writeUInt32LE(0x04034b50,0); local.writeUInt16LE(name.length,26);
  const central=Buffer.alloc(46); central.writeUInt32LE(0x02014b50,0); central.writeUInt16LE(name.length,28);
  const off=0, localPart=Buffer.concat([local,name,data]);
  const cd=Buffer.concat([central,name]);
  const end=Buffer.alloc(22); end.writeUInt32LE(0x06054b50,0); end.writeUInt32LE(cd.length,12); end.writeUInt32LE(localPart.length,16);
  const apk=v=>Buffer.concat([localPart,cd,end,Buffer.from('v'+v)]);
  const req=(token,v,n='')=>({headers:{authorization:'Bearer '+token,'x-version-code':String(v),'x-version-name':n}});
  const good='t'.repeat(40);
  const err=async p=>{ try{ await p; return 0; }catch(e){ return e.status||e.code||500; } };
  assert.deepEqual((await A.androidDownloadInfo()).available,false);
  assert.equal(await err(A.publishFromBuild(req('x'.repeat(40),5),apk(5))),401,'wrong token refused');
  assert.equal(await err(A.publishFromBuild(req(good,5),Buffer.from('not an apk'))),400,'non-APK refused');
  const r=await A.publishFromBuild(req(good,64,'2.10.13'),apk(64));
  assert.equal(r.sha256, createHash('sha256').update(apk(64)).digest('hex'));
  const info=await A.androidDownloadInfo();
  assert.equal(info.versionCode,64); assert.equal(info.versionName,'2.10.13'); assert.equal(info.sha256,r.sha256);
  assert.equal(await err(A.publishFromBuild(req(good,63),apk(63))),409,'older version refused');
  assert.equal(await err(A.publishFromBuild(req(good,65,'2.10.14'),apk(65))),0);
  assert.equal((await A.androidDownloadInfo()).versionCode,65);
  process.exit(0);
  })().catch(e=>{console.error(e);process.exit(1);});`;
  const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
    cwd: join(__dirname, '..'), encoding: 'utf8',
    env: { ...process.env, DATA_DIR: dir, HK_NO_MAIL_WORKER: '1', SECURITY_ALERT_URL: '', HK_DEPLOY_TOKEN: 't'.repeat(40) },
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
