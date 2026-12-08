'use strict';
const HOURS = { midi: ['12:00', '14:30'], soir: ['18:00', '22:30'] };
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const slots = (svc) => { const [a, b] = HOURS[svc].map((t) => +t.slice(0, 2) * 60 + +t.slice(3)); const r = []; for (let m = a; m <= b; m += 15) r.push(`${pad(m / 60 | 0)}:${pad(m % 60)}`); return r; };
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const fmtT = (t) => t.replace(':', 'h');
const svcOpen = (date, svc) => { const w = parseISO(date).getDay(); if (w === 0) return false; if (w === 6 && svc === 'midi') return false; return true; };
const svcOf = (t) => (mins(t) < 16 * 60 ? 'midi' : 'soir');

const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pencil: '<path d="M17 3l4 4L8 20l-5 1 1-5z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M12.2 6.2L11 5M3 21l9-9"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  layout: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  gantt: '<path d="M3 5h9M8 12h13M5 19h10"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  armchair: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M6 18v2M18 18v2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
};
const ic = (n, s = 18) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

// Thème : clair par défaut, réglage propre à chaque appareil
const getTheme = () => { try { return localStorage.getItem('theme') || 'light'; } catch { return 'light'; } };
const setTheme = (t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
const themeHTML = () => `<label>Thème d’affichage</label><div class="row" style="flex-wrap:nowrap">${[['light', 'Clair', 'sun'], ['dark', 'Sombre', 'moon'], ['auto', 'Auto', 'settings']].map(([k, n, i]) => `<button class="tab ${getTheme() === k ? 'on' : ''}" data-theme="${k}">${ic(i, 16)} ${n}</button>`).join('')}</div>`;
const bindTheme = (root) => root.querySelectorAll('[data-theme]').forEach((b) => (b.onclick = () => { setTheme(b.dataset.theme); root.querySelectorAll('[data-theme]').forEach((x) => x.classList.toggle('on', x === b)); }));
const S = { stat: { period: 'week', anchor: iso(new Date()), key: '', rows: [], loading: false, err: '' }, view: (() => { try { return localStorage.getItem('view') || 'plan'; } catch { return 'plan'; } })(), listTab: 'res', sig: '', lastKey: '', date: iso(new Date()), svc: new Date().getHours() < 16 ? 'midi' : 'soir', room: 0, me: null, name: 'The Post', layout: null, res: [], edit: false, draft: null, sel: null, busy: false };
if (!svcOpen(S.date, S.svc) && svcOpen(S.date, 'soir')) S.svc = 'soir';

async function api(path, method = 'GET', body) {
  const headers = body ? { 'Content-Type': 'application/json' } : {};
  let tok = ''; try { tok = localStorage.getItem('tok') || ''; } catch {}
  if (tok) headers.Authorization = 'Bearer ' + tok;
  const r = await fetch((window.API_BASE || '') + '/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  try { if (j.token) localStorage.setItem('tok', j.token); if (path === '/logout') localStorage.removeItem('tok'); } catch {}
  if (r.status === 401 && path !== '/login') onUnauth();
  if (!r.ok) throw Object.assign(new Error(j.error || 'Erreur'), { status: r.status });
  return j;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2500); }
const tall = () => false; // plan toujours dans son sens normal, réduit pour tenir dans l'écran

// ---------- Droits et écran de connexion ----------
const can = (k) => !!S.me && (S.me.role === 'admin' || !!S.me.perms?.[k]);
const VIEW_PERM = { plan: 'view_plan', list: 'view_list', timeline: 'view_timeline', stats: 'view_stats' };
const allowedViews = () => Object.keys(VIEW_PERM).filter((v) => can(VIEW_PERM[v]));
function ensureView() { const a = allowedViews(); if (a.length && !a.includes(S.view)) S.view = a[0]; }
function onUnauth() {
  S.me = null; S.res = []; S.edit = false; S.draft = null; S.sig = '';
  try { localStorage.removeItem('tok'); } catch {}
  renderLogin();
}
async function renderLogin() {
  if (S.loginShown) return;
  S.loginShown = true;
  const o = document.querySelector('#overlay'); if (o) { o.hidden = true; o.innerHTML = ''; }
  const d = document.querySelector('#drawer'); if (d) { d.hidden = true; d.innerHTML = ''; }
  document.getElementById('app').classList.remove('edit');
  document.getElementById('app').innerHTML = `<div class="login"><form id="lF" class="lcard" autocomplete="on">
    <div class="lbrand">${ic('layout', 30)}</div><h1 id="lName">${esc(S.name || 'Réservations')}</h1>
    <p class="mut" style="margin:0 0 14px">Accès réservé à l’équipe</p>
    <input id="lU" name="username" placeholder="Identifiant" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false">
    <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input id="lP" name="password" type="password" placeholder="Mot de passe" autocomplete="current-password" style="flex:1"><button type="button" class="btn" id="lEye" aria-label="Afficher le mot de passe">${ic('eye')}</button></div>
    <div class="err" id="lE"></div>
    <button type="submit" class="btn pri" style="width:100%;margin-top:12px" id="lGo">Se connecter</button>
    <p class="mut" style="font-size:.8rem;margin:14px 0 0">Les comptes sont créés par l’administrateur du restaurant.</p></form></div>`;
  api('/public').then((j) => { S.name = j.name; document.title = j.name; const h = document.getElementById('lName'); if (h) h.textContent = j.name; }).catch(() => {});
  document.getElementById('lEye').onclick = () => { const i = document.getElementById('lP'); i.type = i.type === 'password' ? 'text' : 'password'; i.focus(); };
  document.getElementById('lF').onsubmit = async (e) => {
    e.preventDefault();
    const pw = document.getElementById('lP').value;
    document.getElementById('lGo').disabled = true;
    try { await api('/login', 'POST', { username: document.getElementById('lU').value, password: pw }); S._lp = pw; S.loginShown = false; S.pwForce = false; await load(); }
    catch (er) { document.getElementById('lE').textContent = er.message; document.getElementById('lGo').disabled = false; }
  };
  document.getElementById('lU').focus();
}
function forcePwModal() {
  S.pwForce = true;
  modal(`<h2>Choisissez votre mot de passe</h2><p class="mut">Votre mot de passe actuel est provisoire. Choisissez-en un nouveau pour continuer.</p>
    <label>Mot de passe actuel</label><input id="fO" type="password" value="${esc(S._lp || '')}" autocomplete="current-password">
    <label>Nouveau mot de passe (6 caractères minimum)</label><input id="fN" type="password" autocomplete="new-password">
    <label>Confirmer</label><input id="fC" type="password" autocomplete="new-password"><div class="err" id="fE"></div>
    <div class="row" style="margin-top:12px"><button class="btn pri grow" id="fS">Enregistrer</button><button class="btn" id="fL">Déconnexion</button></div>`);
  $('#overlay').onclick = null; // fenêtre non fermable tant que le mot de passe n'est pas changé
  $('#fS').onclick = async () => {
    if ($('#fN').value !== $('#fC').value) return ($('#fE').textContent = 'Les deux mots de passe sont différents');
    try { await api('/password', 'PUT', { old: $('#fO').value, new: $('#fN').value }); S._lp = ''; S.pwForce = false; if (S.me) S.me.must_change = false; closeModal(); toast('Mot de passe enregistré'); }
    catch (e) { $('#fE').textContent = e.message; }
  };
  $('#fL').onclick = async () => { await api('/logout', 'POST').catch(() => {}); S.pwForce = false; onUnauth(); };
}

const isAdmin = () => S.me?.role === 'admin';

function setView(v) {
  if (S.edit) { if (!confirm('Quitter l’éditeur sans enregistrer ?')) return; S.edit = false; S.draft = null; }
  S.view = v; try { localStorage.setItem('view', v); } catch {}
  render();
}
function closeDrawer() { const d = $('#drawer'); d.classList.remove('open'); setTimeout(() => { d.hidden = true; d.innerHTML = ''; }, 200); }
// Geste : le tiroir suit le doigt vers la gauche ; il se ferme si on l'a tiré assez loin ou si le geste est rapide
function drawerSwipe(nav, back, onClose) {
  let id = null, sx = 0, sy = 0, dx = 0, w = 1, decided = false, dragging = false, pts = [];
  const nowMs = () => performance.now();
  nav.addEventListener('pointerdown', (e) => { id = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; w = nav.offsetWidth || 1; decided = dragging = false; pts = [{ t: nowMs(), x: e.clientX }]; });
  nav.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (!decided) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      decided = true; dragging = Math.abs(mx) > Math.abs(my) && mx < 0;
      if (dragging) { try { nav.setPointerCapture(e.pointerId); } catch {} nav.style.transition = 'none'; back.style.transition = 'none'; }
    }
    if (!dragging) return;
    dx = Math.min(0, mx);
    nav.style.transform = `translateX(${dx}px)`;
    back.style.opacity = String(Math.max(0, 1 + dx / w));
    pts.push({ t: nowMs(), x: e.clientX }); if (pts.length > 6) pts.shift();
  });
  const end = (e) => {
    if (e.pointerId !== id) return; id = null;
    if (!dragging) return;
    dragging = false;
    const last = pts[pts.length - 1] || { t: 0, x: 0 }, ref = pts.find((p) => last.t - p.t <= 100) || pts[0];
    const v = last.t > ref.t ? (last.x - ref.x) / (last.t - ref.t) : 0; // px/ms, négatif = vers la gauche
    nav.style.transition = ''; back.style.transition = '';
    if (dx < -w * 0.35 || (v < -0.45 && dx < -20)) { nav.style.transform = ''; back.style.opacity = ''; onClose(); }
    else { nav.style.transform = ''; back.style.opacity = ''; } // retour en place
  };
  nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
}
function openDrawer() {
  const d = $('#drawer'); d.hidden = false;
  const items = [['plan', 'Floor Plan', 'layout'], ['list', 'Liste', 'list'], ['timeline', 'Timeline', 'gantt'], ['stats', 'Statistiques', 'chart']].filter(([k]) => can(VIEW_PERM[k]));
  d.innerHTML = `<div class="dback"></div><nav class="dnav"><div class="dtitle">${esc(S.name)}</div>${items.map(([k, n, i]) => `<button class="ditem ${S.view === k ? 'on' : ''}" data-v="${k}">${ic(i, 20)} ${n}</button>`).join('')}</nav>`;
  requestAnimationFrame(() => d.classList.add('open'));
  d.querySelector('.dback').onclick = closeDrawer;
  drawerSwipe(d.querySelector('.dnav'), d.querySelector('.dback'), closeDrawer);
  d.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { closeDrawer(); setView(b.dataset.v); }));
}
async function setStatus(id, status) {
  if (!S.me) return authModal();
  const r = S.res.find((x) => x.id === id); if (!r) return;
  try { await api('/reservations/' + id, 'PUT', { ...r, date: S.date, status }); toast(status === 'seated' ? 'Installé' : status === 'finished' ? 'Terminé' : 'Mis à jour'); load(); } catch (e) { toast(e.message); }
}

