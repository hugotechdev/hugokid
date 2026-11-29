const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {spawnSync}=require('node:child_process');
const {DatabaseSync}=require('node:sqlite');

test('provider credential migration handles legacy plaintext, encryption rotation, and environment-only mode', async t=>{
  const directory=await fs.mkdtemp(join(tmpdir(),'hk-secret-test-'));
  t.after(()=>fs.rm(directory,{recursive:true,force:true}));
  const db=new DatabaseSync(join(directory,'hugokid.db'));
  t.after(()=>db.close());
  db.exec("CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT)");
  const credential='fixture-only-key';
  db.prepare("INSERT INTO settings VALUES('ai',?)").run(JSON.stringify({provider:'openai',key:credential}));
  const first='12'.repeat(32), next='34'.repeat(32);
  const migrate=env=>{
    const result=spawnSync(process.execPath,['--no-warnings','scripts/migrate-ai-secret.cjs',...(env.AI_KEY?['--env-only']:[])],
      {cwd:join(__dirname,'..'),env:{...process.env,DATA_DIR:directory,SECURITY_ALERT_URL:'',AI_KEY:'',AI_SETTINGS_PREVIOUS_SECRET:'',...env},encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    assert.ok(!result.stdout.includes(credential));
    return JSON.parse(db.prepare("SELECT value FROM settings WHERE key='ai'").get().value);
  };
  const {open}=require('../server/ai-secrets');
  let result=migrate({AI_SETTINGS_SECRET:first});
  assert.equal(result.key,undefined);
  assert.equal(open(result.sealedKey,first),credential);
  result=migrate({AI_SETTINGS_SECRET:next,AI_SETTINGS_PREVIOUS_SECRET:first});
  assert.equal(open(result.sealedKey,next),credential);
  assert.equal(open(result.sealedKey,first),'');
  assert.deepEqual(migrate({AI_KEY:'replacement-fixture-key'}),{provider:'openai'});
});

test('upload scanner enforces quotas and rejects unavailable scans',async t=>{
  const dir=await fs.mkdtemp(join(tmpdir(),'hk-scan-test-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const scanner=join(dir,'scanner');
  await fs.writeFile(scanner,`#!/bin/sh
printf '%s: OK\n' "$3"
`,{mode:0o700});
  const run=script=>spawnSync(process.execPath,['--no-warnings','-e',script],{cwd:join(__dirname,'..'),
    env:{...process.env,DATA_DIR:dir,CLAMDSCAN_PATH:scanner,SECURITY_ALERT_URL:''},encoding:'utf8'});
  const fixture=run(`
    (async()=>{
      const assert=require('node:assert/strict');
      const {q}=require('./server/db');
      const {scanUploads}=require('./server/upload-security');
      await scanUploads(1,[Buffer.from('plain test text')]);
      q.run('INSERT INTO upload_attempts VALUES(?,?,?,?)',2,0,60,Date.now());
      await assert.rejects(scanUploads(2,[Buffer.from('quota fixture')]),{code:429});
      require('node:fs').writeFileSync(process.env.CLAMDSCAN_PATH,'#!/bin/sh\\nexit 1\\n');
      await assert.rejects(scanUploads(1,[Buffer.from('scanner result fixture')]),{code:422});
      process.env.CLAMDSCAN_PATH='/missing/scanner';
      await assert.rejects(scanUploads(1,[Buffer.from('scanner fixture')]),{code:503});
    })().catch(error=>{console.error(error);process.exitCode=1;});
  `);
  assert.equal(fixture.status,0,fixture.stderr);
  assert.match(fixture.stdout,/upload_quota_exceeded/);
  assert.match(fixture.stdout,/upload_rejected_by_scanner/);
  assert.match(fixture.stdout,/upload_scanner_unavailable/);
  assert.doesNotMatch(fixture.stdout,/scanner fixture|quota fixture/);
});

test('security alerts send only selected fields and observe event cooldown',async()=>{
  const source=join(__dirname,'../server/security-events.js');
  const originalFetch=global.fetch;
  const originalLog=console.log;
  const url=process.env.SECURITY_ALERT_URL;
  const token=process.env.SECURITY_ALERT_TOKEN;
  let sent;
  let calls=0;
  const output=[];
  try {
    process.env.SECURITY_ALERT_URL='https://alert.example.test/ingest';
    process.env.SECURITY_ALERT_TOKEN='fixture-only-secret';
    global.fetch=async(_url,opts)=>{calls++;sent=JSON.parse(opts.body);return {ok:true};};
    console.log=line=>output.push(line);
    const {securityEvent}=require(source);
    securityEvent('fixture_alert',{severity:'alert',actor:42,reason:'reviewed',secret:'private'});
    securityEvent('fixture_alert',{severity:'alert',actor:42});
    await Promise.resolve();
    assert.equal(calls,1);
    assert.equal(sent.actor,42);
    assert.equal(sent.secret,undefined);
    assert.ok(output.every(line=>!line.includes('fixture-only-secret')&&!line.includes('private')));
  } finally {
    global.fetch=originalFetch;
    console.log=originalLog;
    if(url===undefined) delete process.env.SECURITY_ALERT_URL; else process.env.SECURITY_ALERT_URL=url;
    if(token===undefined) delete process.env.SECURITY_ALERT_TOKEN; else process.env.SECURITY_ALERT_TOKEN=token;
  }
});

test('WebSocket tickets expire and are consumed once',async t=>{
  const dir=await fs.mkdtemp(join(tmpdir(),'hk-ticket-test-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const result=spawnSync(process.execPath,['--no-warnings','-e',`
    const assert=require('node:assert/strict');
    const {q}=require('./server/db');
    require('./server/mfa');
    const A=require('./server/auth');
    const tickets=require('./server/ws-tickets');
    const id=Number(q.run("INSERT INTO users(role,name,pass,created) VALUES('parent','Test parent','fixture',1)").lastInsertRowid);
    const token=A.newToken(id);
    const next=tickets.issue(token,null);
    assert.equal(next.expiresIn,30);
    assert.equal(tickets.consume(next.ticket).childId,null);
    assert.equal(tickets.consume(next.ticket),null);
    const expired=tickets.issue(token,null);
    assert.equal(tickets.consume(expired.ticket,Date.now()+31000),null);
  `],{cwd:join(__dirname,'..'),env:{...process.env,DATA_DIR:dir},encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});
