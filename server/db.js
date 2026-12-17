
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

/* Accounts, schools, homework files and the published APK live here. On Railway this must be a Volume:
   without one, every deploy starts from an empty disk and all accounts are lost. A Volume is used automatically when attached. */
const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, '..', 'data');
if (process.env.RAILWAY_ENVIRONMENT && !(process.env.RAILWAY_VOLUME_MOUNT_PATH && (path.resolve(DATA_DIR) + path.sep).startsWith(path.resolve(process.env.RAILWAY_VOLUME_MOUNT_PATH) + path.sep))) {
  console.error('WARNING: no Railway Volume is attached to this service. Accounts and uploads will be erased on the next deploy. Add a Volume (mount path /data) to the hugokid service.');
}
const FILES_DIR = path.join(DATA_DIR, 'files');
fs.mkdirSync(FILES_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'hugokid.db'));

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS schools (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'school',          -- school | tutor
  region TEXT, district TEXT, phone TEXT,
  levels TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active',        -- active | blocked
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,                            -- superadmin | school_admin | teacher | parent
  name TEXT NOT NULL,
  phone TEXT, email TEXT,
  pass TEXT NOT NULL,
  school_id INTEGER REFERENCES schools(id) ON DELETE CASCADE,
  must_change INTEGER NOT NULL DEFAULT 0,
  terms TEXT,
  created INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS users_phone ON users(phone) WHERE phone IS NOT NULL AND phone <> '';
CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users(email) WHERE email IS NOT NULL AND email <> '';
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS subjects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  stream TEXT NOT NULL DEFAULT '',
  teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS children (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  birth TEXT,
  color TEXT,
  parent_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  school_id INTEGER REFERENCES schools(id) ON DELETE SET NULL,
  class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL,
  link_code TEXT UNIQUE,
  local_id TEXT,
  allow_audio INTEGER NOT NULL DEFAULT 1,
  allow_video INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS files (
  name TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  label TEXT,
  owner_id INTEGER,
  school_id INTEGER,
  child_id INTEGER,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS homework (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  class_id INTEGER REFERENCES classes(id) ON DELETE CASCADE,
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT,
  kind TEXT NOT NULL DEFAULT 'paper',            -- paper | quiz | open
  instructions TEXT,
  pages TEXT NOT NULL DEFAULT '[]',
  questions TEXT NOT NULL DEFAULT '[]',
  attachments TEXT NOT NULL DEFAULT '[]',
  max_score INTEGER NOT NULL DEFAULT 10,
  due TEXT,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  homework_id INTEGER NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
  child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  status TEXT NOT NULL,                          -- submitted | marked | returned
  pages TEXT NOT NULL DEFAULT '[]',
  answers TEXT,
  attachments TEXT NOT NULL DEFAULT '[]',
  marked TEXT,
  auto_score REAL, ai_score REAL, ai_comment TEXT,
  score REAL, max_score INTEGER NOT NULL DEFAULT 10,
  stars INTEGER NOT NULL DEFAULT 0,
  feedback TEXT,
  submitted INTEGER, reviewed INTEGER,
  UNIQUE(homework_id, child_id)
);
CREATE TABLE IF NOT EXISTS attendance (
  class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  present INTEGER NOT NULL,
  PRIMARY KEY (child_id, day)
);
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  author_id INTEGER,
  audience TEXT NOT NULL DEFAULT 'all',          -- all | parents | teachers | students
  title TEXT NOT NULL, body TEXT,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  from_id INTEGER NOT NULL,
  to_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  seen INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  school_id INTEGER REFERENCES schools(id) ON DELETE CASCADE,
  parent_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL,
  amount INTEGER NOT NULL,
  period TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unpaid',         -- unpaid | pending | paid
  method TEXT, reference TEXT,
  created INTEGER NOT NULL, paid INTEGER
);
CREATE TABLE IF NOT EXISTS customer_registrations (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  draft TEXT NOT NULL DEFAULT '{}',
  completed INTEGER,
  student_count INTEGER
);
CREATE TABLE IF NOT EXISTS invoice_payment_details (
  invoice_id INTEGER PRIMARY KEY REFERENCES invoices(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  account_name TEXT NOT NULL,
  receipt BLOB
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE TABLE IF NOT EXISTS invites (
  code TEXT PRIMARY KEY,
  child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS friends (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  a INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  b INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  created INTEGER NOT NULL,
  UNIQUE(a, b)
);
CREATE TABLE IF NOT EXISTS customer_notices (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS customer_notices_user ON customer_notices(user_id,id);
CREATE TABLE IF NOT EXISTS calls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  a INTEGER NOT NULL, b INTEGER NOT NULL,
  media TEXT, started INTEGER NOT NULL, ended INTEGER
);
CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS classes_by_school ON classes(school_id);
CREATE INDEX IF NOT EXISTS classes_by_teacher ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS children_by_class ON children(class_id);
CREATE INDEX IF NOT EXISTS children_by_parent_local ON children(parent_id, local_id);
CREATE INDEX IF NOT EXISTS homework_by_class ON homework(class_id, created);
CREATE INDEX IF NOT EXISTS submissions_by_child ON submissions(child_id);
CREATE INDEX IF NOT EXISTS attendance_by_class_date ON attendance(class_id, day);
CREATE INDEX IF NOT EXISTS messages_by_recipient ON messages(to_id, child_id, seen);
CREATE INDEX IF NOT EXISTS invoices_by_parent ON invoices(parent_id);
CREATE INDEX IF NOT EXISTS invoices_by_school ON invoices(school_id);
CREATE INDEX IF NOT EXISTS friends_by_second_child ON friends(b);

`);

for (const sql of ['ALTER TABLE children ADD COLUMN progress TEXT', "ALTER TABLE users ADD COLUMN access_status TEXT NOT NULL DEFAULT 'active'"]) {
  try { db.exec(sql); } catch (error) { if (!/duplicate column name/i.test(error.message)) throw error; }
}

db.exec(`
INSERT OR IGNORE INTO customer_registrations(user_id)
SELECT u.id FROM users u LEFT JOIN schools s ON s.id = u.school_id
WHERE (u.role = 'parent' AND u.access_status = 'pending'
       AND NOT EXISTS (SELECT 1 FROM children c WHERE c.parent_id = u.id)
       AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.parent_id = u.id))
   OR (u.role = 'school_admin' AND s.status = 'pending'
       AND NOT EXISTS (SELECT 1 FROM classes c WHERE c.school_id = s.id)
       AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.school_id = s.id));
`);

const q = {
  get: (sql, ...a) => db.prepare(sql).get(...a),
  all: (sql, ...a) => db.prepare(sql).all(...a),
  run: (sql, ...a) => db.prepare(sql).run(...a),
};

/* When this database was first created. If this date changes after a deploy, the data was not kept. */
q.run("INSERT OR IGNORE INTO settings(key, value) VALUES ('db_created', ?)", String(Date.now()));
function storageStatus() {
  const volume = process.env.RAILWAY_VOLUME_MOUNT_PATH || '';
  const onRailway = !!process.env.RAILWAY_ENVIRONMENT;
  const inside = volume && (path.resolve(DATA_DIR) + path.sep).startsWith(path.resolve(volume) + path.sep);
  return { persistent: !onRailway || !!inside, railway: onRailway, volume: !!volume, since: +(q.get("SELECT value FROM settings WHERE key='db_created'")?.value || 0) };
}

module.exports = { db, q, DATA_DIR, FILES_DIR, storageStatus };