async function load(quiet) {
  if (S.edit && quiet) return;
  try {
    const j = await api('/state?date=' + S.date);
    S.me = j.user; S.name = j.name; S.layout = j.layout; S.res = j.reservations; S.loginShown = false; ensureView();
    document.title = S.name + ' – Réservations';
    if (S.room >= S.layout.rooms.length) S.room = 0;
    const sig = JSON.stringify([j.reservations, j.layout, j.name, j.user, S.date, Math.floor(Date.now() / 60000)]);
    if (quiet && sig === S.sig) return;
    S.sig = sig;
    if (!(quiet && $('#overlay').hidden === false)) render();
    if (S.me.must_change && !S.pwForce) forcePwModal();
  } catch (e) { if (e.status !== 401 && !quiet) toast(e.message); }
}

// ---------- rendering ----------
function svcRes() { return S.res.filter((r) => svcOf(r.time) === S.svc); }
const statusOf = (r) => r.status || (r.arrived ? 'seated' : 'booked');
const isToday = () => S.date === iso(new Date());
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const clock = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDur = (m) => (m < 60 ? m + 'm' : Math.floor(m / 60) + 'h' + pad(m % 60));
function tableRes(num) { return svcRes().filter((r) => r.tables.includes(num) && statusOf(r) !== 'finished'); }
function curLayout() { return S.edit ? S.draft : S.layout; }

// ---------- Vue Statistiques ----------
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function periodRange(p, anchor) {
  const d = parseISO(anchor);
  if (p === 'day') return [anchor, anchor];
  if (p === 'week') { const w = (d.getDay() + 6) % 7, a = new Date(d.getFullYear(), d.getMonth(), d.getDate() - w), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6); return [iso(a), iso(b)]; }
  return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}
