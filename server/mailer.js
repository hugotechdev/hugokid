/* Customer emails: welcome, invoices, payment confirmations, reminders, account changes and announcements.
   Emails are queued in the database and sent in the background through Resend, so a slow or failed email
   never blocks the app, and an email is retried a few times before it is given up.
   Needs RESEND_API_KEY, MAIL_FROM (for example "HUGO KID <noreply@hugotech.co.tz>") and PUBLIC_APP_URL. */
const crypto = require('node:crypto');
const { db, q } = require('./db');

db.exec(`CREATE TABLE IF NOT EXISTS email_outbox (
  id INTEGER PRIMARY KEY,
  dedupe TEXT UNIQUE,
  user_id INTEGER,
  kind TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created INTEGER NOT NULL,
  sent INTEGER
);
CREATE INDEX IF NOT EXISTS email_outbox_pending ON email_outbox(status, next_at);`);
try { db.exec('ALTER TABLE users ADD COLUMN email_updates INTEGER NOT NULL DEFAULT 1'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; }

/* Events before this moment never send email, so turning email on does not write to every old customer. */
q.run("INSERT OR IGNORE INTO settings(key, value) VALUES ('mail_since', ?)", String(Date.now()));
q.run("INSERT OR IGNORE INTO settings(key, value) VALUES ('mail_secret', ?)", crypto.randomBytes(32).toString('hex'));
const since = () => +(q.get("SELECT value FROM settings WHERE key='mail_since'")?.value || Date.now());
const secret = () => q.get("SELECT value FROM settings WHERE key='mail_secret'").value;

function config() {
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM || process.env.PASSWORD_RESET_FROM;
  let origin = '';
  try { const url = new URL(process.env.PUBLIC_APP_URL || ''); if (url.protocol === 'https:') origin = url.origin; } catch {}
  return key && from && origin ? { key, from, origin } : null;
}
const appUrl = () => config()?.origin || (process.env.PUBLIC_APP_URL || '').replace(/\/+$/, '');
const validEmail = e => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const money = n => 'TSh ' + Number(n || 0).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const unsubscribeToken = id => crypto.createHmac('sha256', secret()).update('unsubscribe:' + id).digest('base64url').slice(0, 32);

/* Queue one email. `dedupe` makes sure the same event never sends twice. */
function queue({ user, to, kind, subject, text, dedupe = null, updates = false }) {
  const recipient = to || user?.email;
  if (!validEmail(recipient)) return false;
  if (updates && user && user.email_updates === 0) return false;
  let body = text.trim() + '\n\n— HUGO KID by HUGO TECH';
  if (updates && user?.id && appUrl()) body += `\n\nTo stop update emails: ${appUrl()}/email/unsubscribe?u=${user.id}&t=${unsubscribeToken(user.id)}`;
  const r = q.run('INSERT OR IGNORE INTO email_outbox(dedupe, user_id, kind, recipient, subject, body, created) VALUES (?,?,?,?,?,?,?)',
    dedupe, user?.id || null, kind, recipient, subject.slice(0, 200), body, Date.now());
  return r.changes > 0;
}

function html(subject, body) {
  const lines = esc(body).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0B5C8F">$1</a>').split('\n').join('<br>');
  return `<!doctype html><html><body style="margin:0;background:#F3F6FB;font-family:Arial,Helvetica,sans-serif;color:#0D2461">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px">
    <div style="font-size:20px;font-weight:bold;margin-bottom:14px">HUGO KID</div>
    <div style="background:#fff;border-radius:14px;padding:22px;font-size:15px;line-height:1.55">
      <div style="font-size:18px;font-weight:bold;margin-bottom:12px">${esc(subject)}</div>${lines}</div>
  </div></body></html>`;
}

let running = false;
async function deliver() {
  if (running) return;
  const c = config();
  if (!c) return;
  running = true;
  try {
    /* Drop what is too old to be useful (for example emails queued before email was set up). */
    q.run("UPDATE email_outbox SET status='expired' WHERE status='pending' AND created < ?", Date.now() - 3 * 86400e3);
    const batch = q.all("SELECT * FROM email_outbox WHERE status='pending' AND next_at <= ? ORDER BY id LIMIT 20", Date.now());
    for (const mail of batch) {
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
          headers: { Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: c.from, to: [mail.recipient], subject: mail.subject, text: mail.body, html: html(mail.subject, mail.body) }),
        });
        if (!r.ok) throw new Error('Email service answered ' + r.status + ': ' + (await r.text()).slice(0, 200));
        q.run("UPDATE email_outbox SET status='sent', sent=?, error=NULL WHERE id=?", Date.now(), mail.id);
      } catch (e) {
        const attempts = mail.attempts + 1;
        q.run('UPDATE email_outbox SET attempts=?, next_at=?, status=?, error=? WHERE id=?',
          attempts, Date.now() + attempts * attempts * 60e3, attempts >= 5 ? 'failed' : 'pending', String(e.message || e).slice(0, 300), mail.id);
      }
      await new Promise(r => setTimeout(r, 600)); /* Resend allows about two emails a second. */
    }
  } finally { running = false; }
}

