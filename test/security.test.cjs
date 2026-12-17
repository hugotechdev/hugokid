const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const {schemas,validBody}=require('../server/write-fields');
const {backup}=require('../server/progress-backup');
const {fileType,imageData}=require('../server/file-types');

test('registered JSON writes and the linked-device write path have explicit field allowlists',()=>{
  const dir=path.join(__dirname,'../server');
  const registered=new Set(fs.readdirSync(dir).filter(name=>name.endsWith('.js')).flatMap(name=>{
    const source=fs.readFileSync(path.join(dir,name),'utf8');
    return [...source.matchAll(/route\('(POST|PUT|PATCH)'\s*,\s*'([^']+)'/g)].map(([,method,route])=>method+' '+route);
  }));
  registered.add('POST /api/device/status');
  assert.deepEqual([...schemas.keys()].sort(),[...registered].sort());
  const privateFields=['role','isAdmin','isSuperAdmin','permissions','schoolId','teacherId','parentId','childId','credits','coins','stars','masteryLevel'];
  for(const endpoint of registered){
    const [method,route]=endpoint.split(' ');
    assert.ok(validBody(method,route,{}),endpoint);
    assert.ok(privateFields.every(field=>!schemas.get(endpoint).has(field)),endpoint);
  }
  assert.ok(validBody('POST','/api/classes',{level:'Darasa la 1',teacher_id:23}));
  assert.ok(validBody('PUT','/api/registration',{children:[{name:'Sample',age:8,needs:[]}]}));
  assert.equal(validBody('PATCH','/api/children/:id',{}),false);
});
test('profile preferences retain only fields required by the child settings UI',()=>{
  const value=backup({profile:{grade:'Year 2',religion:'values',faithOn:true,needs:['attention'],modeOverride:'explorer'}});
  assert.equal(value.profile.grade,'Year 2');
  assert.deepEqual(value.profile.needs,['attention']);
  assert.equal(value.profile.modeOverride,'explorer');
  assert.deepEqual(backup(null),{});
});
test('file signatures accept supported content and reject unknown formats',()=>{
  const fixture=Buffer.from('%PDF-1.4\nThis is a small test file.\n%%EOF');
  assert.equal(fileType(fixture,'application/pdf'),true);
  assert.equal(fileType(fixture,'application/octet-stream'),false);
  assert.equal(imageData(''),false);
});
test('AI settings can encrypt and read credentials with an operator-provided key',()=>{
  const original=process.env.AI_SETTINGS_SECRET;
  try {
    process.env.AI_SETTINGS_SECRET='6d'.repeat(32);
    const secrets=require('../server/ai-secrets');
    const token='fixture-only-credential';
    const encrypted=secrets.seal(token);
    assert.notEqual(encrypted,token);
    assert.equal(secrets.open(encrypted),token);
    process.env.AI_SETTINGS_SECRET='47'.repeat(32);
    assert.equal(secrets.open(encrypted),'');
  } finally {
    if (original===undefined) delete process.env.AI_SETTINGS_SECRET;
    else process.env.AI_SETTINGS_SECRET=original;
  }
});