function shiftAnchor(p, anchor, dir) {
  const d = parseISO(anchor);
  if (p === 'day') return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + dir));
  if (p === 'week') return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * dir));
  return iso(new Date(d.getFullYear(), d.getMonth() + dir, 1));
}
function periodLabel(p, anchor) {
  const [a, b] = periodRange(p, anchor).map(parseISO);
  if (p === 'day') return `${DAYS[a.getDay()]} ${a.getDate()} ${MOIS[a.getMonth()]} ${a.getFullYear()}`;
  if (p === 'week') return `${a.getDate()} ${MOIS[a.getMonth()]} – ${b.getDate()} ${MOIS[b.getMonth()]} ${b.getFullYear()}`;
  return `${['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][a.getMonth()]} ${a.getFullYear()}`;
}
async function loadStats(force) {
  const st = S.stat, [from, to] = periodRange(st.period, st.anchor), key = `${st.period}|${from}|${to}`;
  if (!force && st.key === key) return;
  st.key = key; st.loading = true; st.err = ''; render();
  try { st.rows = (await api(`/stats?from=${from}&to=${to}`)).rows; } catch (e) { st.err = e.message; st.rows = []; }
  st.loading = false; render();
}
function bars(items, opt = {}) {
  const max = Math.max(1, ...items.map((i) => i.v));
  const showVal = items.length <= 12;
  return `<div class="bars ${opt.cls || ''}">${items.map((i) => `<div class="bar1" title="${esc(i.title || i.l)} : ${i.v}"><span class="bv">${showVal && i.v ? i.v : ''}</span><div class="bcol"><i style="height:${Math.round(i.v / max * 100)}%"></i></div><span class="bl">${esc(i.l)}</span></div>`).join('')}</div>`;
}
function statsHTML() {
  const st = S.stat, [from, to] = periodRange(st.period, st.anchor), today = iso(new Date());
  const head = `<div class="row" style="flex:none;flex-wrap:nowrap;gap:6px;margin:4px 0"><div class="lseg" style="display:flex;flex:1;margin:0">${[['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois']].map(([k, n]) => `<button class="tab ${st.period === k ? 'on' : ''}" data-sp="${k}">${n}</button>`).join('')}</div><button class="btn sm" id="stRef" aria-label="Actualiser">${ic('refresh', 18)}</button></div>
    <div class="row" style="flex:none;flex-wrap:nowrap;gap:6px;margin-bottom:6px"><button class="btn sm" id="stPrev" aria-label="Précédent">${ic('chevL')}</button><div class="grow stlabel">${periodLabel(st.period, st.anchor)}</div><button class="btn sm" id="stNext" aria-label="Suivant">${ic('chevR')}</button></div>`;
  if (!S.me) return head + '<div class="closed">Connectez-vous (rouage ⚙) pour voir les statistiques.</div>';
  if (st.loading && !st.rows.length) return head + '<div class="closed">Chargement…</div>';
  if (st.err) return head + `<div class="closed">${esc(st.err)}</div>`;
  const rows = st.rows;
  if (!rows.length) return head + '<div class="closed">Aucune réservation sur cette période.</div>';
  const covers = rows.reduce((a, r) => a + r.covers, 0);
  const past = rows.filter((r) => r.date < today), noshow = past.filter((r) => statusOf(r) === 'booked');
  const durs = rows.filter((r) => r.seated_at && r.finished_at).map((r) => Math.round((r.finished_at - r.seated_at) / 60000)).filter((x) => x >= 10 && x <= 300);
  const avg = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0;
  const midi = rows.filter((r) => svcOf(r.time) === 'midi').reduce((a, r) => a + r.covers, 0), soir = covers - midi;
  const done = rows.filter((r) => statusOf(r) === 'finished').length, seated = rows.filter((r) => statusOf(r) === 'seated').length;
  // couverts par jour (ou par heure pour une journée)
  let timeline;
  if (st.period === 'day') {
    const h = {}; rows.forEach((r) => { const k = +r.time.slice(0, 2); h[k] = (h[k] || 0) + r.covers; });
    const hs = Object.keys(h).map(Number).sort((a, b) => a - b);
    timeline = hs.length ? `<h4>Couverts par heure d’arrivée</h4>${bars(hs.map((k) => ({ l: k + 'h', v: h[k] })))}` : '';
  } else {
    const days = []; for (let d = parseISO(from); iso(d) <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(iso(d));
    const by = {}; rows.forEach((r) => (by[r.date] = (by[r.date] || 0) + r.covers));
    timeline = `<h4>Couverts par jour</h4>${bars(days.map((d) => { const dt = parseISO(d); return { l: st.period === 'week' ? DAYS[dt.getDay()].slice(0, 1).toUpperCase() : (dt.getDate() % 5 === 1 || days.length <= 8 ? String(dt.getDate()) : ''), v: by[d] || 0, title: `${DAYS[dt.getDay()]} ${dt.getDate()}` }; }), { cls: days.length > 10 ? 'dense' : '' })}`;
  }
  // heures de pointe (si on n'est pas déjà en vue jour)
  let peak = '';
  if (st.period !== 'day') {
    const h = {}; rows.forEach((r) => { const k = +r.time.slice(0, 2); h[k] = (h[k] || 0) + r.covers; });
    const hs = Object.keys(h).map(Number).sort((a, b) => a - b);
    peak = `<h4>Heures de pointe (couverts)</h4>${bars(hs.map((k) => ({ l: k + 'h', v: h[k] })))}`;
  }
  // clients les plus fidèles
  const cl = {};
  rows.filter((r) => statusOf(r) !== 'booked').forEach((r) => {
    const key = (r.name || '').trim().toLowerCase() || r.phone; if (!key) return;
    const o = cl[key] || (cl[key] = { name: r.name || r.phone, n: 0, c: 0 }); o.n++; o.c += r.covers;
  });
  const top = Object.values(cl).sort((a, b) => b.n - a.n || b.c - a.c).slice(0, 5);
  const kpi = (v, l) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`;
  return head + `<div class="stbody">
    <div class="kpis">${kpi(rows.length, 'réservations')}${kpi(covers, 'couverts')}${kpi((covers / rows.length).toFixed(1).replace('.', ','), 'couverts / résa')}${kpi(avg ? fmtDur(avg) : '—', 'durée moyenne du repas')}${kpi(past.length ? Math.round(noshow.length / past.length * 100) + ' %' : '—', 'non venus (jours passés)')}${kpi(`${seated + done}`, 'installés ou terminés')}</div>
    ${timeline}
    <h4>Midi / Soir (couverts)</h4>${bars([{ l: 'Midi', v: midi }, { l: 'Soir', v: soir }], { cls: 'wide' })}
    ${peak}
    ${top.length ? `<h4>Clients les plus fidèles</h4><div class="toplist">${top.map((t, i) => `<div class="toprow"><span class="rk">${i + 1}</span><b class="grow">${esc(t.name)}</b><span class="mut">${t.n} visite${t.n > 1 ? 's' : ''} · ${t.c} couv.</span></div>`).join('')}</div>` : ''}
    <p class="mut" style="font-size:.8rem">« Non venus » = réservations restées « À venir » sur un jour passé. Pensez à marquer Installé / Terminé pendant le service pour avoir des durées exactes.</p></div>`;
}

// Résumé affiché dans les boutons Midi/Soir et Véranda/Bistrot : réservations, couverts, personnes déjà installées
function tabStats(list) {
  return { n: list.length, c: list.reduce((a, r) => a + r.covers, 0), here: list.filter((r) => statusOf(r) === 'seated').reduce((a, r) => a + r.covers, 0) };
}
function tabHTML(attrs, on, title, st, extra = '') {
  const txt = st ? (st.n ? `${st.n} résa · ${st.c} couv.` : 'Aucune résa') : '';
  return `<button class="tab two ${on ? 'on' : ''}" ${attrs}><span class="tl1">${title}</span>${txt ? `<span class="tl2">${extra || txt}</span>` : ''}${st && st.here ? `<i class="here-dot" title="${st.here} couverts installés">${st.here}</i>` : ''}</button>`;
}
function svcTab(s) {
  const title = s === 'midi' ? `${ic('sun')} Midi` : `${ic('moon')} Soir`;
  const open = svcOpen(S.date, s);
  return tabHTML(`data-svc="${s}"`, S.svc === s, title, open ? tabStats(S.res.filter((r) => svcOf(r.time) === s)) : { n: 0 }, open ? '' : 'Fermé');
}
function roomTab(lay, i) {
  const nums = new Set(lay.rooms[i].items.filter(isBook).map((x) => x.number));
  return tabHTML(`data-room="${i}"`, S.room === i, esc(lay.rooms[i].name), tabStats(svcRes().filter((r) => r.tables.some((t) => nums.has(t)))));
}
// Glisser le plan vers la gauche / la droite pour passer d'une salle à l'autre
function roomSwipe(el, onSwipe) {
  let id = null, sx = 0, sy = 0, t0 = 0;
  el.addEventListener('pointerdown', (e) => { id = e.pointerId; sx = e.clientX; sy = e.clientY; t0 = performance.now(); });
  const end = (e) => {
    if (e.pointerId !== id) return; id = null;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (e.type === 'pointerup' && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2 && performance.now() - t0 < 700) onSwipe(dx < 0 ? 1 : -1);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
// Petit champ de saisie rapide (placé sur la ligne du résumé, à la place du gros champ en bas)
const quickMini = () => (can('create') ? `<div class="qmini"><input id="quick" placeholder="Saisie rapide" aria-label="Saisie rapide : nom, personnes, heure, téléphone" enterkeyhint="go" autocomplete="off" autocapitalize="none"><button class="btn sm pri" id="bQuick" aria-label="Créer">${ic('plus', 16)}</button></div>` : '');
function planHTML(open, lay, room, list) {
  const bx = planBox(lay, S.edit, room);
  const covers = list.reduce((a, r) => a + r.covers, 0);
  return `<div class="plan-wrap"><div class="plan-scroll"><div class="plan ${S.edit ? 'edit' : ''}" id="plan" style="--ar:${bx.w / bx.h};aspect-ratio:${bx.w}/${bx.h};--u:${100 / bx.w};background-size:${100 / bx.w}% ${100 / bx.h}%">${room.items.map((it) => itemHTML(it, bx)).join('')}</div></div>
      <div class="tabs roomtabs">${lay.rooms.map((r, i) => i).reverse().map((i) => roomTab(lay, i)).join('')}</div>
      ${S.edit ? editorHTML(room) : ''}</div>
    ${open && !S.edit ? `<div class="row" style="margin:8px 2px 0;flex:none"><b class="grow sumtxt">${list.length} résa · ${covers} couv.</b>${quickMini()}</div>
      <div class="list listbox">${list.map(cardHTML).join('') || '<div class="mut">Aucune réservation pour ce service.</div>'}</div>` : ''}`;
}

function render() {
  if (!S.me) return renderLogin();
  const lay = curLayout(), room = lay.rooms[S.room], d = parseISO(S.date);
  const open = svcOpen(S.date, S.svc), list = svcRes();
  // conserver le défilement entre deux rafraîchissements
  const key = S.view + S.svc + S.date, same = key === S.lastKey;
  const tw = $('.tlwrap'), keep = { x: tw?.scrollLeft, y: tw?.scrollTop, l: [...document.querySelectorAll('.lbody')].map((e) => e.scrollTop) };
  S.lastKey = key;
  const body = !allowedViews().length ? '<div class="closed">Aucun accès pour le moment.<br>Demandez des droits à l’administrateur.</div>' : S.view === 'stats' ? statsHTML() : !open ? '' : S.view === 'list' ? listHTML() : S.view === 'timeline' ? timelineHTML() : planHTML(open, lay, room, list);
  $('#app').innerHTML = `
  <header>
    <div class="row hrow"><button class="btn sm" id="bMenu" aria-label="Menu">${ic('menu', 22)}</button><span class="grow"></span>
      ${isAdmin() && S.view === 'plan' ? `<button class="btn sm ${S.edit ? 'on' : ''}" id="bEdit">${ic(S.edit ? 'check' : 'pencil')} Éditeur</button>` : ''}
      <button class="btn sm" id="bSettings" aria-label="Paramètres">${ic("settings", 20)}</button></div>
    ${S.view === 'stats' ? '' : `<div class="row" style="margin-top:6px;flex-wrap:nowrap">
      <button class="btn sm" id="bPrev">${ic("chevL")}</button>
      <label class="datebox"><span class="wd2">${DAYS[d.getDay()].slice(0, 3)}.</span><input type="date" id="dDate" value="${S.date}"></label>
      <button class="btn sm" id="bNext">${ic("chevR")}</button>
      <button class="btn sm" id="bToday">Auj.</button></div>`}
  </header>
  <main class="v-${S.view}">
    ${S.view === 'stats' ? '' : `<div class="tabs">${['midi', 'soir'].map(svcTab).join('')}</div>`}
    ${S.view !== 'stats' && !open ? `<div class="closed">${d.getDay() === 0 ? 'Fermé le dimanche' : 'Pas de service le samedi midi'}</div>` : ''}
    ${body}
  </main>
  ${open && !S.edit && S.view === 'list' && can('create') && allowedViews().length ? `<div class="bar"><input id="quick" placeholder="Saisie rapide : Dupont 4 20h30 0612345678" enterkeyhint="go" autocomplete="off"><button class="btn pri" id="bQuick">${ic("plus")}</button></div>` : ''}`;
  $('#app').classList.toggle('edit', S.edit);
  const tw2 = $('.tlwrap');
  if (tw2) {
    if (same && keep.x !== undefined) { tw2.scrollLeft = keep.x; tw2.scrollTop = keep.y; }
    else {
      const t0 = +tw2.dataset.t0, target = isToday() ? nowMin() : (svcRes().map((r) => mins(r.time)).sort((a, b) => a - b)[0] ?? t0);
      tw2.scrollLeft = Math.max(0, (target - t0) * TL.pxm - 90);
    }
  }
  if (same) document.querySelectorAll('.lbody').forEach((e, i) => (e.scrollTop = keep.l[i] || 0));
  if (S.view === 'stats' && S.me) { const [f, t] = periodRange(S.stat.period, S.stat.anchor); if (S.stat.key !== `${S.stat.period}|${f}|${t}`) loadStats(); }
  bind();
}
const isBook = (i) => i.type === 'table' || i.type === 'stool';

// Chaises autour d'une table : répartition sur les côtés (carré/rectangle) ou en cercle (rond)
function chairsHTML(it) {
  const n = it.type === 'table' ? Math.min(20, Math.max(0, it.seats || 0)) : 0;
  if (!n) return '';
  const U = 'var(--u)';
  if (it.shape === 'round') {
    const R = Math.min(it.w, it.h) / 2 + 0.15;
    return Array.from({ length: n }, (_, i) => `<i class="ch" style="left:50%;top:50%;width:calc(${U}*.62cqw);height:calc(${U}*.3cqw);transform:translate(-50%,-50%) rotate(${(i * 360 / n).toFixed(1)}deg) translateY(calc(${U}*${-R}cqw))"></i>`).join('');
  }
  const wide = it.w > it.h, square = it.w === it.h;
  const cap = { t: Math.max(1, it.w), b: Math.max(1, it.w), l: Math.max(1, it.h), r: Math.max(1, it.h) };
  const tiers = square ? [['t', 'b', 'l', 'r']] : wide ? [['t', 'b'], ['l', 'r']] : [['l', 'r'], ['t', 'b']];
  if (!square) { cap.l = wide ? 1 : cap.l; cap.r = wide ? 1 : cap.r; cap.t = wide ? cap.t : 1; cap.b = wide ? cap.b : 1; }
  const cnt = { t: 0, b: 0, l: 0, r: 0 };
  for (let k = 0; k < n; k++) {
    let pick = null;
    for (const tier of tiers) {
      const open = tier.filter((s) => cnt[s] < cap[s]);
      if (open.length) { pick = open.reduce((x, y) => (cnt[y] < cnt[x] ? y : x)); break; }
    }
    if (!pick) break;
    cnt[pick]++;
  }
  const out = [];
  for (const s of ['t', 'b', 'l', 'r']) for (let j = 0; j < cnt[s]; j++) {
    const p = ((j + 0.5) / cnt[s] * 100).toFixed(2);
    const st = s === 't' ? `left:${p}%;top:0;width:calc(${U}*.62cqw);height:calc(${U}*.3cqw);transform:translate(-50%,-85%)`
      : s === 'b' ? `left:${p}%;top:100%;width:calc(${U}*.62cqw);height:calc(${U}*.3cqw);transform:translate(-50%,-15%)`
      : s === 'l' ? `left:0;top:${p}%;width:calc(${U}*.3cqw);height:calc(${U}*.62cqw);transform:translate(-85%,-50%)`
      : `left:100%;top:${p}%;width:calc(${U}*.3cqw);height:calc(${U}*.62cqw);transform:translate(-15%,-50%)`;
    out.push(`<i class="ch" style="${st}"></i>`);
  }
  return out.join('');
}

// Cadrage : en affichage normal, le plan est recadré sur ce qui est placé dans l'ensemble des salles : même cadre, même échelle, même taille pour toutes.
// En mode éditeur, on garde toute la grille pour pouvoir placer n'importe où.
function contentBox(lay) {
  const its = lay.rooms.flatMap((r) => r.items); // toutes les salles : même cadre et même échelle partout
  if (!its.length) return { x0: 0, y0: 0, w: lay.cols, h: lay.rows };
  const pad = 0.8; // chaises, tabourets agrandis ; valeurs entières pour rester alignées sur la grille
  let x0 = Math.max(0, Math.floor(Math.min(...its.map((i) => i.x)) - pad)), x1 = Math.min(lay.cols, Math.ceil(Math.max(...its.map((i) => i.x + i.w)) + pad));
  let y0 = Math.max(0, Math.floor(Math.min(...its.map((i) => i.y)) - pad)), y1 = Math.min(lay.rows, Math.ceil(Math.max(...its.map((i) => i.y + i.h)) + pad));
  if (x1 - x0 < 8) { x0 = Math.max(0, Math.min(x0, lay.cols - 8)); x1 = Math.min(lay.cols, x0 + 8); }
  if (y1 - y0 < 6) { y0 = Math.max(0, Math.min(y0, lay.rows - 6)); y1 = Math.min(lay.rows, y0 + 6); }
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}
// Affichage normal : cadre calculé sur le contenu. Éditeur : MÊME cadre (donc même échelle), figé pendant l'édition
// pour que le plan ne se redimensionne pas quand on déplace un élément ; il s'agrandit seulement via « Zone visible ».
function planBox(lay, edit) {
  if (!edit) return contentBox(lay);
  if (!S.frame) S.frame = contentBox(lay);
  const its = lay.rooms.flatMap((r) => r.items), f = S.frame;
  if (its.length) { // le cadre englobe toujours tout ce qui est placé (import, restauration…)
    const x1 = Math.max(f.x0 + f.w, ...its.map((i) => i.x + i.w)), y1 = Math.max(f.y0 + f.h, ...its.map((i) => i.y + i.h));
    f.x0 = Math.min(f.x0, ...its.map((i) => i.x)); f.y0 = Math.min(f.y0, ...its.map((i) => i.y)); f.w = x1 - f.x0; f.h = y1 - f.y0;
  }
  return f;
}
function adjustFrame(f, lay, horiz, grow) {
  const its = lay.rooms.flatMap((r) => r.items);
  const lo = (k) => (its.length ? Math.min(...its.map((i) => i[k])) : 0), hi = (k, s) => (its.length ? Math.max(...its.map((i) => i[k] + i[s])) : 0);
  const [a, s, mn, mx, minSize] = horiz ? ['x0', 'w', lo('x'), hi('x', 'w'), 8] : ['y0', 'h', lo('y'), hi('y', 'h'), 6];
  if (grow) { if (f[a] + f[s] + 2 <= 60) f[s] += 2; else if (f[a] >= 2) { f[a] -= 2; f[s] += 2; } }
  else if (f[s] - 2 >= minSize) { if (f[a] + f[s] - 2 >= mx) f[s] -= 2; else if (f[a] + 2 <= mn) { f[a] += 2; f[s] -= 2; } }
  if (horiz) lay.cols = Math.max(lay.cols, f.x0 + f.w); else lay.rows = Math.max(lay.rows, f.y0 + f.h);
}
const clampIn = (f, it, x, y) => [Math.min(f.x0 + f.w - it.w, Math.max(f.x0, x)), Math.min(f.y0 + f.h - it.h, Math.max(f.y0, y))];
const itemStyle = (it, b) => `left:${(it.x - b.x0) / b.w * 100}%;top:${(it.y - b.y0) / b.h * 100}%;width:${it.w / b.w * 100}%;height:${it.h / b.h * 100}%`;
function itemHTML(it, bx) {
  const lay = curLayout();
  const rs = isBook(it) ? tableRes(it.number) : [];
  const first = rs[0];
  const cls = ['it', it.type === 'billard' ? 'billard' : '', it.type === 'bar' ? 'bar bar-' + (it.side || 't') : '', it.type === 'stool' ? 'stool' : '', it.shape === 'round' ? 'round' : '', rs.length ? (rs.every((r) => statusOf(r) === 'seated') ? 'here' : 'busy') : '', S.edit && S.sel === it.id ? 'sel' : '', (S.hl || []).includes(it.number) ? 'hl' : ''].join(' ');
  const sub = S.edit ? (it.type === 'table' && it.seats ? `<small>${it.seats} pl.</small>` : '') : first && it.type !== 'stool' ? `<small>${fmtT(first.time)}</small><small>${first.covers}p${rs.length > 1 ? ' +' + (rs.length - 1) : ''}</small>` : '';
  return `<div class="${cls}" data-id="${it.id}" data-num="${esc(it.number)}" style="${itemStyle(it, bx)}">${chairsHTML(it)}<span>${esc(it.number)}</span>${sub}</div>`;
}

// Nombre de personnes en petites icônes (une icône par personne, au-delà de 6 : une icône et « ×N »)
const peopleHTML = (n) => `<span class="ppl" role="img" aria-label="${n} personne${n > 1 ? 's' : ''}" title="${n} personne${n > 1 ? 's' : ''}">${n <= 6 ? ic('user', 14).repeat(n) : `${ic('user', 14)}<b>×${n}</b>`}</span>`;
function cardHTML(r) {
  const st = statusOf(r);
  const tel = String(r.phone || '').replace(/[^\d+]/g, '');
  const tables = r.tables.length ? `<span class="pill" title="Table${r.tables.length > 1 ? 's' : ''} ${r.tables.map(esc).join(', ')}">Table ${esc(r.tables[0])}${r.tables.length > 1 ? ' +' + (r.tables.length - 1) : ''}</span>` : '';
  const phone = r.phone ? (tel ? `<a class="pill phone" href="tel:${tel}" aria-label="Appeler ${esc(r.phone)}">${ic('phone', 13)}<span class="ptx">${esc(r.phone)}</span></a>` : `<span class="pill">${esc(r.phone)}</span>`) : '';
  return `<div class="card rc ${st === 'seated' ? 'here' : ''} ${st === 'finished' ? 'fin' : ''}" data-res="${r.id}"><div class="t">${fmtT(r.time)}</div>
    <div class="rcmid"><div class="rc1"><b class="rcn">${esc(r.name) || '—'}</b>${peopleHTML(r.covers)}${tables || phone ? `<span class="rcsub">${tables}${phone}</span>` : ''}</div>${r.notes ? `<div class="rcnote">${esc(r.notes)}</div>` : ''}</div>${st === 'seated' ? ic('checkc', 18) : st === 'finished' ? ic('flag', 18) : ''}</div>`;
}

// ---------- Vue Liste ----------
function rowHTML(r, k) {
  let extra = '', time = fmtT(r.time);
  if (k === 'res' && isToday()) { const late = nowMin() - mins(r.time); if (late > 0) extra = `<span class="late">+${fmtDur(late)}</span>`; }
  if (k === 'seated' && r.seated_at) { time = fmtT(clock(r.seated_at)); extra = `<span class="dur">${fmtDur(Math.max(0, Math.round((Date.now() - r.seated_at) / 60000)))}</span>`; }
  if (k === 'finished' && r.seated_at) { time = fmtT(clock(r.seated_at)); if (r.finished_at) extra = `<span class="dur">${fmtDur(Math.max(0, Math.round((r.finished_at - r.seated_at) / 60000)))}</span>`; }
  const act = k === 'res' ? ['seated', 'Installer', 'armchair'] : k === 'seated' ? ['finished', 'Terminer', 'flag'] : ['seated', 'Rouvrir', 'undo'];
  const tb = r.tables.length ? esc(r.tables[0]) + (r.tables.length > 1 ? `<small>+${r.tables.length - 1}</small>` : '') : '—';
  return `<div class="lrow ${k}" data-res="${r.id}">${can('status') ? `<button class="lact" data-st="${r.id}:${act[0]}" aria-label="${act[1]}">${ic(act[2], 20)}<span>${act[1]}</span></button>` : ''}
    <div class="lmid"><div class="l1"><b class="cv">${r.covers}</b><span>${time}</span>${extra}</div><div class="l2">${esc(r.name) || '—'}</div>${r.notes ? `<div class="l3">${esc(r.notes)}</div>` : ''}</div>
    <div class="lbadge">${tb}</div></div>`;
}
function listHTML() {
  const L = svcRes();
  const by = {
    res: L.filter((r) => statusOf(r) === 'booked').sort((a, b) => mins(a.time) - mins(b.time)),
    seated: L.filter((r) => statusOf(r) === 'seated').sort((a, b) => (a.seated_at || 0) - (b.seated_at || 0)),
    finished: L.filter((r) => statusOf(r) === 'finished').sort((a, b) => (a.seated_at || 0) - (b.seated_at || 0)),
  };
  const defs = [['res', 'Réservations', 'par heure prévue'], ['seated', 'Installés', 'par heure d’installation'], ['finished', 'Terminés', 'par heure d’installation']];
  return `<div class="lseg">${defs.map(([k, n]) => `<button class="tab ${S.listTab === k ? 'on' : ''}" data-lt="${k}">${n} <span class="cnt">${by[k].length}</span></button>`).join('')}</div>
  <div class="lcols">${defs.map(([k, n, sub]) => `<section class="lcol ${S.listTab === k ? 'act' : ''}"><div class="lhead"><div class="grow"><b>${n}</b><div class="lsub">${sub}</div></div>
    <span class="lcnt">${ic('users', 16)} ${by[k].length}</span><span class="lcnt">${ic('user', 16)} ${by[k].reduce((a, r) => a + r.covers, 0)}</span></div>
    <div class="lbody">${by[k].map((r) => rowHTML(r, k)).join('') || '<div class="mut lempty">Aucune réservation</div>'}</div></section>`).join('')}</div>`;
}

// ---------- Vue Timeline ----------
const TL = { midi: [11 * 60 + 30, 16 * 60], soir: [17 * 60 + 30, 24 * 60], pxm: 1.35, dur: 90 };
function timelineHTML() {
  const [t0, t1] = TL[S.svc], W = Math.round((t1 - t0) * TL.pxm), P = TL.pxm;
  const L = svcRes();
  const firstH = Math.ceil(t0 / 60) * 60;
  const bg = `background-image:linear-gradient(90deg,var(--line2) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:${60 * P}px 100%,${15 * P}px 100%;background-position:${(firstH - t0) * P}px 0,${(firstH - t0) * P}px 0`;
  const now = isToday() && nowMin() >= t0 && nowMin() <= t1 ? `<i class="tlnow" style="left:${(nowMin() - t0) * P}px"></i>` : '';
  const block = (r) => {
    const st = statusOf(r);
    let dur = TL.dur;
    if (st === 'finished' && r.seated_at && r.finished_at) dur = Math.max(30, Math.round((r.finished_at - r.seated_at) / 60000));
    const left = Math.max(0, (mins(r.time) - t0) * P);
    return `<div class="tlb ${st}" data-res="${r.id}" style="left:${left}px;width:${Math.max(40, dur * P)}px"><b>${esc(r.name) || '—'}</b><i>${r.covers}</i></div>`;
  };
  const row = (label, sub, num, rs) => `<div class="tlrow"><div class="tlname"><b>${esc(label)}</b><span>${sub || ''}</span></div><div class="tltrack" data-tbl="${esc(num ?? '')}" style="width:${W}px;${bg}">${rs.map(block).join('')}${now}</div></div>`;
  const hours = []; for (let m = firstH; m <= t1; m += 60) hours.push(m);
  let rows = '';
  const un = L.filter((r) => !r.tables.length);
  if (un.length) rows += `<div class="tlgroup">Sans table</div>` + row('—', '', '', un);
  const nat = (a, b) => String(a.number).localeCompare(String(b.number), 'fr', { numeric: true });
  for (const rm of S.layout.rooms) {
    const its = rm.items.filter(isBook).sort(nat);
    if (!its.length) continue;
    rows += `<div class="tlgroup">${esc(rm.name)}</div>` + its.map((it) => row(it.number, it.seats || '', it.number, L.filter((r) => r.tables.includes(it.number)))).join('');
  }
  const covers = L.reduce((a, r) => a + r.covers, 0);
  return `<div class="tlwrap" data-t0="${t0}"><div class="tlinner" style="width:${62 + W}px">
    <div class="tlrow tlhead"><div class="tlname">Table</div><div class="tltrack" style="width:${W}px">${hours.map((m) => `<span class="tlh" style="left:${(m - t0) * P}px">${pad((m / 60) % 24)}h</span>`).join('')}${now ? `<i class="tlnow" style="left:${(nowMin() - t0) * P}px"></i>` : ''}</div></div>${rows}</div></div>
  <div class="tlfoot row" style="flex-wrap:nowrap;gap:8px"><b class="grow sumtxt">${L.length} résa · ${covers} couv.</b>${quickMini()}</div>`;
}

function editorHTML(room) {
  const lay = S.draft, fr = planBox(lay, true);
  const it = room.items.find((i) => i.id === S.sel);
  return `<div class="edpanel">
    <div class="edrow"><button class="btn sm grow" id="eCancel">${ic('x', 16)} Annuler</button><button class="btn sm pri grow" id="eSave">${ic('check', 16)} Enregistrer</button></div>
    <div class="edrow addrow"><button class="btn sm grow" id="eAddT">${ic('plus', 14)} Table</button><button class="btn sm grow" id="eAddD">${ic('plus', 14)} Double</button><button class="btn sm grow" id="eAddO">${ic('plus', 14)} Ronde</button><button class="btn sm grow" id="eAddS">${ic('plus', 14)} Tabouret</button><button class="btn sm grow" id="eAddR">${ic('plus', 14)} Rect.</button><button class="btn sm grow" id="eAddB">${ic('plus', 14)} Bar</button></div>
    <div class="edsel ${it ? '' : 'none'}">${it ? `
      <div class="edrow"><label class="inl">N°<input id="iNum" value="${esc(it.number)}" style="width:66px"></label>
        ${it.type === 'table' ? `<label class="inl">Places<input id="iSeats" type="number" min="1" max="18" value="${it.seats || ''}" style="width:56px"></label>` : ''}
        ${it.type === 'table' ? `<button class="btn sm" id="iShape">${it.shape === 'round' ? 'Rond' : 'Carré'}</button>` : ''}<button class="btn sm" id="iRot" aria-label="Pivoter" title="Pivoter">${ic('rotate', 16)}</button><span class="grow"></span><button class="btn sm danger" id="iDel" aria-label="Supprimer">${ic('trash', 18)}</button></div>
      <div class="edrow"><span class="step">Largeur <button class="btn sm" data-sz="w-">${ic('minus', 16)}</button><b>${it.w}</b><button class="btn sm" data-sz="w+">${ic('plus', 16)}</button></span>
        <span class="step">Hauteur <button class="btn sm" data-sz="h-">${ic('minus', 16)}</button><b>${it.h}</b><button class="btn sm" data-sz="h+">${ic('plus', 16)}</button></span></div>`
      : '<span class="mut">Touchez un élément pour le modifier, glissez-le pour le déplacer.</span>'}</div>
    <details class="more" ${S.more ? 'open' : ''}><summary>Plus d’options</summary>
      <div class="edrow"><label class="inl grow">Pièce<input id="rName" value="${esc(room.name)}"></label></div>
      <div class="edrow"><span class="step">Zone visible, largeur <button class="btn sm" data-g="c-">${ic('minus', 16)}</button><b>${fr.w}</b><button class="btn sm" data-g="c+">${ic('plus', 16)}</button></span>
        <span class="step">hauteur <button class="btn sm" data-g="r-">${ic('minus', 16)}</button><b>${fr.h}</b><button class="btn sm" data-g="r+">${ic('plus', 16)}</button></span></div>
      <div class="edrow"><button class="btn sm grow" id="eHist">${ic('history', 16)} Versions</button><button class="btn sm grow" id="eExp">${ic('download', 16)} Export</button><button class="btn sm grow" id="eImp">${ic('upload', 16)} Import</button><input type="file" id="eFile" accept=".json" hidden></div>
    </details></div>`;
}

// ---------- events ----------
function bind() {
  $('#bSettings').onclick = settingsModal;
  $('#bMenu').onclick = openDrawer;
  document.querySelectorAll('[data-lt]').forEach((b) => (b.onclick = () => { S.listTab = b.dataset.lt; render(); }));
  document.querySelectorAll('[data-st]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const [id, st] = b.dataset.st.split(':'); setStatus(+id, st); }));
  document.querySelectorAll('.tltrack[data-tbl]').forEach((tr) => (tr.onclick = (e) => {
    if (e.target.closest('.tlb')) return;
    if (!can('create')) return;
    const sl = slots(S.svc), m = TL[S.svc][0] + (e.clientX - tr.getBoundingClientRect().left) / TL.pxm;
    const t = sl.reduce((a, b) => (Math.abs(mins(b) - m) < Math.abs(mins(a) - m) ? b : a));
    resModal({ time: t, tables: tr.dataset.tbl ? [tr.dataset.tbl] : [] });
  }));
  if ($('#bEdit')) $('#bEdit').onclick = () => { if (S.edit) return; S.edit = true; S.draft = JSON.parse(JSON.stringify(S.layout)); S.frame = null; S.sel = null; render(); };
  document.querySelectorAll('[data-sp]').forEach((b) => (b.onclick = () => { S.stat.period = b.dataset.sp; S.stat.rows = []; loadStats(); }));
  if ($('#stPrev')) { $('#stPrev').onclick = () => { S.stat.anchor = shiftAnchor(S.stat.period, S.stat.anchor, -1); S.stat.rows = []; loadStats(); }; $('#stNext').onclick = () => { S.stat.anchor = shiftAnchor(S.stat.period, S.stat.anchor, 1); S.stat.rows = []; loadStats(); }; $('#stRef').onclick = () => loadStats(true); }
  const go = (n) => { S.date = iso(new Date(parseISO(S.date).getTime() + n * 864e5 + 36e5)); load(); };
  if ($('#bPrev')) {
    $('#bPrev').onclick = () => go(-1); $('#bNext').onclick = () => go(1);
    $('#bToday').onclick = () => { S.date = iso(new Date()); load(); };
    $('#dDate').onchange = (e) => { if (e.target.value) { S.date = e.target.value; load(); } };
  }
  document.querySelectorAll('[data-svc]').forEach((b) => (b.onclick = () => { S.svc = b.dataset.svc; render(); }));
  document.querySelectorAll('[data-room]').forEach((b) => (b.onclick = () => { S.room = +b.dataset.room; S.sel = null; render(); }));
  document.querySelectorAll('[data-res]').forEach((b) => (b.onclick = (e) => { if (e.target.closest && e.target.closest('a.phone')) return; if (can('edit')) resModal(S.res.find((r) => r.id == b.dataset.res)); }));
  if ($('#quick')) {
    const q = () => { const v = $('#quick').value.trim(); quickEntry(v); };
    $('#bQuick').onclick = q; $('#quick').onkeydown = (e) => e.key === 'Enter' && q();
  }
  if (!S.edit && S.view === 'plan' && S.layout && $('.plan-scroll')) {
    const order = S.layout.rooms.map((_, i) => i).reverse(); // même ordre que les boutons (Véranda, Bistrot)
    roomSwipe($('.plan-scroll'), (dir) => { const p = order.indexOf(S.room) + dir; if (p >= 0 && p < order.length) { S.room = order[p]; S.sel = null; render(); } });
  }
  if (S.edit) return bindEditor();
  document.querySelectorAll('.it').forEach((el) => {
    const it = curLayout().rooms[S.room].items.find((i) => i.id == el.dataset.id);
    if (isBook(it)) el.onclick = () => tableModal(it);
  });
}
function bindEditor() {
  const room = S.draft.rooms[S.room], plan = $('#plan');
  $('#eExp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S.draft, null, 1)], { type: 'application/json' })); a.download = 'plan-' + iso(new Date()) + '.json'; a.click(); };
  $('#eImp').onclick = () => $('#eFile').click();
  $('#eFile').onchange = async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j.rooms || !j.cols) throw 0; S.draft = j; S.frame = null; S.room = 0; S.sel = null; render(); toast('Plan importé : pensez à enregistrer'); } catch { toast('Fichier invalide'); } };
  $('#eHist').onclick = async () => {
    const { versions } = await api('/layout/versions');
    const m = modal(`<h2>Versions précédentes</h2><p class="mut">Une version est sauvegardée à chaque enregistrement du plan.</p>${versions.map((v) => `<div class="card" style="margin-bottom:6px"><div class="grow">${new Date(v.created).toLocaleString('fr-FR')} <span class="mut">${esc(v.by)}</span></div><button class="btn sm" data-v="${v.id}">Restaurer</button></div>`).join('') || '<div class="mut">Aucune version.</div>'}<button class="btn" id="vX" style="width:100%;margin-top:8px">Fermer</button>`);
    $('#vX').onclick = closeModal;
    m.querySelectorAll('[data-v]').forEach((b) => (b.onclick = async () => { if (!confirm('Restaurer cette version du plan ?')) return; await api('/layout/versions', 'POST', { id: +b.dataset.v }); closeModal(); S.edit = false; S.draft = null; toast('Plan restauré'); load(); }));
  };
  document.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { adjustFrame(planBox(S.draft, true), S.draft, b.dataset.g[0] === 'c', b.dataset.g[1] === '+'); render(); }));
  const mo = document.querySelector('details.more'); if (mo) mo.ontoggle = () => (S.more = mo.open);
  $('#rName').oninput = (e) => (room.name = e.target.value);
  $('#eCancel').onclick = () => { S.edit = false; S.draft = null; render(); };
  $('#eSave').onclick = async () => {
    const nums = S.draft.rooms.flatMap((r) => r.items.filter((i) => i.type !== 'billard' && i.type !== 'bar').map((i) => i.number));
    const dup = nums.find((n, i) => nums.indexOf(n) !== i);
    if (dup) return toast('Numéro de table en double : ' + dup);
    try { await api('/layout', 'PUT', { layout: S.draft }); S.edit = false; S.draft = null; toast('Plan enregistré'); load(); } catch (e) { toast(e.message); }
  };
  const nextNum = () => { const all = S.draft.rooms.flatMap((r) => r.items.map((i) => +i.number)).filter((n) => n > 0); return String(Math.max(0, ...all) + 1); };
  const nid = () => Math.max(0, ...S.draft.rooms.flatMap((r) => r.items.map((i) => i.id))) + 1;
  const add = (o) => {
    const f = planBox(S.draft, true), cx = f.x0 + (f.w - o.w) / 2, cy = f.y0 + (f.h - o.h) / 2;
    const free = (x, y) => !room.items.some((i) => x < i.x + i.w && x + o.w > i.x && y < i.y + i.h && y + o.h > i.y);
    const spots = [];
    for (let y = f.y0; y <= f.y0 + f.h - o.h; y++) for (let x = f.x0; x <= f.x0 + f.w - o.w; x++) spots.push([x, y, (x - cx) ** 2 + (y - cy) ** 2]);
    spots.sort((a, b) => a[2] - b[2]);
    const [x, y] = (spots.find((s) => free(s[0], s[1])) || spots[0] || [f.x0, f.y0]);
    const it = { id: nid(), x, y, ...o }; room.items.push(it); S.sel = it.id; render();
  };
  const nextStool = () => { const ns = S.draft.rooms.flatMap((r) => r.items.map((i) => /^b\d+$/i.test(i.number) ? +i.number.slice(1) : 0)); return 'b' + (Math.max(0, ...ns) + 1); };
  $('#eAddT').onclick = () => add({ type: 'table', number: nextNum(), w: 2, h: 2, seats: 4 });
  $('#eAddD').onclick = () => add({ type: 'table', number: nextNum(), w: 4, h: 2, seats: 8 });
  $('#eAddO').onclick = () => add({ type: 'table', shape: 'round', number: nextNum(), w: 3, h: 3, seats: 6 });
  $('#eAddS').onclick = () => add({ type: 'stool', number: nextStool(), w: 1, h: 1, seats: 1 });
  $('#eAddR').onclick = () => add({ type: 'billard', number: 'Billard', w: 6, h: 4 });
  $('#eAddB').onclick = () => add({ type: 'bar', number: 'Bar', w: 10, h: 2, side: 't' });
  const it = room.items.find((i) => i.id === S.sel);
  if (it) {
    $('#iNum').oninput = (e) => { it.number = e.target.value; plan.querySelector(`[data-id="${it.id}"] span`).textContent = it.number; };
    if ($('#iSeats')) $('#iSeats').oninput = (e) => (it.seats = Math.min(18, Math.max(1, +e.target.value || 0)) || undefined);
    if ($('#iShape')) $('#iShape').onclick = () => { it.shape = it.shape === 'round' ? undefined : 'round'; render(); };
    $('#iRot').onclick = () => { if (it.type === 'bar') it.side = { t: 'r', r: 'b', b: 'l', l: 't' }[it.side || 't']; [it.w, it.h] = [it.h, it.w]; [it.x, it.y] = clampIn(planBox(S.draft, true), it, it.x, it.y); render(); };
    $('#iDel').onclick = () => { room.items = room.items.filter((i) => i !== it); S.sel = null; render(); };
    document.querySelectorAll('[data-sz]').forEach((b) => (b.onclick = () => {
      const f = planBox(S.draft, true), [k, s] = [b.dataset.sz[0], b.dataset.sz[1]], max = k === 'w' ? f.w : f.h;
      it[k] = Math.min(max, Math.max(1, it[k] + (s === '+' ? 1 : -1))); [it.x, it.y] = clampIn(f, it, it.x, it.y); render();
    }));
  }
  plan.querySelectorAll('.it').forEach((el) => {
    const m = room.items.find((i) => i.id == el.dataset.id);
    el.onpointerdown = (ev) => {
      ev.preventDefault(); el.setPointerCapture(ev.pointerId);
      const f = planBox(S.draft, true), r = plan.getBoundingClientRect(), cw = r.width / f.w, ch = r.height / f.h;
      const sx = ev.clientX, sy = ev.clientY, ox = m.x, oy = m.y; let moved = false;
      el.onpointermove = (e) => {
        const [nx, ny] = clampIn(f, m, ox + Math.round((e.clientX - sx) / cw), oy + Math.round((e.clientY - sy) / ch));
        if (nx !== m.x || ny !== m.y) { moved = true; m.x = nx; m.y = ny; el.style.left = (nx - f.x0) / f.w * 100 + '%'; el.style.top = (ny - f.y0) / f.h * 100 + '%'; }
      };
      el.onpointerup = () => { el.onpointermove = el.onpointerup = null; if (!moved || S.sel !== m.id) { S.sel = m.id; render(); } };
    };
  });
}

// ---------- modals ----------
function modal(html) {
  const o = $('#overlay'); o.hidden = false;
  o.innerHTML = `<div class="modal">${html}</div>`;
  o.onclick = (e) => { if (e.target === o) closeModal(); };
  return o.firstChild;
}
// Met en évidence sur le plan la ou les tables concernées par la fenêtre ouverte
function setHL(nums) {
  S.hl = nums || [];
  document.querySelectorAll('#app .plan .it').forEach((el) => el.classList.toggle('hl', S.hl.includes(el.dataset.num)));
  $('#overlay').classList.toggle('hl', S.hl.length > 0 && !$('#overlay').hidden);
}
// seconde fenêtre, affichée par-dessus la première (ex. paramètres)
function modal2(html) {
  const o = $('#overlay2'); o.hidden = false;
  o.innerHTML = `<div class="modal">${html}</div>`;
  o.onclick = (e) => { if (e.target === o) closeModal2(); };
  return o.firstChild;
}
function closeModal2() { const o = $('#overlay2'); o.hidden = true; o.innerHTML = ''; }
function pwModal() {
  const m = modal2(`<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Changer de mot de passe</h2><button class="btn sm" id="pX" aria-label="Fermer">${ic('x')}</button></div>
    <label>Mot de passe actuel</label><input id="pO" type="password" autocomplete="current-password">
    <label>Nouveau mot de passe (6 caractères minimum)</label><input id="pN" type="password" autocomplete="new-password">
    <label>Confirmer le nouveau mot de passe</label><input id="pC" type="password" autocomplete="new-password">
    <div class="err" id="pE"></div>
    <div class="row" style="margin-top:12px"><button class="btn pri grow" id="pS">Enregistrer</button><button class="btn" id="pA">Annuler</button></div>`);
  $('#pX').onclick = $('#pA').onclick = closeModal2;
  $('#pS').onclick = async () => {
    if ($('#pN').value !== $('#pC').value) return ($('#pE').textContent = 'Les deux mots de passe sont différents');
    try { await api('/password', 'PUT', { old: $('#pO').value, new: $('#pN').value }); closeModal2(); toast('Mot de passe changé'); }
    catch (e) { $('#pE').textContent = e.message; }
  };
  $('#pO').focus();
}
function closeModal() { closeModal2(); $('#overlay').hidden = true; $('#overlay').innerHTML = ''; setHL([]); }

function authModal() { onUnauth(); }

// ---------- Droits (cases à cocher) ----------
const PERM_DEFS = [
  ['Ce que la personne peut voir', [['view_plan', 'Plan de salle'], ['view_list', 'Liste des réservations'], ['view_timeline', 'Timeline'], ['view_stats', 'Statistiques'], ['view_phones', 'Numéros de téléphone des clients']]],
  ['Ce que la personne peut faire', [['create', 'Créer des réservations'], ['edit', 'Modifier les réservations'], ['status', 'Installer / terminer un client'], ['delete', 'Supprimer des réservations']]],
];
const PRESETS = [
  ['Hôte(sse)', { view_plan: 1, view_list: 1, view_timeline: 1, view_phones: 1, create: 1, edit: 1, status: 1 }],
  ['Serveur', { view_plan: 1, view_list: 1, view_timeline: 1, status: 1 }],
  ['Lecture seule', { view_plan: 1, view_list: 1, view_timeline: 1 }],
  ['Plan seul', { view_plan: 1 }],
];
const permsHTML = (p) => PRESETS.length ? `<div class="chips" style="margin:2px 0 6px">${PRESETS.map(([n], i) => `<button type="button" class="chip" data-pre="${i}">${n}</button>`).join('')}</div>` +
  PERM_DEFS.map(([g, list]) => `<div class="pgroup">${g}</div>${list.map(([k, n]) => `<label class="perm"><input type="checkbox" data-pk="${k}" ${p[k] ? 'checked' : ''}><span>${n}</span></label>`).join('')}`).join('') : '';
const readPerms = (root) => Object.fromEntries([...root.querySelectorAll('[data-pk]')].map((i) => [i.dataset.pk, i.checked]));
const bindPresets = (root) => root.querySelectorAll('[data-pre]').forEach((b) => (b.onclick = () => { const p = PRESETS[+b.dataset.pre][1]; root.querySelectorAll('[data-pk]').forEach((i) => (i.checked = !!p[i.dataset.pk])); }));
const genPw = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; return Array.from({ length: 8 }, () => a[Math.floor(Math.random() * a.length)]).join(''); };

function createUserModal() {
  const m = modal(`<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Nouveau compte</h2><button class="btn sm" id="cX" aria-label="Fermer">${ic('x')}</button></div>
    <label>Identifiant</label><input id="cU" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="ex. marie">
    <label>Mot de passe provisoire</label><div class="row" style="flex-wrap:nowrap"><input id="cP" value="${genPw()}" autocomplete="off" autocapitalize="none" style="flex:1"><button class="btn sm" id="cG" type="button" title="Générer">${ic('refresh', 18)}</button></div>
    <p class="mut" style="font-size:.78rem;margin:4px 0 0">La personne devra choisir son propre mot de passe à sa première connexion. Notez celui-ci pour le lui donner.</p>
    <label class="perm" style="margin-top:12px"><input type="checkbox" id="cA"><span><b>Administrateur</b> : tous les droits, gère le plan et les comptes</span></label>
    <div id="cPerms">${permsHTML(PRESETS[0][1])}</div><div class="err" id="cE"></div>
    <div class="row" style="margin-top:12px"><button class="btn pri grow" id="cS">Créer le compte</button></div>`);
  bindPresets(m);
  $('#cX').onclick = () => settingsModal();
  $('#cG').onclick = () => ($('#cP').value = genPw());
  $('#cA').onchange = () => ($('#cPerms').style.display = $('#cA').checked ? 'none' : '');
  $('#cS').onclick = async () => {
    try { await api('/users', 'POST', { username: $('#cU').value, password: $('#cP').value, role: $('#cA').checked ? 'admin' : 'user', perms: readPerms(m) }); toast('Compte créé'); settingsModal(); }
    catch (e) { $('#cE').textContent = e.message; }
  };
}
function rightsModal(u) {
  const m = modal(`<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Droits de ${esc(u.username)}</h2><button class="btn sm" id="rtX" aria-label="Fermer">${ic('x')}</button></div>
    ${u.role === 'admin' ? '<p class="mut">Cette personne est administrateur : elle a tous les droits. Utilisez « Retirer admin » pour lui donner des droits limités.</p>' : permsHTML(u.perms)}
    <div class="err" id="rtE"></div><div class="row" style="margin-top:12px">${u.role === 'admin' ? '' : '<button class="btn pri grow" id="rtS">Enregistrer</button>'}<button class="btn" id="rtB">Retour</button></div>`);
  bindPresets(m);
  $('#rtX').onclick = $('#rtB').onclick = () => settingsModal();
  if ($('#rtS')) $('#rtS').onclick = async () => { try { await api('/users/' + u.id, 'PUT', { perms: readPerms(m) }); toast('Droits enregistrés'); settingsModal(); } catch (e) { $('#rtE').textContent = e.message; } };
}

async function settingsModal() {
  let users = [];
  if (isAdmin()) { try { users = (await api('/users')).users; } catch { /* ignoré */ } }
  const role = (r) => `<span class="role ${r === 'admin' ? 'adm' : ''}">${r === 'admin' ? 'Admin' : 'Utilisateur'}</span>`;
  const account = `<div class="sect acct"><div class="row" style="flex-wrap:nowrap;gap:8px"><div class="grow" style="min-width:0"><span class="mut" style="font-size:.85rem">Connecté en tant que</span> <b>${esc(S.me.username)}</b> ${role(S.me.role)}</div><button class="btn sm danger" id="pL">Déconnexion</button></div>
      <button type="button" class="linkbtn" id="pwOpen">Changer de mot de passe</button></div>`;
  const admin = isAdmin() ? `<h3>Restaurant</h3><div class="sect"><label style="margin-top:0">Nom affiché dans l’application</label>
      <div class="row" style="flex-wrap:nowrap"><input id="sN" value="${esc(S.name)}" style="flex:1"><button class="btn" id="sS">Enregistrer</button></div></div>
    <h3>Équipe et accès</h3><div class="sect"><p class="mut" style="margin:0 0 8px;font-size:.85rem">Personne ne peut créer de compte soi-même : c’est vous qui ajoutez chaque personne et qui cochez ce qu’elle a le droit de voir et de faire.</p>
      ${users.map((u) => `<div class="urow"><div class="uhead"><span class="uav">${esc((u.username[0] || '?').toUpperCase())}</span><b class="grow">${esc(u.username)}${u.username === S.me.username ? ' <span class="mut" style="font-weight:400">(vous)</span>' : ''}</b>${role(u.role)}</div>
        ${u.role === 'admin' ? '' : `<div class="mut" style="font-size:.78rem;margin-top:4px">${Object.values(u.perms || {}).filter(Boolean).length} droit(s) activé(s)</div>`}
        ${u.username === S.me.username ? '' : `<div class="uact">${u.role === 'admin' ? '' : `<button class="btn sm" data-rights="${u.id}">Droits</button>`}<button class="btn sm" data-role="${u.id}:${u.role === 'admin' ? 'user' : 'admin'}">${u.role === 'admin' ? 'Retirer admin' : 'Rendre admin'}</button><button class="btn sm" data-pw="${u.id}">Mot de passe</button><button class="btn sm danger" data-del="${u.id}" aria-label="Supprimer le compte">${ic("trash", 16)}</button></div>`}</div>`).join('')}<button class="btn" id="uAdd" style="width:100%;margin-top:10px">${ic('plus', 16)} Ajouter un compte</button></div>` : '';
  const m = modal(`<div class="row"><h2 class="grow">Paramètres</h2><button class="btn sm" id="xC" aria-label="Fermer">${ic('x')}</button></div>
    <h3>Compte</h3>${account}<h3>Affichage</h3><div class="sect" style="padding-top:0">${themeHTML()}</div>${admin}`);
  bindTheme(m);
  $('#xC').onclick = closeModal;
  $('#pL').onclick = async () => { await api('/logout', 'POST'); closeModal(); load(); };
  $('#pwOpen').onclick = pwModal;
  if ($('#sS')) $('#sS').onclick = async () => { await api('/settings', 'PUT', { name: $('#sN').value }); toast('Nom enregistré'); load(); };
  if ($('#uAdd')) $('#uAdd').onclick = createUserModal;
  m.querySelectorAll('[data-rights]').forEach((b) => (b.onclick = () => rightsModal(users.find((x) => x.id == b.dataset.rights))));
  m.querySelectorAll('[data-role]').forEach((b) => (b.onclick = async () => { const [id, role] = b.dataset.role.split(':'); await api('/users/' + id, 'PUT', { role }); settingsModal(); }));
  m.querySelectorAll('[data-pw]').forEach((b) => (b.onclick = async () => { const p = prompt('Nouveau mot de passe provisoire (6 caractères min.). La personne devra le changer à sa prochaine connexion.'); if (p) { try { await api('/users/' + b.dataset.pw, 'PUT', { password: p }); toast('Mot de passe changé'); } catch (e) { toast(e.message); } } }));
  m.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => { if (confirm('Supprimer ce compte ?')) { await api('/users/' + b.dataset.del, 'DELETE'); settingsModal(); } }));
}

function tableModal(it) {
  const rs = tableRes(it.number);
  // actions adaptées à l'état de chaque réservation de la table
  const acts = (r) => {
    const st = statusOf(r), b = [];
    if (can('status')) b.push(st === 'booked' ? `<button class="btn pri grow" data-st="${r.id}:seated">${ic('armchair', 18)} Installer</button>` : `<button class="btn pri grow" data-st="${r.id}:finished">${ic('flag', 18)} Terminer</button>`);
    if (can('edit')) b.push(`<button class="btn grow" data-edit="${r.id}">${ic('pencil', 16)} Modifier</button>`);
    return b.length ? `<div class="row" style="flex-wrap:nowrap;margin:6px 0 12px;gap:8px">${b.join('')}</div>` : '';
  };
  const label = (r) => (statusOf(r) === 'seated' ? 'Clients installés' : 'Réservée');
  const m = modal(`<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Table ${esc(it.number)}</h2><button class="btn sm" id="tX" aria-label="Fermer">${ic('x')}</button></div>
    <p class="mut" style="margin:0 0 8px">${it.seats ? it.seats + ' places · ' : ''}${S.svc === 'midi' ? 'Midi' : 'Soir'}${rs.length ? '' : ' · Libre'}</p>
    ${rs.map((r) => `<div class="mut" style="font-size:.78rem;margin:6px 2px 2px">${label(r)}</div>${cardHTML(r)}${acts(r)}`).join('')}
    ${can('create') ? `<div class="row" style="margin-top:8px"><button class="btn ${rs.length ? '' : 'pri'} grow" id="tNew">${ic('plus')} ${rs.length ? 'Autre réservation sur cette table' : 'Réserver cette table'}</button></div>` : ''}
    ${rs.length || can('create') ? '' : '<div class="mut">Table libre pour ce service.</div>'}`);
  m.querySelectorAll('[data-res]').forEach((b) => (b.onclick = (e) => { if (e.target.closest && e.target.closest('a.phone')) return; if (can('edit')) resModal(S.res.find((r) => r.id == b.dataset.res)); }));
  m.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => resModal(S.res.find((r) => r.id == b.dataset.edit))));
  m.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { const [id, st] = b.dataset.st.split(':'); closeModal(); setStatus(+id, st); }));
  setHL([it.number]);
  $('#tX').onclick = closeModal;
  if ($('#tNew')) $('#tNew').onclick = () => resModal({ tables: [it.number] });
}

function allTables() { return S.layout.rooms.flatMap((r) => r.items.filter(isBook).map((i) => ({ ...i, room: r.name }))); }
function busyAt(num, time, exceptId) { return svcRes().some((r) => r.id !== exceptId && statusOf(r) !== 'finished' && r.tables.includes(num) && Math.abs(mins(r.time) - mins(time)) < 105); }
function suggestTable(covers, time, exceptId) {
  const free = allTables().filter((t) => !busyAt(t.number, time, exceptId));
  const fit = free.filter((t) => (t.seats || 4) >= covers).sort((a, b) => (a.seats || 4) - (b.seats || 4));
  return fit[0]?.number;
}

const RSW = 32; // largeur d'un cran de la règle d'heure (15 min)
function resModal(r0) {
  if (!S.me) return authModal();
  const isNew = !r0.id;
  const sl = slots(S.svc);
  const r = { time: r0.time || sl[Math.min(4, sl.length - 1)], covers: r0.covers || 2, name: r0.name || '', phone: r0.phone || '', notes: r0.notes || '', status: r0.status || (r0.arrived ? 'seated' : 'booked'), tables: [...(r0.tables || [])], id: r0.id };
  if (!sl.includes(r.time)) r.time = sl.reduce((a, b) => (Math.abs(mins(b) - mins(r.time)) < Math.abs(mins(a) - mins(r.time)) ? b : a));
  let page = 'form', pickRoom = 0;
  const m = modal('');
  setHL(r.tables);
  m.classList.add('compact');
  const keep = () => { const g = (s) => m.querySelector(s); if (g('#rN')) { r.name = g('#rN').value; r.phone = g('#rP').value; r.notes = g('#rO').value; } };

  // ---- page : choix de table (mini-plan, remplace le formulaire, même hauteur) ----
  const drawTables = () => {
    const lay = S.layout, rooms = lay.rooms, room = rooms[pickRoom] || rooms[0], bx = planBox(lay, false, room);
    const item = (it) => {
      const bookable = isBook(it);
      const cls = ['it', it.type === 'billard' ? 'billard' : '', it.type === 'bar' ? 'bar bar-' + (it.side || 't') : '', it.type === 'stool' ? 'stool' : '', it.shape === 'round' ? 'round' : '', bookable && busyAt(it.number, r.time, r.id) ? 'busy' : '', r.tables.includes(it.number) ? 'pick' : ''].join(' ');
      return `<div class="${cls}" ${bookable ? `data-tb="${esc(it.number)}"` : ''} style="${itemStyle(it, bx)}">${chairsHTML(it)}<span>${esc(it.number)}</span></div>`;
    };
    m.innerHTML = `<div class="row" style="flex-wrap:nowrap"><button class="btn sm" id="tBack" aria-label="Retour">${ic('chevL')}</button><h2 class="grow">Choisir une table</h2><button class="btn sm" id="rAuto" title="Suggérer une table libre">${ic('wand')}</button></div>
      <div class="tabs" style="margin:8px 0">${rooms.map((rm, i) => [rm, i]).reverse().map(([rm, i]) => `<button class="tab sm ${pickRoom === i ? 'on' : ''}" data-pr="${i}">${esc(rm.name)}</button>`).join('')}</div>
      <div class="plan-wrap mini"><div class="plan" style="--ar:${bx.w / bx.h};aspect-ratio:${bx.w}/${bx.h};--u:${100 / bx.w}">${room.items.map(item).join('')}</div></div>
      <div class="mut" style="font-size:.78rem;margin:6px 0">Orange = déjà prise vers ${fmtT(r.time)}. Touchez plusieurs tables pour un grand groupe.</div>
      <div class="row" style="flex-wrap:nowrap"><div class="grow chips">${r.tables.map((n) => `<span class="chip on">T${esc(n)}</span>`).join('') || '<span class="mut">Aucune table choisie</span>'}</div><button class="btn pri" id="tOk">Valider</button></div>`;
    m.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => { pickRoom = +b.dataset.pr; drawTables(); }));
    m.querySelectorAll('.it[data-tb]').forEach((b) => (b.onclick = () => { const n = b.dataset.tb; r.tables = r.tables.includes(n) ? r.tables.filter((x) => x !== n) : [...r.tables, n]; setHL(r.tables); drawTables(); }));
    $('#rAuto').onclick = () => { const t = suggestTable(r.covers, r.time, r.id); if (t) { r.tables = [t]; const rm = rooms.findIndex((x) => x.items.some((i) => i.number === t)); if (rm >= 0) pickRoom = rm; setHL(r.tables); drawTables(); } else toast('Aucune table libre assez grande'); };
    const back = () => { page = 'form'; draw(); };
    $('#tBack').onclick = back; $('#tOk').onclick = back;
  };

  // ---- page : formulaire ----
  const draw = () => {
    if (page === 'tables') return drawTables();
    const d = parseISO(S.date), ti = sl.indexOf(r.time);
    m.innerHTML = `<div class="row" style="flex-wrap:nowrap"><h2 class="grow">${isNew ? 'Réservation' : 'Modifier'} <small class="mut">${DAYS[d.getDay()].slice(0, 3)}. ${d.getDate()}/${d.getMonth() + 1} · ${S.svc === 'midi' ? 'midi' : 'soir'}</small></h2><button class="btn sm" id="rX" aria-label="Fermer">${ic("x")}</button></div>
    <div class="row" style="flex-wrap:nowrap;margin-top:2px;align-items:flex-end;gap:10px">
      <div style="flex:1;min-width:0"><label>Heure <b id="tVal" class="tval">${fmtT(r.time)}</b></label>
        <div class="rulerwrap"><div class="ruler" id="rul"><div class="rpad"></div>${sl.map((t) => `<div class="rs ${t.endsWith(':00') ? 'h' : t.endsWith(':30') ? 'm' : ''}" data-t="${t}"><i></i>${t.endsWith(':00') ? `<span>${+t.slice(0, 2)}</span>` : ''}</div>`).join('')}<div class="rpad"></div></div><div class="rmark"></div></div></div>
      <div><label>Couverts</label><div class="stepper"><button class="btn sm" id="cM">${ic("minus")}</button><b>${r.covers}</b><button class="btn sm" id="cP">${ic("plus")}</button></div></div></div>
    <label>Nom</label><div class="rel"><input id="rN" value="${esc(r.name)}" autocomplete="off"><div class="sugg" id="sgN" hidden></div></div>
    <label>Téléphone</label><div class="rel"><input id="rP" value="${esc(r.phone)}" inputmode="tel" autocomplete="off"><div class="sugg" id="sgP" hidden></div></div>
    <label>Table${r.tables.length > 1 ? 's' : ''}</label>
    <div class="row" style="flex-wrap:nowrap"><div class="grow chips">${r.tables.map((n) => `<span class="chip on">T${esc(n)}</span>`).join('') || '<span class="mut">Aucune table choisie</span>'}</div>
      <button class="btn sm" id="tTog">${r.tables.length ? 'Changer' : 'Choisir'}</button></div>
    <label>Note</label><input id="rO" value="${esc(r.notes)}" placeholder="Allergies, anniversaire, chaise bébé…">
    ${can('status') || can('edit') ? '<label>Statut</label>' : ''}<div class="seg" ${can('status') || can('edit') ? '' : 'hidden'}>${[['booked', 'À venir'], ['seated', 'Installé'], ['finished', 'Terminé']].map(([k, n]) => `<button class="tab sm ${r.status === k ? 'on' : ''}" data-ss="${k}">${n}</button>`).join('')}</div>
    <div class="err" id="rE"></div>
    <div class="row" style="margin-top:10px;flex-wrap:nowrap"><button class="btn pri grow" id="rS">Enregistrer</button>${isNew || !can('delete') ? '' : `<button class="btn danger" id="rD" aria-label="Supprimer">${ic("trash")}</button>`}</div>`;

    // règle d'heure : on fait glisser, le cran sous le repère est l'heure choisie
    const rul = $('#rul'), setT = (i, smooth) => { i = Math.max(0, Math.min(sl.length - 1, i)); r.time = sl[i]; $('#tVal').textContent = fmtT(r.time); if (smooth !== undefined) rul.scrollTo({ left: i * RSW, behavior: smooth ? 'smooth' : 'auto' }); };
    rul.scrollLeft = Math.max(0, ti) * RSW;
    let tm; rul.addEventListener('scroll', () => { const i = Math.round(rul.scrollLeft / RSW); if (sl[i] && sl[i] !== r.time) { r.time = sl[i]; $('#tVal').textContent = fmtT(r.time); } });
    rul.querySelectorAll('.rs').forEach((el, i) => (el.onclick = () => setT(i, true)));
    rul.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rul.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

    m.querySelectorAll('[data-ss]').forEach((b) => (b.onclick = () => { keep(); r.status = b.dataset.ss; draw(); }));
    $('#cM').onclick = () => { keep(); r.covers = Math.max(1, r.covers - 1); draw(); };
    $('#cP').onclick = () => { keep(); r.covers = Math.min(18, r.covers + 1); draw(); };
    $('#tTog').onclick = () => { keep(); page = 'tables'; draw(); };
    $('#rX').onclick = closeModal;
    if ($('#rD')) $('#rD').onclick = async () => { if (confirm('Supprimer cette réservation ?')) { await api('/reservations/' + r.id, 'DELETE'); closeModal(); load(); } };
    $('#rS').onclick = async () => {
      keep();
      if (!r.name.trim() && !r.phone.trim()) return ($('#rE').textContent = 'Indiquez au moins un nom ou un téléphone');
      const dup = r.tables.filter((n) => busyAt(n, r.time, r.id));
      if (dup.length && !confirm(`Table ${dup.join(', ')} déjà réservée vers cette heure. Enregistrer quand même ?`)) return;
      try { const body = { ...r, date: S.date }; if (r.id) await api('/reservations/' + r.id, 'PUT', body); else await api('/reservations', 'POST', body); closeModal(); toast('Réservation enregistrée'); load(); }
      catch (e) { $('#rE').textContent = e.message; }
    };
    const suggest = (inputId, boxId) => {
      const inp = $(inputId), box = $(boxId); let tm2;
      inp.oninput = () => {
        clearTimeout(tm2);
        tm2 = setTimeout(async () => {
          const q = inp.value.trim(); if (q.length < 2) { box.hidden = true; return; }
          const { contacts } = await api('/contacts?q=' + encodeURIComponent(q)).catch(() => ({ contacts: [] }));
          box.hidden = !contacts.length;
          box.innerHTML = contacts.slice(0, 4).map((c, i) => `<button data-i="${i}">${esc(c.name)} <span class="mut">${esc(c.phone)} · ${c.count}×</span></button>`).join('');
          box.querySelectorAll('button').forEach((b) => (b.onclick = () => { const c = contacts[b.dataset.i]; $('#rN').value = c.name; $('#rP').value = c.phone; box.hidden = true; }));
        }, 200);
      };
    };
    suggest('#rN', '#sgN'); suggest('#rP', '#sgP');
  };
  draw();
}

// Saisie rapide : "Dupont 4 20h30 0612345678"
function quickEntry(text) {
  if (!S.me) return authModal();
  let t = ' ' + text + ' ', time, phone = '', covers;
  const ph = t.match(/(?:\+?33|0)[\s.]?[1-9](?:[\s.]?\d{2}){4}/); if (ph) { phone = ph[0].trim(); t = t.replace(ph[0], ' '); }
  const tm = t.match(/(\d{1,2})\s?[h:]\s?(\d{2})?/i); if (tm) { time = `${pad(+tm[1])}:${tm[2] || '00'}`; t = t.replace(tm[0], ' '); }
  const cv = t.match(/(\d{1,2})\s*(?:pers\w*|p\b|couverts?|pax|personnes?)/i) || t.match(/(?:^|\s)(\d{1,2})(?=\s|$)/);
  if (cv) { covers = Math.min(18, +cv[1]); t = t.replace(cv[0], ' '); }
  const name = t.replace(/\s+/g, ' ').trim();
  const sl = slots(S.svc), ts = time && sl.includes(time) ? time : time ? sl.reduce((a, b) => (Math.abs(mins(b) - mins(time)) < Math.abs(mins(a) - mins(time)) ? b : a)) : undefined;
  const base = { name, phone, covers, time: ts };
  const tb = suggestTable(covers || 2, ts || sl[4]);
  if (tb) base.tables = [tb];
  if (!phone && name) api('/contacts?q=' + encodeURIComponent(name)).then(({ contacts }) => { const c = contacts.find((x) => x.name.toLowerCase() === name.toLowerCase()); if (c) base.phone = c.phone; }).finally(() => resModal(base)); else resModal(base);
}

window.addEventListener('beforeunload', () => {});
load();
setInterval(() => load(true), 10000);