/* ---------- What the customer receives ---------- */
const owner = () => q.get("SELECT * FROM users WHERE role='superadmin' ORDER BY id LIMIT 1");
const payInfo = () => { try { return JSON.parse(q.get("SELECT value FROM settings WHERE key='plans'")?.value || '{}').pay_info || ''; } catch { return ''; } };
const customerOf = invoice => invoice.parent_id
  ? q.get('SELECT * FROM users WHERE id=?', invoice.parent_id)
  : q.get("SELECT * FROM users WHERE school_id=? AND role='school_admin' ORDER BY id LIMIT 1", invoice.school_id);
const billingLink = () => appUrl() ? `\n\nOpen HUGO KID to see your invoices: ${appUrl()}` : '';

function welcome(user) {
  const school = user.role === 'school_admin';
  queue({ user, kind: 'welcome', dedupe: 'welcome:' + user.id, subject: 'Welcome to HUGO KID',
    text: `Hello ${user.name},\n\nThank you for joining HUGO KID.${school
      ? ' Finish setting up your school in the app: add your classes and teachers, then invite parents with their link codes.'
      : ' Finish setting up your account in the app and add your children, so their lessons and games match their age and class.'}\n\nWe will email you about invoices, payments and important updates.${appUrl() ? `\n\nOpen HUGO KID: ${appUrl()}` : ''}` });
}
function invoiceNew(invoice, user) {
  const info = payInfo();
  queue({ user, kind: 'invoice', dedupe: 'invoice:' + invoice.id, subject: `HUGO KID invoice: ${money(invoice.amount)} for ${invoice.period}`,
    text: `Hello ${user.name},\n\nYour invoice for ${invoice.plan} (${invoice.period}) is ready.\n\nAmount: ${money(invoice.amount)}${info ? `\n\nHow to pay:\n${info}` : ''}\n\nAfter paying, open HUGO KID, go to your invoice and send the payment reference or a photo of the receipt.${billingLink()}` });
}
function invoiceReminder(invoice, user, round) {
  queue({ user, kind: 'reminder', dedupe: `reminder:${invoice.id}:${round}`, subject: `Reminder: your HUGO KID invoice is not paid yet`,
    text: `Hello ${user.name},\n\nThis is a reminder that your invoice for ${invoice.plan} (${invoice.period}) of ${money(invoice.amount)} is not paid yet.${payInfo() ? `\n\nHow to pay:\n${payInfo()}` : ''}\n\nIf you have already paid, open HUGO KID and send the payment reference so we can confirm it.${billingLink()}` });
}
function paymentReceived(invoice, user) {
  queue({ user, kind: 'payment', dedupe: 'payment-received:' + invoice.id, subject: 'We received your payment details',
    text: `Hello ${user.name},\n\nThank you. We received your payment details for ${invoice.plan} (${invoice.period}), ${money(invoice.amount)}. We will check it and email you when it is confirmed.` });
  const admin = owner();
  if (admin) queue({ user: admin, kind: 'admin', dedupe: 'admin-payment:' + invoice.id, subject: `Payment to check: ${money(invoice.amount)} from ${user.name}`,
    text: `${user.name} sent payment details for ${invoice.plan} (${invoice.period}), ${money(invoice.amount)}.${invoice.method ? `\nMethod: ${invoice.method}` : ''}${invoice.reference ? `\nReference: ${invoice.reference}` : ''}\n\nOpen the admin page to confirm it.${appUrl() ? `\n${appUrl()}/admin` : ''}` });
}
function paymentConfirmed(invoice, user) {
  queue({ user, kind: 'payment', dedupe: 'payment-confirmed:' + invoice.id, subject: 'Payment confirmed. Thank you!',
    text: `Hello ${user.name},\n\nYour payment of ${money(invoice.amount)} for ${invoice.plan} (${invoice.period}) is confirmed, and your HUGO KID account is active.\n\nReceipt number: HK-${String(invoice.id).padStart(5, '0')}\nDate: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}${billingLink()}` });
}
function accountStatus(user, status) {
  if (status === 'active') queue({ user, kind: 'account', subject: 'Your HUGO KID account is active',
    text: `Hello ${user.name},\n\nYour HUGO KID account is now active. You can sign in and use everything included in your plan.${appUrl() ? `\n\n${appUrl()}` : ''}` });
  if (status === 'blocked') queue({ user, kind: 'account', subject: 'Your HUGO KID account is paused',
    text: `Hello ${user.name},\n\nYour HUGO KID account has been paused. This usually happens when a payment is overdue. Please contact HUGO TECH or pay your invoice to continue.${billingLink()}` });
}
function announcement(user, subject, message) {
  return queue({ user, kind: 'announcement', updates: true, subject, text: `Hello ${user.name},\n\n${message}` });
}

