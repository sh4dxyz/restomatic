import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(__dir, 'docs');
const DATA = process.env.DATA_DIR || path.join(__dir, 'data');
const PORT = process.env.PORT || 3000;
fs.mkdirSync(DATA, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'restomatic.db'));
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE, salt TEXT, hash TEXT, role TEXT DEFAULT 'user');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, created INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS reservations(id INTEGER PRIMARY KEY, date TEXT, time TEXT, tables TEXT, covers INTEGER, name TEXT, phone TEXT, notes TEXT, arrived INTEGER DEFAULT 0, created_by TEXT, created INTEGER);
CREATE INDEX IF NOT EXISTS idx_res_date ON reservations(date);
CREATE TABLE IF NOT EXISTS layout_versions(id INTEGER PRIMARY KEY, layout TEXT, created INTEGER, by TEXT);
CREATE TABLE IF NOT EXISTS contacts(id INTEGER PRIMARY KEY, name TEXT, phone TEXT, count INTEGER DEFAULT 1, last INTEGER, UNIQUE(name, phone));
`);

for (const col of ["status TEXT DEFAULT 'booked'", 'seated_at INTEGER', 'finished_at INTEGER']) {
  try { db.exec('ALTER TABLE reservations ADD COLUMN ' + col); } catch { /* déjà présente */ }
}
db.exec("UPDATE reservations SET status='seated', seated_at=created WHERE arrived=1 AND (status IS NULL OR status='booked')");
db.exec("UPDATE reservations SET status='booked' WHERE status IS NULL");

for (const col of ['perms TEXT', 'must_change INTEGER DEFAULT 0']) {
  try { db.exec('ALTER TABLE users ADD COLUMN ' + col); } catch { /* déjà présente */ }
}
const PERM_KEYS = ['view_plan', 'view_list', 'view_timeline', 'view_stats', 'view_phones', 'create', 'edit', 'status', 'delete'];
const STAFF = { view_plan: true, view_list: true, view_timeline: true, view_phones: true, create: true, edit: true, status: true };
const cleanPerms = (o) => Object.fromEntries(PERM_KEYS.map((k) => [k, !!(o && o[k])]));
const permsOf = (u) => (u.role === 'admin' ? Object.fromEntries(PERM_KEYS.map((k) => [k, true])) : cleanPerms(u.perms ? JSON.parse(u.perms) : STAFF));
db.prepare("UPDATE users SET perms=? WHERE perms IS NULL AND role!='admin'").run(JSON.stringify(STAFF));

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function addUser(username, pw, role) {
  const salt = crypto.randomBytes(16).toString('hex');
  db.prepare('INSERT INTO users(username,salt,hash,role) VALUES(?,?,?,?)').run(username, salt, hash(pw, salt), role);
}
if (!db.prepare("SELECT 1 FROM users WHERE username='admin'").get()) addUser('admin', 'admin', 'admin');
{ // le mot de passe par défaut doit être changé à la première connexion
  const a = db.prepare("SELECT id,salt,hash FROM users WHERE username='admin'").get();
  if (a && hash('admin', a.salt) === a.hash) db.prepare('UPDATE users SET must_change=1 WHERE id=?').run(a.id);
}

const getSet = (k, d) => { const r = db.prepare('SELECT value FROM settings WHERE key=?').get(k); return r ? JSON.parse(r.value) : d; };
const setSet = (k, v) => db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k, JSON.stringify(v));

function defaultLayout() {
  let id = 1;
  const t = (n, x, y) => ({ id: id++, type: 'table', number: String(n), x, y, w: 2, h: 2, seats: 4 });
  const cols = [2, 6, 10, 14, 18, 22];
  const bistrot = [
    { id: id++, type: 'billard', number: 'Billard', x: 11, y: 8, w: 4, h: 2 },
    ...cols.map((x, i) => t(1 + i, x, 2)),
    t(7, 22, 6), t(8, 22, 10),
    ...[...cols].reverse().map((x, i) => t(9 + i, x, 14)),
    t(15, 2, 10), t(16, 2, 6),
  ];
  const veranda = [...cols.map((x, i) => t(20 + i, x, 5)), ...cols.map((x, i) => t(26 + i, x, 11))];
  return { cols: 26, rows: 18, rooms: [{ id: 'bistrot', name: 'Bistrot', items: bistrot }, { id: 'veranda', name: 'Véranda', items: veranda }] };
}
if (!getSet('layout')) setSet('layout', defaultLayout());
if (!getSet('name')) setSet('name', 'The Post');

const json = (res, code, obj, headers = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(obj));
};
const readBody = (req) => new Promise((ok, ko) => {
  let b = ''; req.on('data', (c) => { b += c; if (b.length > 2e6) { ko(new Error('too big')); req.destroy(); } });
  req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { ko(e); } });
});
const cookie = (req, n) => (req.headers.cookie || '').split(';').map((s) => s.trim().split('=')).find((p) => p[0] === n)?.[1];
const SESSION_MS = 30 * 864e5;
const userOf = (req) => {
  const tk = (req.headers.authorization || '').replace(/^Bearer /, '') || cookie(req, 'sid'); if (!tk) return null;
  const u = db.prepare('SELECT u.id,u.username,u.role,u.perms,u.must_change,s.created FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?').get(tk);
  if (!u) return null;
  if (Date.now() - u.created > SESSION_MS) { db.prepare('DELETE FROM sessions WHERE token=?').run(tk); return null; }
  return { id: u.id, username: u.username, role: u.role, perms: permsOf(u), must_change: !!u.must_change };
};
const publicUser = (u) => ({ id: u.id, username: u.username, role: u.role, perms: permsOf(u), must_change: !!u.must_change });
const newSession = (res, uid, status, body) => {
  const tk = crypto.randomBytes(24).toString('hex');
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(tk, uid, Date.now());
  json(res, status, { ...body, token: tk }, { 'Set-Cookie': `sid=${tk}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 90}` });
};

const clean = (s, n = 200) => String(s ?? '').trim().slice(0, n);
const rowRes = (r) => ({ ...r, tables: JSON.parse(r.tables || '[]'), arrived: r.status === 'seated' || r.status === 'finished' });
function remember(name, phone) {
  if (!name) return;
  phone = phone || '';
  db.prepare('INSERT INTO contacts(name,phone,count,last) VALUES(?,?,1,?) ON CONFLICT(name,phone) DO UPDATE SET count=count+1,last=excluded.last').run(name, phone, Date.now());
}
function resFields(b) {
  const covers = Math.min(18, Math.max(1, parseInt(b.covers) || 1));
  const tables = Array.isArray(b.tables) ? b.tables.map(String).slice(0, 10) : [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !/^\d{2}:\d{2}$/.test(b.time)) throw new Error('Date ou heure invalide');
  const status = ['booked', 'seated', 'finished'].includes(b.status) ? b.status : b.arrived ? 'seated' : 'booked';
  return [b.date, b.time, JSON.stringify(tables), covers, clean(b.name, 80), clean(b.phone, 30), clean(b.notes, 500), status !== 'booked' ? 1 : 0, status];
}

const fails = new Map(); // limitation des tentatives de connexion
const ipOf = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const strongEnough = (pw, un) => pw.length >= 6 && pw.toLowerCase() !== String(un || '').toLowerCase() && pw !== 'admin';
const stripPhone = (rows, me) => (me.perms.view_phones ? rows : rows.map((r) => ({ ...r, phone: '' })));

async function api(req, res, url) {
  const p = url.pathname, m = req.method, me = userOf(req);
  const need = (cond, msg = 'Droit insuffisant') => { if (!cond) { const e = new Error(msg); e.code = me ? 403 : 401; throw e; } };

  // ---- accessibles sans compte : uniquement l'écran de connexion ----
  if (p === '/api/public') return json(res, 200, { name: getSet('name') });
  if (p === '/api/me') return json(res, 200, { user: me });
  if (p === '/api/login' && m === 'POST') {
    const b = await readBody(req);
    const un = clean(b.username, 40), key = ipOf(req) + '|' + un.toLowerCase(), f = fails.get(key);
    if (f && f.until > Date.now()) return json(res, 429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    const u = db.prepare('SELECT * FROM users WHERE username=?').get(un);
    if (!u || hash(String(b.password || ''), u.salt) !== u.hash) {
      const expired = f && f.until && f.until <= Date.now();
      const n = (f && !expired ? f.n : 0) + 1;
      fails.set(key, { n, until: n >= 5 ? Date.now() + 5 * 60000 : 0 });
      return json(res, 401, { error: 'Identifiant ou mot de passe incorrect' });
    }
    fails.delete(key);
    return newSession(res, u.id, 200, { user: publicUser(u) });
  }
  if (p === '/api/register') return json(res, 403, { error: 'Les comptes sont créés par l’administrateur.' });
  if (p === '/api/logout' && m === 'POST') {
    const tk = (req.headers.authorization || '').replace(/^Bearer /, '') || cookie(req, 'sid'); if (tk) db.prepare('DELETE FROM sessions WHERE token=?').run(tk);
    return json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; Path=/; Max-Age=0' });
  }

  // ---- tout le reste exige un compte connecté ----
  need(me, 'Connexion requise');
  const admin = () => need(me.role === 'admin', 'Réservé à l’administrateur');
  const P = (k) => !!me.perms[k];

  if (p === '/api/password' && m === 'PUT') {
    const b = await readBody(req);
    const u = db.prepare('SELECT * FROM users WHERE id=?').get(me.id), nw = String(b.new || '');
    if (hash(String(b.old || ''), u.salt) !== u.hash) return json(res, 400, { error: 'Mot de passe actuel incorrect' });
    if (!strongEnough(nw, u.username)) return json(res, 400, { error: 'Nouveau mot de passe : 6 caractères minimum, différent de l’identifiant' });
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare('UPDATE users SET salt=?,hash=?,must_change=0 WHERE id=?').run(salt, hash(nw, salt), me.id);
    return json(res, 200, { ok: true });
  }
  if (p === '/api/state' && m === 'GET') {
    const date = url.searchParams.get('date') || '';
    const canSee = P('view_plan') || P('view_list') || P('view_timeline');
    const rows = canSee ? db.prepare('SELECT * FROM reservations WHERE date=? ORDER BY time,id').all(date).map(rowRes) : [];
    return json(res, 200, { name: getSet('name'), layout: getSet('layout'), reservations: stripPhone(rows, me), user: me });
  }
  if (p === '/api/stats' && m === 'GET') {
    need(P('view_stats'));
    const from = url.searchParams.get('from') || '', to = url.searchParams.get('to') || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || (Date.parse(to) - Date.parse(from)) / 864e5 > 400) return json(res, 400, { error: 'Période invalide' });
    const rows = db.prepare('SELECT id,date,time,tables,covers,name,phone,status,seated_at,finished_at FROM reservations WHERE date BETWEEN ? AND ? ORDER BY date,time').all(from, to).map(rowRes);
    return json(res, 200, { rows: stripPhone(rows, me) });
  }
  if (p === '/api/contacts' && m === 'GET') {
    need(P('create') || P('edit'));
    const q = clean(url.searchParams.get('q'), 40).toLowerCase();
    const rows = db.prepare('SELECT name,phone,count FROM contacts ORDER BY count DESC,last DESC LIMIT 500').all();
    const out = (q ? rows.filter((r) => r.name.toLowerCase().includes(q) || r.phone.replace(/\s/g, '').includes(q.replace(/\s/g, ''))).slice(0, 8) : rows.slice(0, 8));
    return json(res, 200, { contacts: stripPhone(out, me) });
  }

  // ---- plan, réglages, comptes : administrateur seulement ----
  if (p === '/api/layout' && m === 'PUT') {
    admin();
    const b = await readBody(req);
    if (!b.layout?.rooms) throw new Error('Plan invalide');
    db.prepare('INSERT INTO layout_versions(layout,created,by) VALUES(?,?,?)').run(JSON.stringify(getSet('layout')), Date.now(), me.username);
    db.prepare('DELETE FROM layout_versions WHERE id NOT IN (SELECT id FROM layout_versions ORDER BY id DESC LIMIT 30)').run();
    setSet('layout', b.layout); return json(res, 200, { ok: true });
  }
  if (p === '/api/layout/versions' && m === 'GET') {
    admin();
    return json(res, 200, { versions: db.prepare('SELECT id,created,by FROM layout_versions ORDER BY id DESC').all() });
  }
  if (p === '/api/layout/versions' && m === 'POST') {
    admin();
    const b = await readBody(req);
    const v = db.prepare('SELECT layout FROM layout_versions WHERE id=?').get(b.id);
    if (!v) return json(res, 404, { error: 'Version introuvable' });
    db.prepare('INSERT INTO layout_versions(layout,created,by) VALUES(?,?,?)').run(JSON.stringify(getSet('layout')), Date.now(), me.username);
    setSet('layout', JSON.parse(v.layout)); return json(res, 200, { ok: true });
  }
  if (p === '/api/settings' && m === 'PUT') {
    admin();
    const b = await readBody(req);
    if (clean(b.name, 60)) setSet('name', clean(b.name, 60));
    return json(res, 200, { ok: true });
  }

  // ---- réservations : un droit par action ----
  if (p === '/api/reservations' && m === 'POST') {
    need(P('create'));
    const b = await readBody(req); const f = resFields(b);
    if (f[8] !== 'booked') need(P('status'));
    const now = Date.now();
    const r = db.prepare('INSERT INTO reservations(date,time,tables,covers,name,phone,notes,arrived,status,created_by,created,seated_at,finished_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...f, me.username, now, f[8] !== 'booked' ? now : null, f[8] === 'finished' ? now : null);
    remember(f[4], f[5]);
    return json(res, 201, { id: Number(r.lastInsertRowid) });
  }
  const rm = p.match(/^\/api\/reservations\/(\d+)$/);
  if (rm) {
    const old = db.prepare('SELECT * FROM reservations WHERE id=?').get(rm[1]);
    if (!old) return json(res, 404, { error: 'Réservation introuvable' });
    if (m === 'PUT') {
      const b = await readBody(req); const f = resFields(b);
      const changed = f[0] !== old.date || f[1] !== old.time || f[2] !== old.tables || f[3] !== old.covers || f[4] !== old.name || f[6] !== old.notes || (P('view_phones') && f[5] !== old.phone);
      if (changed) need(P('edit'));
      if (f[8] !== (old.status || 'booked')) need(P('status') || P('edit'));
      if (!P('view_phones') && !f[5]) f[5] = old.phone; // sans droit de lecture, un champ vide ne doit pas effacer le numéro
      const now = Date.now(), st = f[8];
      const seatedAt = st === 'booked' ? null : (old.seated_at || now);
      const finishedAt = st === 'finished' ? (old.status === 'finished' && old.finished_at ? old.finished_at : now) : null;
      db.prepare('UPDATE reservations SET date=?,time=?,tables=?,covers=?,name=?,phone=?,notes=?,arrived=?,status=?,seated_at=?,finished_at=? WHERE id=?').run(...f, seatedAt, finishedAt, rm[1]);
      remember(f[4], f[5]);
      return json(res, 200, { ok: true });
    }
    if (m === 'DELETE') { need(P('delete')); db.prepare('DELETE FROM reservations WHERE id=?').run(rm[1]); return json(res, 200, { ok: true }); }
  }

  // ---- gestion des comptes ----
  if (p === '/api/users' && m === 'GET') {
    admin();
    return json(res, 200, { users: db.prepare('SELECT * FROM users ORDER BY username').all().map(publicUser) });
  }
  if (p === '/api/users' && m === 'POST') {
    admin();
    const b = await readBody(req), un = clean(b.username, 40), pw = String(b.password || '');
    if (un.length < 3) return json(res, 400, { error: 'Identifiant : 3 caractères minimum' });
    if (!strongEnough(pw, un)) return json(res, 400, { error: 'Mot de passe temporaire : 6 caractères minimum' });
    if (db.prepare('SELECT 1 FROM users WHERE username=?').get(un)) return json(res, 409, { error: 'Cet identifiant existe déjà' });
    addUser(un, pw, b.role === 'admin' ? 'admin' : 'user');
    db.prepare('UPDATE users SET perms=?, must_change=1 WHERE username=?').run(JSON.stringify(cleanPerms(b.perms)), un);
    return json(res, 201, { ok: true });
  }
  const um = p.match(/^\/api\/users\/(\d+)$/);
  if (um) {
    admin();
    if (m === 'PUT') {
      const b = await readBody(req);
      if (b.role === 'admin' || b.role === 'user') db.prepare('UPDATE users SET role=? WHERE id=? AND id!=?').run(b.role, um[1], me.id);
      if (b.perms) db.prepare('UPDATE users SET perms=? WHERE id=?').run(JSON.stringify(cleanPerms(b.perms)), um[1]);
      if (b.password) {
        const t = db.prepare('SELECT username FROM users WHERE id=?').get(um[1]);
        if (!t || !strongEnough(String(b.password), t.username)) return json(res, 400, { error: 'Mot de passe : 6 caractères minimum' });
        const salt = crypto.randomBytes(16).toString('hex');
        db.prepare('UPDATE users SET salt=?,hash=?,must_change=1 WHERE id=?').run(salt, hash(String(b.password), salt), um[1]);
        db.prepare('DELETE FROM sessions WHERE user_id=?').run(um[1]);
      }
      return json(res, 200, { ok: true });
    }
    if (m === 'DELETE' && Number(um[1]) !== me.id) {
      db.prepare('DELETE FROM sessions WHERE user_id=?').run(um[1]);
      db.prepare('DELETE FROM users WHERE id=?').run(um[1]);
      return json(res, 200, { ok: true });
    }
  }
  json(res, 404, { error: 'Introuvable' });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
      return await api(req, res, url);
    }
    let f = path.normalize(path.join(PUB, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  } catch (e) {
    json(res, e.code || 400, { error: e.message });
  }
}).listen(PORT, '0.0.0.0', () => console.log('Restomatic sur le port ' + PORT));
