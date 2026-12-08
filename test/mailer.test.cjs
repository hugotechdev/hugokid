// Customer emails: the right emails are queued once, old customers are not emailed, and unsubscribe links are checked.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');

test('customer emails are queued once for each event', async t => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'hk-mail-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const code = `
  const assert=require('node:assert/strict');
  const { q }=require('./server/db');
  const A=require('./server/auth');
  const old=Date.now()-86400e3;
  q.run("INSERT INTO users(role,name,email,pass,created) VALUES ('parent','Old Parent','old@example.test',?,?)", A.hashPass('Parent-Pass-2026'), old);
  const mail=require('./server/mailer');
  q.run("UPDATE settings SET value=? WHERE key='mail_since'", String(Date.now()-1000));
  q.run("INSERT INTO users(role,name,email,pass,created) VALUES ('superadmin','HUGO TECH','owner@example.test',?,?)", A.hashPass('Owner-Pass-2026!'), old);
  const parent=Number(q.run("INSERT INTO users(role,name,email,pass,created) VALUES ('parent','Asha','asha@example.test',?,?)", A.hashPass('Parent-Pass-2026'), Date.now()).lastInsertRowid);
  const invoice=Number(q.run("INSERT INTO invoices(parent_id,plan,amount,period,created) VALUES (?,?,?,?,?)", parent, 'HUGO KID Parent', 5000, 'First month', Date.now()).lastInsertRowid);
  mail.scan(); mail.scan();
  const kinds=()=>q.all('SELECT kind, recipient FROM email_outbox ORDER BY id').map(r=>r.kind+':'+r.recipient);
  assert.deepEqual(kinds(), ['welcome:asha@example.test','invoice:asha@example.test']);
  q.run("UPDATE invoices SET status='pending', reference='ABC123' WHERE id=?", invoice); mail.scan();
  q.run("UPDATE invoices SET status='paid', paid=? WHERE id=?", Date.now(), invoice); mail.scan(); mail.scan();
  assert.deepEqual(kinds().slice(2), ['payment:asha@example.test','admin:owner@example.test','payment:asha@example.test']);
  assert.ok(!kinds().some(k=>k.includes('old@example.test')), 'customers from before email was turned on are not emailed');
  const asha=q.get('SELECT * FROM users WHERE id=?',parent);
  assert.equal(mail.announcement(asha,'New update','Try the new games.'), true);
  const body=q.get("SELECT body FROM email_outbox WHERE kind='announcement'").body;
  assert.ok(!/unsubscribe/.test(body) || /t=/.test(body));
  assert.equal(mail.unsubscribe(parent,'wrong-token-wrong-token-wrong-to'), false);
  assert.equal(mail.unsubscribe(parent, mail.unsubscribeToken(parent)), true);
  assert.equal(mail.announcement(q.get('SELECT * FROM users WHERE id=?',parent),'Another','Hello'), false, 'no update emails after unsubscribing');
  mail.accountStatus(q.get('SELECT * FROM users WHERE id=?',parent),'active');
  assert.equal(q.get("SELECT count(*) n FROM email_outbox WHERE kind='account'").n, 1, 'account emails still arrive');
  process.exit(0);`;
  const r = spawnSync(process.execPath, ['--no-warnings', '-e', code], {
    cwd: join(__dirname, '..'), encoding: 'utf8',
    env: { ...process.env, DATA_DIR: dir, HK_NO_MAIL_WORKER: '1', SECURITY_ALERT_URL: '', PUBLIC_APP_URL: 'https://kid.example.test' },
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});