/* Looks for new events every minute: new customers, new invoices, payments to confirm, unpaid invoices. */
function scan() {
  const from = since();
  for (const user of q.all("SELECT * FROM users WHERE role IN ('parent','school_admin') AND created >= ? AND email IS NOT NULL", from)) welcome(user);
  for (const invoice of q.all('SELECT * FROM invoices WHERE created >= ?', from)) {
    const user = customerOf(invoice);
    if (!user) continue;
    invoiceNew(invoice, user);
    if (invoice.status === 'pending') paymentReceived(invoice, user);
    if (invoice.status === 'paid' && invoice.paid) paymentConfirmed(invoice, user);
    const age = Date.now() - invoice.created;
    if (invoice.status === 'unpaid' && age > 3 * 86400e3) invoiceReminder(invoice, user, 1);
    if (invoice.status === 'unpaid' && age > 10 * 86400e3) invoiceReminder(invoice, user, 2);
  }
  /* Invoices made before email was turned on still get payment emails from now on. */
  for (const invoice of q.all("SELECT * FROM invoices WHERE created < ? AND ((status='pending') OR (status='paid' AND paid >= ?))", from, from)) {
    const user = customerOf(invoice);
    if (!user) continue;
    if (invoice.status === 'pending') paymentReceived(invoice, user);
    else paymentConfirmed(invoice, user);
  }
}

function tick() { try { scan(); } catch (e) { console.warn('[HUGO KID] Email scan failed:', e.message); } deliver().catch(() => {}); }
if (!process.env.HK_NO_MAIL_WORKER) {
  setTimeout(tick, 5_000).unref();
  setInterval(tick, 60_000).unref();
}

function unsubscribe(id, token) {
  if (!Number.isSafeInteger(+id) || typeof token !== 'string') return false;
  const want = unsubscribeToken(+id);
  if (token.length !== want.length || !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(want))) return false;
  return q.run('UPDATE users SET email_updates=0 WHERE id=?', +id).changes > 0;
}

module.exports = { config, queue, accountStatus, announcement, scan, deliver, unsubscribe, unsubscribeToken, kick: () => setTimeout(tick, 1000).unref() };
