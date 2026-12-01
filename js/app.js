/* Wishes – Geschenkfinder, Wichtel-Auslosung, Wunschzettel und Geschenkplaner.
   Alle Daten bleiben im Browser (localStorage). Wichtel- und Wunschzettel-Links tragen
   ihre Daten selbst im Link – es gibt keinen Server und kein Konto. */
(function () {
'use strict';

const E = window.GiftEngine;
const CFG = window.GIFTMIND_CONFIG || {};
const KEY = 'giftmind2';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const OCCASIONS = ['Weihnachten', 'Wichteln', 'Geburtstag', 'Jahrestag', 'Valentinstag', 'Muttertag', 'Vatertag', 'Hochzeit', 'Einfach so'];
const RELATIONS = ['Mutter', 'Vater', 'Partner', 'Partnerin', 'Schwester', 'Bruder', 'Oma', 'Opa', 'Freundin', 'Freund', 'Beste Freundin', 'Bester Freund', 'Kollegin', 'Kollege', 'Kind', 'Sohn', 'Tochter', 'Enkel', 'Enkelin'];
const BUDGETS = [10, 20, 30, 50, 100, 200];
const STATUS = { idee: 'Idee', gekauft: 'Gekauft', verschenkt: 'Verschenkt' };
const HUBS = [
  ['wichtelgeschenke-unter-10-euro', 'Wichtelgeschenke unter 10 €'],
  ['wichtelgeschenke-unter-20-euro', 'Wichtelgeschenke unter 20 €'],
  ['last-minute-geschenke', 'Last-Minute-Geschenke'],
  ['erlebnisgeschenke', 'Erlebnisgeschenke'],
  ['geschenk-fuer-papa-der-alles-hat', 'Geschenk für Papa, der alles hat'],
  ['geschenk-fuer-mama', 'Geschenkideen für Mama'],
  ['geschenke-fuer-freundin', 'Geschenke für die Freundin'],
  ['geschenke-fuer-freund', 'Geschenke für den Freund'],
];

const $main = document.getElementById('main');
const $toast = document.getElementById('toast');
const $sheet = document.getElementById('sheet');

/* ===================== Helfer ===================== */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arr = (a) => (Array.isArray(a) ? a : []);
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const base = () => location.origin + location.pathname;

function parseDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) };
}
function daysUntil(month, day) {
  const t = today();
  let target = new Date(t.getFullYear(), month, day);
  if (target < t) target = new Date(t.getFullYear() + 1, month, day);
  return Math.round((target - t) / 86400000);
}
function daysUntilDate(iso) {
  const p = parseDate(iso); if (!p) return null;
  return Math.round((new Date(p.y, p.m, p.d) - today()) / 86400000);
}
const fmtDayMonth = (m, d) => d + '. ' + MONTHS[m];
function fmtDate(iso) { const p = parseDate(iso); return p ? fmtDayMonth(p.m, p.d) + ' ' + p.y : ''; }
function inDays(n) {
  if (n == null) return '';
  if (n === 0) return 'heute';
  if (n === 1) return 'morgen';
  if (n < 0) return 'vor ' + -n + (n === -1 ? ' Tag' : ' Tagen');
  return 'in ' + n + ' Tagen';
}
const localIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const euro = (n) => (Number(n) ? Math.round(Number(n)) + ' €' : '');

/* ===================== Daten ===================== */
/* Anlässe: Geburtstag (Datum aus p.birthday), Weihnachten, Jahrestag, Valentinstag oder eigene – jeder mit eigenem Budget */
function defaultOcc(p) {
  const b = p.budget || '';
  return (parseDate(p.birthday) ? [{ id: 'bd', kind: 'bd', budget: b }] : []).concat([{ id: 'xmas', kind: 'xmas', budget: b }]);
}
function normPerson(p) {
  return Object.assign({ id: uid('p'), name: '', relation: '', birthday: '', ageRange: '', gender: '', interests: [], noGos: [], budget: '', notes: '', ideas: [] }, p,
    { interests: arr(p.interests), noGos: arr(p.noGos), ideas: arr(p.ideas), occasions: Array.isArray(p.occasions) ? p.occasions : defaultOcc(p) });
}
/* Alter Wunschzettel → eigene Liste „Für mich“ (eine Person mit self: true) */
function selfFromWish(w) {
  return normPerson({ self: true, name: w.n || '', interests: arr(w.i), noGos: arr(w.x), notes: w.m || '', size: (w.s || {}).k || '', shoe: (w.s || {}).sh || '',
    ideas: arr(w.w).filter((x) => x && x.t).map((x) => ({ id: uid('i'), title: x.t, url: x.u || '', status: 'idee', price: '', hobby: '', note: '' })) });
}
function normalize(d) {
  const people = arr(d.people).map(normPerson);
  if (d.wish && d.wish.n && !people.some((p) => p.self)) people.push(selfFromWish(d.wish));
  return { people, groups: arr(d.groups), wish: d.wish || null, saved: arr(d.saved).map((x) => Object.assign({ status: 'idee', hobby: '', note: '' }, x)), revealed: d.revealed || {}, part: d.part || {}, rint: d.rint || {}, order: arr(d.order).filter((x) => typeof x === 'string'), v1Imported: !!d.v1Imported };
}
function importV1(d) {
  try {
    const raw = localStorage.getItem('giftmind-v1');
    if (!raw) return;
    const v = JSON.parse(raw);
    arr(v.people).forEach((p) => d.people.push(normPerson({
      id: p.id, name: p.name || '', relation: p.relation === 'Person' ? '' : (p.relation || ''), birthday: p.birthdayDate || '',
      interests: p.interests, noGos: p.noGos, budget: p.budget || '', notes: p.notes || '',
      ideas: arr(p.ownIdeas).map((i) => ({ id: i.id || uid('i'), title: i.title, status: i.status === 'idea' ? 'idee' : (i.status || 'idee'), url: i.url || '', price: i.price || '', note: i.note || '' })),
    })));
    arr(v.generalIdeas).forEach((g) => d.saved.push({ id: g.id || uid('s'), title: g.title, url: g.url || '', price: g.price || '' }));
    d.v1Imported = true;
  } catch (e) { /* alte Daten unlesbar – ignorieren */ }
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { /* defekt */ }
  const d = normalize({});
  importV1(d);
  return d;
}
let data = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { toast('Speichern hat nicht geklappt. Ist der Speicher deines Browsers voll?'); return false; }
}
const person = (id) => data.people.find((p) => p.id === id);
/* Eine Liste: „Allgemein“ (Ideen ohne Person) oder die Ideen einer Person */
const ALL = 'allgemein';
const ME = 'ich';
const selfP = () => data.people.find((p) => p.self);
function ensureSelf() { let s = selfP(); if (!s) { s = normPerson({ self: true, name: (data.wish && data.wish.n) || '' }); data.people.push(s); save(); } return s; }
const others = () => data.people.filter((p) => !p.self);
const forName = (p) => (p.self ? 'mich' : p.name);
const label = (p) => (p.self ? 'Für mich' : p.name);
const onList = (p) => (p.self ? 'Auf deiner Wunschliste' : 'Auf der Liste von ' + p.name);
function listOf(id) {
  if (id === ALL || !id) return { id: ALL, name: 'Allgemein', ideas: data.saved, all: true };
  const p = id === ME ? ensureSelf() : person(id); return p ? { id: p.id, name: p.self ? 'Meine Wunschliste' : p.name, ideas: p.ideas, p } : null;
}
const newIdea = (o) => Object.assign({ id: uid('i'), title: '', status: 'idee', url: '', price: '', hobby: '', note: '' }, o);
const isFresh = () => !others().length && !(selfP() && selfP().ideas.length) && !data.saved.length && !data.groups.length && !data.wish;
const group = (id) => data.groups.find((g) => g.id === id);

/* ===================== Links mit eingebetteten Daten ===================== */
const OBF = [103, 105, 102, 116, 109, 105, 110, 100];
function encode(obj) {
  const b = new TextEncoder().encode(JSON.stringify(obj));
  let s = '';
  b.forEach((x, i) => { s += String.fromCharCode(x ^ OBF[i % 8]); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decode(str) {
  try {
    let s = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const b = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i) ^ OBF[i % 8];
    return JSON.parse(new TextDecoder().decode(b));
  } catch (e) { return null; }
}
const shareUrl = (route, src) => base() + (src ? '?src=' + src : '') + '#/' + route;

/* ===================== Toast, Dialog, Teilen ===================== */
let toastTimer = null; let toastUndo = null; let toastMs = 3000; let toastHash = '';
/* action: Funktion (Knopf „Rückgängig“) oder { label, fn } */
function toast(msg, action) {
  clearTimeout(toastTimer);
  const act = typeof action === 'function' ? { label: 'Rückgängig', fn: action } : action;
  toastUndo = act ? act.fn : null;
  $toast.innerHTML = '<span>' + esc(msg) + '</span>' + (act ? '<button type="button" class="toast-btn" data-act="undo">' + esc(act.label) + '</button>' : '') + '<button type="button" class="toast-x" data-act="toast-close" aria-label="Hinweis schließen">✕</button>';
  $toast.classList.add('show');
  toastHash = location.hash;
  toastMs = act ? 8000 : 4000;

  armToast();
}
function armToast() { clearTimeout(toastTimer); toastTimer = setTimeout(() => { $toast.classList.remove('show'); toastUndo = null; }, toastMs); }
/* Solange man mit dem Hinweis interagiert, bleibt er stehen */
$toast.addEventListener('focusin', () => clearTimeout(toastTimer));
$toast.addEventListener('focusout', () => { if ($toast.classList.contains('show')) armToast(); });

let sheetReturnFocus = null;
function openSheet(title, bodyHtml) {
  if ($sheet.hidden) { try { history.pushState({ gmSheet: 1 }, '', location.href); } catch (e) { /* egal */ } }
  sheetReturnFocus = document.activeElement;
  $sheet.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2><button type="button" class="icon-btn" data-act="close-sheet" aria-label="Schließen">✕</button></div>
    <div class="sheet-body">${bodyHtml}</div></div>`;
  $sheet.hidden = false;
  const first = $sheet.querySelector('.sheet-body button, .sheet-body a, .sheet-body input');
  (first || $sheet.querySelector('.icon-btn')).focus();
}
function closeSheet() {
  $sheet.hidden = true; $sheet.innerHTML = '';
  if (sheetReturnFocus && document.contains(sheetReturnFocus)) sheetReturnFocus.focus();
}
let confirmFn = null;
function confirmSheet(title, text, label, fn) {
  confirmFn = fn;
  openSheet(title, `<p>${esc(text)}</p><div class="row gap"><button type="button" class="btn btn-danger" data-act="confirm-yes">${esc(label)}</button><button type="button" class="btn btn-ghost" data-act="close-sheet">Abbrechen</button></div>`);
  const cancel = $sheet.querySelector('.sheet-body [data-act="close-sheet"]'); if (cancel) cancel.focus();
}
$sheet.addEventListener('click', (e) => { if (e.target === $sheet) closeSheet(); });
/* Zurück-Geste schließt zuerst ein offenes Fenster; übrig gebliebene Hilfs-Einträge werden übersprungen */
window.addEventListener('popstate', (e) => {
  if (!$sheet.hidden) { closeSheet(); return; }
  if (e.state && e.state.gmSheet) history.back();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$sheet.hidden) closeSheet();
  if (e.key === 'Tab' && !$sheet.hidden) {
    const f = [...$sheet.querySelectorAll('button, a[href], input, select, textarea')];
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    ta.remove(); return ok;
  }
}
/* Rückgabe: 'shared' (Teilen-Dialog abgeschlossen), 'whatsapp' (WhatsApp geöffnet – unklar, ob gesendet), 'cancel' */
const canShare = () => !!navigator.share;
async function shareLink(title, text, url) {
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  const w = window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank');
  if (!w) return 'blocked';
  try { w.opener = null; } catch (e) { /* egal */ }
  return 'whatsapp';
}

/* Link zum Selbst-Kopieren anzeigen (wenn Zwischenablage oder WhatsApp nicht klappt) */
let sheetShare = null;
function linkSheet(title, intro, url, shareText) {
  openSheet(title, `<p>${esc(intro)}</p>
    <label for="manual-url"><strong>Link</strong> (antippen und kopieren)</label>
    <textarea id="manual-url" class="input url-field" rows="3" readonly>${esc(url)}</textarea>
    <div class="row gap wrap">${navigator.share ? '<button type="button" class="btn" data-act="sheet-share">Teilen …</button>' : ''}<a class="btn btn-ghost" href="mailto:?body=${encodeURIComponent(shareText + '\n' + url)}">Per E-Mail</a><a class="btn btn-ghost" href="sms:?&body=${encodeURIComponent(shareText + ' ' + url)}">Per SMS</a></div>`);
  const ta = document.getElementById('manual-url'); if (ta) { ta.addEventListener('focus', () => ta.select()); ta.focus(); ta.select(); }
  sheetShare = { title, text: shareText, url };
}
function download(name, mime, content) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ===================== Bausteine ===================== */
let draft = {};
const isNogoKey = (key) => key.endsWith('noGos');
const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').trim();
/* No-Gos: kurze feste Liste zum Antippen */
function nogoChips(key) {
  const sel = draft[key] || [];
  const list = E.NOGO_OPTIONS.concat(sel.filter((s) => !E.NOGO_OPTIONS.includes(s)));
  return list.map((v) => `<button type="button" class="chip" aria-pressed="${sel.includes(v)}" data-act="chip" data-v="${esc(v)}">${esc(v)}</button>`).join('');
}
/* Interessen: nur die gewählten bleiben sichtbar, alles andere über das Suchfeld */
function selectedChips(key) {
  return (draft[key] || []).map((v) => `<button type="button" class="chip chip-sel" data-act="chip-remove" data-v="${esc(v)}" aria-label="${esc(v)} entfernen">${esc(v)}<span class="chip-x" aria-hidden="true">✕</span></button>`).join('');
}
function chipStatus(key, msg) { const st = document.getElementById('st-' + key); if (st) st.textContent = msg; }
function chipsInner(key) { return isNogoKey(key) ? nogoChips(key) : selectedChips(key); }
function refreshChips(key) {
  const box = document.getElementById('cg-' + key); if (box) box.innerHTML = chipsInner(key);
  const ob = document.querySelector('.pick-open[data-key="' + key + '"]'); if (ob) ob.textContent = (draft[key] || []).length ? '+ Interesse' : '+ Interessen wählen';
}
function chipGroup(key, label, hint) {
  if (isNogoKey(key)) {
    return `<fieldset class="field">
    <legend>${esc(label)}</legend>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}
    <div class="chips" id="cg-${key}" data-key="${key}">${chipsInner(key)}</div>
    <div class="row gap add-row"><label class="sr-only" for="add-${key}">Eigenes No-Go</label>
      <input id="add-${key}" class="input" placeholder="Eigenes No-Go" data-enter="chip-add" data-key="${key}" autocomplete="off">
      <button type="button" class="btn btn-ghost" data-act="chip-add" data-key="${key}">Hinzufügen</button></div>
  </fieldset>`;
  }
  return `<fieldset class="field interest-pick">
    <legend>${esc(label)}</legend>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}
    <div class="pick-field"><div class="chips" id="cg-${key}" data-key="${key}">${chipsInner(key)}</div><button type="button" class="pick-open" data-act="pick-open" data-key="${key}" aria-haspopup="dialog">${(draft[key] || []).length ? '+ Interesse' : '+ Interessen wählen'}</button></div>
    <span class="sr-only" role="status" id="st-${key}"></span>
  </fieldset>`;
}
/* ---------- Hobby-Fenster: Suche, Themen-Leiste, eigene Hobbys ---------- */
const pick = { key: '', q: '', cat: '' };
function pickChipHtml(v, sub) { const on = (draft[pick.key] || []).includes(v); return `<button type="button" class="chip${sub ? ' chip-s chip-sub' : ''}" aria-pressed="${on}" data-act="pick-toggle" data-v="${esc(v)}">${esc(v)}</button>`; }
/* Hobbys eines Themas als Baum: Hobbys mit Unterhobbys als eigene Gruppe, die übrigen zusammen */
function pickTreeHtml(list) {
  const P = E.INTEREST_PARENT || {};
  const kids = (v) => list.filter((c) => P[c] === v);
  const desc = (v) => kids(v).flatMap((c) => [c].concat(desc(c)));
  const tops = list.filter((v) => !(P[v] && list.includes(P[v])));
  const groups = tops.filter((v) => kids(v).length); const single = tops.filter((v) => !kids(v).length);
  return groups.map((v) => `<div class="hob-group">${pickChipHtml(v)}<div class="chips hob-subs">${desc(v).map((c) => pickChipHtml(c, true)).join('')}</div></div>`).join('') +
    (single.length ? `<div class="hob-group">${groups.length ? '<p class="pick-h">Weitere</p>' : ''}<div class="chips">${single.map((v) => pickChipHtml(v)).join('')}</div></div>` : '');
}
function pickListHtml() {
  const sel = draft[pick.key] || [];
  const raw = pick.q.trim();
  if (raw) {
    const r = E.searchInterests(raw);
    const exact = E.ALL_INTERESTS.concat(sel).some((v) => norm(v) === norm(raw));
    return (exact ? '' : `<div class="chips"><button type="button" class="chip chip-own" data-act="pick-add">+ „${esc(raw)}“ als eigenes Interesse</button></div>`) +
      (r.direct.length ? `<div class="chips">${r.direct.map((v) => pickChipHtml(v)).join('')}</div>` : '') +
      (r.related.length ? `<div><p class="pick-h">Passt auch dazu</p><div class="chips">${r.related.map((v) => pickChipHtml(v)).join('')}</div></div>` : '');
  }
  const cats = Object.keys(E.INTEREST_CATS).map((k) => { const n = E.INTEREST_CATS[k].filter((v) => sel.includes(v)).length;
    return `<button type="button" class="cat-tab" role="tab" data-act="pick-cat" data-v="${esc(k)}" aria-selected="${pick.cat === k}">${esc(k)}${n ? ` <span class="cat-n">${n}</span>` : ''}</button>`; }).join('');
  const own = sel.filter((v) => !E.ALL_INTERESTS.includes(v));
  return `<div class="cat-wrap"><div class="cat-bar" role="tablist" aria-label="Themen">${cats}</div>
      <div class="cat-box" role="tabpanel">${pickTreeHtml(E.INTEREST_CATS[pick.cat] || [])}</div></div>
    ${own.length ? `<div><p class="pick-h">Deine eigenen</p><div class="chips">${own.map((v) => pickChipHtml(v)).join('')}</div></div>` : ''}`;
}
function pickRender(focusSel) {
  const l = document.getElementById('pick-list'); if (!l) return;
  l.innerHTML = pickListHtml();
  const n = (draft[pick.key] || []).length;
  const d = document.getElementById('pick-done'); if (d) d.textContent = n ? 'Fertig (' + n + ' gewählt)' : 'Fertig';
  const a = l.querySelector('.cat-tab[aria-selected="true"]'); const bar = l.querySelector('.cat-bar');
  if (a && bar) bar.scrollLeft = Math.max(0, a.offsetLeft - bar.offsetLeft - 24);
  if (focusSel) { const f = l.querySelector(focusSel); if (f) f.focus(); }
}
function pickOpen(key, title) {
  const sel = draft[key] || []; const cats = Object.keys(E.INTEREST_CATS);
  Object.assign(pick, { key, q: '', cat: cats.find((k) => E.INTEREST_CATS[k].some((v) => sel.includes(v))) || cats[0] });
  openSheet(title || 'Interessen wählen', `<label class="pick-label" for="pick-q">Suchen oder eigenes Interesse eintragen</label>
    <div class="pick-q-row"><input id="pick-q" class="input search-input" type="text" enterkeyhint="done" placeholder="z. B. Yoga, Oldtimer …" data-pick-q data-enter="pick-add" autocomplete="off" autocapitalize="sentences" aria-controls="pick-list">
    <button type="button" class="btn btn-ghost pick-own" data-act="pick-add">+ Eigenes</button></div>
    <div id="pick-list" class="pick-list" aria-live="polite"></div>
    <button type="button" class="btn wide pick-done" id="pick-done" data-act="close-sheet">Fertig</button>`);
  pickRender();
  /* Nicht sofort die Tastatur öffnen: wer stöbern will, sieht so die ganze Auswahl */
  const x = $sheet.querySelector('.icon-btn'); if (x) x.focus();
}
function pickToggle(v) {
  const key = pick.key; const list = draft[key] || (draft[key] = []);
  const i = list.findIndex((x) => norm(x) === norm(v));
  if (i >= 0) list.splice(i, 1); else list.push(E.ALL_INTERESTS.find((x) => norm(x) === norm(v)) || v);
  chipStatus(key, v + (i >= 0 ? ' entfernt' : ' hinzugefügt'));
  refreshChips(key); onDraftChange(key); scheduleDraftSave();
}
function pickAdd() {
  const inp = document.getElementById('pick-q'); const v = (inp ? inp.value : pick.q).trim();
  if (!v) { if (inp) inp.focus(); return; }
  if (!(draft[pick.key] || []).some((x) => norm(x) === norm(v))) pickToggle(v);
  pick.q = ''; if (inp) { inp.value = ''; inp.focus(); }
  pickRender();
}
const isAffiliate = (u) => /(^https?:\/\/)?([\w-]+\.)*(amazon\.de|jochen-schweizer\.de|thalia\.de|awin1\.com)\//i.test(u || '');
/* Hinweis direkt unter den Interessen, wenn sich Ergebnisse außerhalb des sichtbaren Bereichs ändern */
function floatHint(targetId, text) {
  const target = document.getElementById(targetId); if (!target) return;
  const btn = document.querySelector('.inline-count[data-target="' + targetId + '"]'); if (!btn) return;
  btn.textContent = text; btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse');
}

/* Wo ist eine Idee schon gemerkt? → Namen bzw. 'Ohne Person' */
function savedWhere(title) {
  const t = String(title).toLowerCase();
  const out = data.people.filter((p) => p.ideas.some((i) => i.title.toLowerCase() === t)).map((p) => (p.self ? 'dich' : p.name));
  if (data.saved.some((s) => s.title.toLowerCase() === t)) out.push('Allgemein');
  return out;
}
function saveBtnLabel(title) {
  const w = savedWhere(title);
  return w.length ? 'Gemerkt' + (w.length === 1 ? (w[0] === 'Allgemein' ? ' in „Allgemein“' : ' für ' + w[0]) : '') : 'Merken';
}
function refreshSaveButtons(title) {
  document.querySelectorAll('[data-act="save-idea"]').forEach((b) => {
    if (b.dataset.title !== title) return;
    const on = savedWhere(title).length > 0;
    b.setAttribute('aria-pressed', String(on));
    if (b.dataset.kind === 'icon') b.setAttribute('aria-label', title + ': ' + saveBtnLabel(title));
    if (b.dataset.kind) b.innerHTML = saveInner(b.dataset.kind, title, b.dataset.ctx);
    else b.textContent = on ? '♥' : '♡';
  });
  savedBar();
}
/* Merkzettel-Leiste über der Ideenliste: wie viele der gezeigten Ideen schon gemerkt sind */
function savedBar() {
  const bar = document.getElementById('saved-bar'); if (!bar) return;
  const titles = [...new Set([...document.querySelectorAll('.ideas [data-act="save-idea"]')].map((b) => b.dataset.title))];
  const n = titles.filter((t) => savedWhere(t).length).length;
  const who = data.people.find((p) => finder.name && p.name.toLowerCase() === finder.name.trim().toLowerCase());
  bar.hidden = !n;
  bar.innerHTML = n ? `<a class="saved-link" href="${who ? '#/menschen/' + who.id : (data.people.length ? '#/menschen' : '#/menschen/' + ALL)}">${n} gemerkt · ansehen</a>` : '';
}
/* Platzhalter-Bild je Thema, bis Partner-Feeds echte Produktfotos liefern */
const THEME_ICON = {
  'Sport & Draußen': 'M3 20l6-10 4 6 3-4 5 8z',
  'Genuss': 'M8 3h8l-1 6a3 3 0 0 1-6 0zM12 12v7M8 21h8',
  'Kreativ': 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11h.01M10 7h.01M15 7.5h.01',
  'Technik & Spiele': 'M6 9h12a4 4 0 0 1 0 8l-2-2H8l-2 2a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12h.01M18 14h.01',
  'Zuhause & Wohlfühlen': 'M3 11l9-7 9 7v9H3zM10 20v-5h4v5',
  'Kultur & Lernen': 'M4 5h7v15H4zM13 5h7v15h-7z',
  '': 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-4 0M12 7c2-4 6-3 4 0',
};
const themeOf = (cat) => Object.keys(E.INTEREST_CATS).find((k) => E.INTEREST_CATS[k].includes(cat)) || '';
/* Kompakte Zeile: Icon-Kachel, Titel, Preis, „+“. Ein Tipp klappt Grund und Shop-Knopf auf */
let ideaSeq = 0;
/* Sucht man Ideen für die eigene Wunschliste, wird erst von der Liste aus geteilt */
const forSelf = (ctx) => !!(ctx && finder.pid && selfP() && finder.pid === selfP().id && ctx === finder.pidName);
const ICON_SHARE = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
const ICON_MORE = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const ICON_EDIT = '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
/* Geschenkkarte: Icon-Kachel (Thema des Hobbys) mit Status-Abzeichen – gleich in Finder und Listen */
const svgI = (d, w) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON_PLUS = svgI('<path d="M12 5v14M5 12h14"/>');
const ICON_CHECK = svgI('<path d="M5 12l5 5 9-10"/>');
const ICON_BAG = svgI('<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', 14);
const ICON_SPARK = svgI('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>', 16);
const ICON_LENS = svgI('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 14);
const ICON_CLOCK = svgI('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', 14);
const ICON_TRASH = svgI('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>');
const ICON_LINK = svgI('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 16);
const ICON_NOTE = svgI('<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>', 16);
const ICON_CAL = svgI('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', 16);
const ICON_OUT = svgI('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>', 15);
const ICON_TAG = svgI('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>', 16);
const ST_ICON = { idee: svgI('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'), gekauft: ICON_CHECK, verschenkt: svgI('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>') };
const THEME_TINT = { 'Sport & Draußen': 't-green', 'Genuss': 't-butter', 'Kreativ': 't-pink', 'Technik & Spiele': 't-blue', 'Zuhause & Wohlfühlen': 't-butter', 'Kultur & Lernen': 't-blue', '': 't-pink' };
function giftTile(title, cat, status) {
  const th = themeOf(cat || '');
  const em = typeof window.giftEmoji === 'function' ? window.giftEmoji(title, cat) : '🎁';
  return `<span class="gtile ${THEME_TINT[th] || 't-pink'}" aria-hidden="true"><span class="gemoji">${em}</span>${status && status !== 'idee' ? `<span class="gbadge g-${status}">${ST_ICON[status]}</span>` : ''}</span>`;
}
const addLabel = (ctx) => (forSelf(ctx) ? 'Auf meine Wunschliste' : ctx ? 'Für ' + ctx + ' merken' : 'Merken');
const saveInner = (kind, title, ctx) => {
  const on = savedWhere(title).length > 0;
  if (kind === 'icon') return on ? ICON_CHECK : ICON_PLUS;
  return on ? ICON_CHECK + '<span>' + esc(saveBtnLabel(title)) + '</span>' : ICON_PLUS + '<span>' + esc(addLabel(ctx)) + '</span>';
};
function ideaCard(it, ctx, opts) {
  const saved = savedWhere(it.title).length > 0;
  const id = 'ix-' + (++ideaSeq);
  const cat = it.category === 'Allrounder' ? 'Passt fast immer' : it.category;
  const sub = [euro(it.price), esc(cat)].filter(Boolean).join(' · ');
  const sv = `aria-pressed="${saved}" data-act="save-idea" data-ctx="${esc(ctx || '')}" data-hobby="${esc(/^(Allrounder|Beliebt |Für )/.test(it.category) ? '' : it.category)}" data-title="${esc(it.title)}" data-price="${esc(it.price)}" data-url="${esc(it.url)}"`;
  return `<li class="idea${opts && opts.fresh ? ' fresh' : ''}" data-title="${esc(it.title)}">
    <div class="idea-main"><button type="button" class="idea-open" data-act="idea-open" aria-expanded="false" aria-controls="${id}">${giftTile(it.title, it.category)}<span class="idea-t"><span class="idea-title">${esc(it.title)}</span><span class="idea-cat">${sub}${it.lastMinute ? ` · <span class="li-ic" title="Last Minute">${ICON_CLOCK}</span><span class="sr-only">Last Minute</span>` : ''}</span></span></button>
      <button type="button" class="add-btn" data-kind="icon" aria-label="${esc(it.title)}: ${esc(saveBtnLabel(it.title))}" ${sv}>${saveInner('icon', it.title, ctx)}</button></div>
    <div class="idea-more" id="${id}" hidden>
      ${it.reason ? `<p class="why">${esc(it.reason)}</p>` : ''}
      <button type="button" class="btn btn-small add-main" data-kind="main" ${sv}>${saveInner('main', it.title, ctx)}</button>
      <div class="row gap-s wrap">${it.diy ? '<span class="badge">Zum Selbermachen – einfach einen Gutschein schreiben</span>' : it.local ? `<a class="btn btn-ghost btn-small" href="${esc(it.url)}" target="_blank" rel="noopener nofollow">${esc(E.localLabel(it.shop))}<span class="sr-only"> (öffnet neues Fenster)</span></a>` : `<a class="btn btn-ghost btn-small shop-btn" href="${esc(it.url)}" target="_blank" rel="sponsored noopener"><span>Im Shop ansehen</span><span class="ad-in">Anzeige · ${esc(it.shop)}</span><span class="sr-only"> (öffnet neues Fenster)</span></a>`}
        <span class="grow"></span>${forSelf(ctx) ? '' : `<button type="button" class="ic-btn" data-act="idea-share" data-title="${esc(it.title)}" data-price="${esc(it.price || '')}" data-url="${esc(it.url || '')}" aria-label="${esc(it.title)}: Idee schicken">${ICON_SHARE}</button>`}</div>
      ${opts && opts.nope ? `<button type="button" class="nope" data-act="${opts.nope}" data-title="${esc(it.title)}">Passt nicht, andere Idee</button>` : ''}
    </div>
  </li>`;
}
const ideasList = (items, ctx, emptyText, opts) => (items.length
  ? `<ul class="ideas">${items.map((i, k) => ideaCard(i, ctx, Object.assign({}, opts, { fresh: opts && opts.freshFrom != null && k >= opts.freshFrom }))).join('')}</ul>`
  : `<p class="empty">${esc(emptyText || 'Keine passenden Ideen gefunden. Erhöhe das Budget oder entferne ein No-Go.')}</p>`);
const adNote = '<p class="hint ad-note">Mit „Anzeige“ markierte Links sind Partner-Links: Kaufst du dort, bekommt Wishes eine kleine Provision. Für dich ändert sich der Preis nicht. <a href="werbehinweis.html">Mehr dazu</a></p>';

function nextBirthday(p) {
  const b = parseDate(p.birthday); if (!b) return null;
  const n = daysUntil(b.m, b.d);
  const turns = b.y > 1900 ? (today().getFullYear() + (new Date(today().getFullYear(), b.m, b.d) < today() ? 1 : 0)) - b.y : null;
  return { days: n, label: fmtDayMonth(b.m, b.d), turns };
}
const OCC_NAMES = { bd: 'Geburtstag', xmas: 'Weihnachten', jt: 'Jahrestag', val: 'Valentinstag' };
const OCC_FIXED = { xmas: '12-24', val: '02-14' };
const MON3 = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function occDate(p, o) {
  if (o.kind === 'bd') { const b = parseDate(p.birthday); return b ? { m: b.m, d: b.d } : null; }
  const m = /^(\d{2})-(\d{2})$/.exec(OCC_FIXED[o.kind] || o.date || '');
  return m ? { m: Number(m[1]) - 1, d: Number(m[2]) } : null;
}
/* Anlass: jährlich (nur Tag/Monat) oder einmalig (eigener Anlass mit o.year).
   ago = Tage seit dem letzten Termin, last = dessen Datum (ISO); ask = Nachfrage „Was wurde verschenkt?“ (1–30 Tage danach, einmal je Termin) */
const isoOf = (y, m, d) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
const occLater = new Set();
function occInfo(p, o) {
  const dt = occDate(p, o); const nb = o.kind === 'bd' ? nextBirthday(p) : null;
  const once = o.kind === 'custom' && /^\d{4}$/.test(String(o.year || '')) ? Number(o.year) : 0;
  let days = null; let ago = null; let last = '';
  if (dt && once) { days = daysUntilDate(isoOf(once, dt.m, dt.d)); if (days < 0) { ago = -days; last = isoOf(once, dt.m, dt.d); } }
  else if (dt) {
    days = daysUntil(dt.m, dt.d); const t = today(); let y = t.getFullYear();
    if (new Date(y, dt.m, dt.d) > t) y -= 1;
    last = isoOf(y, dt.m, dt.d); ago = Math.round((t - new Date(y, dt.m, dt.d)) / 86400000);
  }
  const pending = arr(p && p.ideas).filter((i) => i.occ === o.id && i.status !== 'verschenkt');
  const ask = !!(ago && ago <= 30 && last && o.asked !== last && pending.length && !occLater.has(o.id + last));
  const past = !!(once && days != null && days < 0 && !ask);
  return { o, name: o.kind === 'custom' ? (o.name || 'Anlass') : OCC_NAMES[o.kind] || 'Anlass', dt, days, ago, last, once, ask, past, pending, turns: nb && nb.turns, budget: Number(o.budget) || 0 };
}
/* Anlässe einer Person, der nächste zuerst (ohne Datum ans Ende); vorbei-Nachfragen ganz oben; vergangene einmalige nicht (→ occPast) */
const occSortKey = (x) => (x.ask ? -1000 + (x.ago || 0) : x.days == null ? 999 : x.days);
const occList = (p) => arr(p && p.occasions).map((o) => occInfo(p, o)).filter((x) => !x.past).sort((a, b) => occSortKey(a) - occSortKey(b));
const occPast = (p) => arr(p && p.occasions).map((o) => occInfo(p, o)).filter((x) => x.past).sort((a, b) => (b.days || 0) - (a.days || 0));
const occName = (p, id) => { const o = arr(p && p.occasions).find((x) => x.id === id); return o ? occInfo(p, o).name : ''; };
/* Budget für die Suche: der gewählte Anlass, sonst der nächste mit Budget */
function personBudget(p, occId) {
  const l = occList(p); const o = (occId && l.find((x) => x.o.id === occId)) || l.find((x) => x.budget && x.days != null) || l.find((x) => x.budget);
  return o && o.budget ? o.budget : Number(p.budget) || 0;
}
/* „Passt zu Verschenktem“: Folge-Ideen zu dem, was jemand schon bekommen hat */
const FOLLOW_UPS = [
  [/catan|carcassonne|brettspiel|gesellschaftsspiel|azul|dixit|wingspan|zug um zug|ticket to ride|kosmos|exit|spiel\b/i, (t) => ({ title: 'Erweiterung für ' + t, q: t + ' Erweiterung', price: 25, hobby: 'Brettspiele' })],
  [/lego/i, (t) => ({ title: 'LEGO-Set aus derselben Reihe wie ' + t, q: t, price: 40, hobby: 'LEGO' })],
  [/roman|buch\b|band \d|teil \d|trilogie|krimi|thriller|saga/i, (t) => ({ title: 'Fortsetzung zu ' + t, q: t + ' Fortsetzung', price: 15, hobby: 'Lesen' })],
  [/kaffee|siebträger|espresso|french press|aeropress/i, () => ({ title: 'Kaffeebohnen aus einer kleinen Rösterei', q: 'Kaffeebohnen Rösterei', price: 18, hobby: 'Kaffee' })],
  [/\btee\b|teekanne|teeservice|matcha/i, () => ({ title: 'Probierset mit losen Tees', q: 'Tee Probierset lose', price: 20, hobby: 'Tee' })],
  [/instax|polaroid|sofortbild/i, (t) => ({ title: 'Filme für ' + t, q: t + ' Film', price: 20, hobby: 'Fotografie' })],
  [/kamera|objektiv/i, () => ({ title: 'Kameratasche oder Speicherkarte', q: 'Kameratasche', price: 30, hobby: 'Fotografie' })],
  [/switch|playstation|ps5|xbox|konsole/i, (t) => ({ title: 'Neues Spiel für ' + t, q: t + ' Spiel', price: 40, hobby: 'Gaming' })],
  [/tonie/i, () => ({ title: 'Neue Tonie-Figur', q: 'Tonie Figur', price: 17 })],
  [/kindle|tolino|e-reader|ebook-reader/i, (t) => ({ title: 'Hülle für ' + t, q: t + ' Hülle', price: 20, hobby: 'Lesen' })],
  [/grill/i, () => ({ title: 'Grillgewürz-Set', q: 'Grillgewürz Set', price: 20, hobby: 'Grillen' })],
  [/gin|whisky|whiskey|rum\b|wein\b|wein-/i, (t) => ({ title: 'Passende Tasting-Gläser zu ' + t, q: t + ' Gläser', price: 25 })],
  [/yoga/i, () => ({ title: 'Yoga-Block und Gurt', q: 'Yoga Block Gurt Kork', price: 20, hobby: 'Yoga' })],
  [/puzzle/i, () => ({ title: 'Puzzlematte zum Aufrollen', q: 'Puzzlematte', price: 20, hobby: 'Puzzle' })],
  [/pflanze|monstera|bonsai|kräuter/i, () => ({ title: 'Schöner Übertopf', q: 'Übertopf Keramik', price: 20, hobby: 'Pflanzen' })],
];
function followUps(l) {
  const have = new Set(l.ideas.map((i) => i.title.toLowerCase()));
  const out = [];
  l.ideas.filter((i) => i.status === 'verschenkt').slice().sort((a, b) => String(b.givenAt || '').localeCompare(String(a.givenAt || ''))).forEach((g) => {
    if (out.length >= 2) return;
    const rule = FOLLOW_UPS.find(([re]) => re.test(g.title)); if (!rule) return;
    const f = rule[1](g.title); if (have.has(f.title.toLowerCase())) return;
    have.add(f.title.toLowerCase()); out.push(Object.assign(f, { from: g, url: E.amazonUrl(f.q) }));
  });
  return out;
}
const givenWhen = (p, i) => [p ? occName(p, i.occ) : '', i.givenAt ? i.givenAt.slice(0, 4) : ''].filter(Boolean).join(' ');
/* kurzer, stabiler Hash (FNV-1a) für Link-Schlüssel */
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + str.length.toString(36); }
const partKey = (w) => (w.id || w.g || '') + '|' + String(w.f || '').toLowerCase();
/* Weiß dieses Gerät (als Organisator), dass die Runde danach neu ausgelost wurde? */
function partStale(r) {
  const g = data.groups.find((x) => r.id && x.id.slice(-6) === r.id);
  return !!(g && (g.drawnTs || 0) > (r.ts || 0));
}
function participations() {
  return Object.values(data.part || {}).filter((r) => r && r.p);
}
function upcoming() {
  const list = [];
  data.people.forEach((p) => occList(p).forEach((x) => {
    if (x.days == null || x.days < 0 || x.o.kind === 'xmas') return;
    const sub = fmtDayMonth(x.dt.m, x.dt.d) + (x.turns ? ' · wird ' + x.turns : '');
    if (p.self) { if (x.o.kind === 'bd') list.push({ days: x.days, text: 'Du hast Geburtstag', sub: sub + ' · Wunschliste teilen', href: '#/menschen/' + p.id }); return; }
    list.push({ days: x.days, text: x.o.kind === 'bd' ? p.name + ' hat Geburtstag' : x.name + ' · ' + p.name, sub, href: '#/menschen/' + p.id });
  }));
  data.groups.forEach((g) => { const n = daysUntilDate(g.date); if (n != null && n >= 0) list.push({ days: n, text: g.name, sub: 'Wichteln · ' + fmtDate(g.date), href: '#/wichteln/' + g.id }); });
  participations().forEach((r) => {
    const n = daysUntilDate(r.d); if (n != null && n < 0) return;
    const sg = data.groups.find((x) => r.id && x.id.slice(-6) === r.id);
    list.push({ days: n == null ? 998 : n, text: partStale(r) ? 'Dein Wichtel in „' + r.g + '“ – veraltet' : 'Du beschenkst ' + r.t, sub: partStale(r) ? 'Neu ausgelost – öffne deinen neuen Link (in der Runde unter „Link kopieren“)' : r.g + (r.d ? ' · ' + fmtDate(r.d) : '') + (r.b ? ' · bis ' + euro(r.b) : ''), href: partStale(r) && sg ? '#/wichteln/' + sg.id : '#/w/' + r.p, warn: partStale(r) }); });
  const t = today(); const xmas = new Date(t.getFullYear(), 11, 24); const xd = Math.round((xmas - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
  if (xd >= 0) list.push({ days: xd, text: 'Weihnachten', sub: 'Ideen finden', href: '#/finden' });
  return list.sort((a, b) => a.days - b.days);
}
const countBlock = (u) => `<span class="count${u.warn ? ' warn' : ''}" aria-hidden="true">${u.days >= 998 ? '<span>ohne</span><span>Datum</span>' : u.days === 0 ? '<b class="s">heute</b>' : `<b>${u.days}</b><span>${u.days === 1 ? 'Tag' : 'Tage'}</span>`}</span>`;
const RIBBONS = '<span class="ribbon-v" aria-hidden="true"></span><span class="ribbon-h" aria-hidden="true"></span>';
const cntTxt = (ideas) => { const n = ideas.filter((i) => i.status !== 'verschenkt').length; return n ? n + (n === 1 ? ' Idee' : ' Ideen') : 'Noch keine Ideen'; };
const initial = (name) => esc((name || '?').trim().charAt(0).toUpperCase() || '?');
const ICON_BOOK = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>';
const ICON_SAVE = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
const guideRow = () => `<details class="more-row"><summary>${ICON_BOOK}<span class="grow">Geschenk-Ratgeber</span><span class="muted small">${HUBS.length}</span></summary>
  <ul class="foot-links">${HUBS.map(([s, t]) => `<li><a href="geschenke/${s}.html">${esc(t)}</a></li>`).join('')}</ul></details>`;
const ICON_PHONE = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
const installRow = () => `<button type="button" class="more-link" id="install" data-act="install" ${installEvent ? '' : 'hidden'}>${ICON_PHONE}<span class="grow">Als App installieren</span></button>`;
const moreCard = (rows) => `<section class="section"><h2 class="h-small">Mehr</h2><div class="more-card">${rows}</div></section>`;
const footer = () => `<footer class="foot">
  <nav class="foot-band" aria-label="Rechtliches"><p class="foot-brand">wishes <span>· Geschenke ohne Stress.</span></p>
  <p class="foot-legal"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="werbehinweis.html">Werbehinweis</a><a href="bildnachweise.html">Bilder</a></p></nav>
</footer>`;

/* ===================== Ansichten ===================== */
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; const b = document.getElementById('install'); if (b) b.hidden = false; });

function viewHome() {
  if (!isFresh()) return viewPeople();
  return {
    title: 'Wishes – Wunschlisten, Geschenkideen & Wichteln ohne Anmeldung',
    tab: 'menschen',
    html: `<section class="hero">
      <span class="confetti c1" aria-hidden="true"></span><span class="confetti c2" aria-hidden="true"></span><span class="confetti c3" aria-hidden="true"></span>
      <h1>Geschenke ohne Stress.</h1>
      <p class="lead">Ideen finden, wichteln, Geburtstage merken. Ohne Anmeldung.</p>
    </section>
    <div class="home-sheet">
    <div class="tiles">
      <a class="tile tile-big t-stripes" href="#/menschen">${RIBBONS}<span class="tile-label"><strong>Ideen sammeln</strong><span class="small">Für deine Menschen, planen, teilen</span></span></a>
      <a class="tile t-dots" href="#/finden"><span class="tile-label"><strong>Ideen finden</strong><span class="small">Nach Interesse und Budget</span></span></a>
      <a class="tile t-checks" href="#/wichteln/neu"><span class="tile-label"><strong>Wichteln</strong><span class="small">Auslosen per Link</span></span></a>
    </div>
    ${moreCard(`<details class="more-row"><summary>${ICON_SPARK}<span class="grow">So funktioniert Wishes</span></summary><ol class="how-steps">
      <li><span><strong>Notiere Ideen</strong> für deine Menschen oder erst mal in „Allgemein“.</span></li>
      <li><span><strong>Lass dir Ideen vorschlagen</strong>, passend zu Interessen, Alter und Budget.</span></li>
      <li><span><strong>Behalte den Überblick</strong>: Idee, gekauft, verschenkt.</span></li></ol></details>` + guideRow() + installRow())}
    <p class="home-note">Deine Daten bleiben auf deinem Gerät. Kein Konto, keine Werbe-Cookies.</p>
    </div>`,
  };
}

/* ---------- Geschenkfinder ---------- */
const finder = { hobBase: [], open: '', name: '', rel: '', gender: '', age: '', budget: 30, interests: [], noGos: [], lastMinute: false, shown: [], results: [], showNoGos: false };
/* Schon für die gewählte Person gemerkte Ideen: bei einer neuen Suche nicht noch einmal vorschlagen */
let navCount = 0;
function savedForPerson() {
  const p = finder.pid && finder.name.trim() === finder.pidName ? person(finder.pid) : null;
  return new Set(p ? p.ideas.map((i) => i.title.toLowerCase()) : []);
}
function finderResults(reshuffle) {
  const saved = savedForPerson();
  const exclude = new Set(reshuffle ? finder.results.map((r) => r.title) : []);
  finder.results = E.suggest({ name: finder.name, interests: draft.f_interests, noGos: draft.f_noGos, budget: finder.budget, gender: finder.gender, age: finder.age, rel: finder.rel, lastMinute: finder.lastMinute, count: 20 + saved.size, exclude }).filter((r) => !saved.has(r.title.toLowerCase())).slice(0, 20);
  if (reshuffle && finder.results.length < 3) finder.results = E.suggest({ name: finder.name, interests: draft.f_interests, noGos: draft.f_noGos, budget: finder.budget, gender: finder.gender, age: finder.age, rel: finder.rel, lastMinute: finder.lastMinute, count: 20 + saved.size }).filter((r) => !saved.has(r.title.toLowerCase())).slice(0, 20);
}
/* Altersgruppen: Wert, Chip-Text, Text im Personenprofil */
const REL_GROUPS = [['partner', 'Partner/in'], ['eltern', 'Eltern'], ['grosseltern', 'Großeltern'], ['kind', 'Kind'], ['freunde', 'Freund:in'], ['kollegen', 'Kolleg:in']];
const REL_SUMMARY = { partner: 'für Partner/in', eltern: 'für Eltern', grosseltern: 'für Großeltern', kind: 'für ein Kind', freunde: 'für Freund:in', kollegen: 'für Kolleg:in' };
/* Beziehung aus dem Profil ableiten (Freitext „Beziehung“) */
const relGroup = (r) => { const t = r || '';
  if (/kolleg|chef|team|büro/i.test(t)) return 'kollegen';
  if (/beste[rn]? freund|kumpel|freunde\b|bekannt|nachbar/i.test(t)) return 'freunde';
  if (/partner|freundin\b|freund\b|ehe|frau\b|mann\b|verlobt|schatz/i.test(t)) return 'partner';
  if (/oma|opa|großeltern|grosseltern|großmutter|großvater/i.test(t)) return 'grosseltern';
  if (/mutter|vater|mama|papa|eltern/i.test(t)) return 'eltern';
  if (/kind|sohn|tochter|enkel|neffe|nichte|patenkind/i.test(t)) return 'kind';
  return ''; };
const AGE_GROUPS = [['kid', 'Kind', 'Kind (bis 12)'], ['teen', 'Teen', 'Teenager (13–17)'], ['young', '18–29', '18–29 Jahre'], ['mid', '30–59', '30–59 Jahre'], ['old', '60+', '60 Jahre oder älter']];
const AGE_SUMMARY = { kid: 'für ein Kind', teen: 'für einen Teenager', young: '18–29 Jahre', mid: '30–59 Jahre', old: 'ab 60' };
/* Alter einer Person: aus dem Geburtsjahr, sonst die gewählte Altersspanne */
function personAge(p) {
  const b = parseDate(p.birthday);
  if (b && b.y > 1900) { const t = today(); return t.getFullYear() - b.y - (new Date(t.getFullYear(), b.m, b.d) > t ? 1 : 0); }
  return p.ageRange || '';
}
/* Kompakte Filterzeile im Finder: ein Tipp klappt die jeweilige Auswahl auf */
function facetData() {
  const anon = !(finder.pid && finder.name.trim() === finder.pidName);
  /* Mit Person aus der Liste: nur Für wen und Budget (Hobbys als eigene Reihe darunter), der Rest kommt aus dem Profil.
     Ohne Person zusätzlich Alter und Beziehung, weil sie die Treffer am stärksten ändern (Kinder-, Senioren-, Partner-Ideen). */
  const h = draft.f_interests || []; const base = finder.hobBase || [];
  const all = base.length > 1 && base.every((x) => h.includes(x));
  return [
    ['who', finder.name.trim() ? 'Für ' + finder.name.trim() : 'Für wen?', !!finder.name.trim()],
    ['budget', finder.budget ? 'bis ' + finder.budget + ' €' : 'Budget', !!finder.budget],
    ['hob', all ? 'Alle Interessen' : h.length ? h.slice(0, 2).join(', ') + (h.length > 2 ? ' +' + (h.length - 2) : '') : 'Interessen', h.length > 0],
    ...(anon ? [['age', finder.age ? (AGE_GROUPS.find((a) => a[0] === finder.age) || [])[1] : 'Alter', !!finder.age],
      ['rel', finder.rel ? REL_GROUPS.find((r) => r[0] === finder.rel)[1] : 'Beziehung', !!finder.rel]] : []),
  ];
}
/* „+ Hobby“: kleines Feld unter der Hobby-Reihe (Personenseite und Finder), mit Suche und Vorschlägen */
const hobAdd = { where: '' };
function hobAddCtx(where) {
  if (where === 'li') { const l = listOf(listState.id); const p = l && l.p; return p ? { p, have: p.interests, gender: p.gender, age: personAge(p), who: p.self ? 'dir' : p.name } : null; }
  const anon = !(finder.pid && finder.name.trim() === finder.pidName);
  const p = anon ? null : person(finder.pid);
  return { p, have: finder.hobBase || [], gender: finder.gender, age: finder.age, who: p ? (p.self ? 'dir' : p.name) : '' };
}
function hobSuggHtml(where, q) {
  const c = hobAddCtx(where); if (!c) return '';
  const have = c.have.map((x) => norm(x));
  let list;
  if (q.trim()) { const r = E.searchInterests(q); list = r.direct.concat(r.related); if (!r.direct.length) list.unshift(q.trim()); }
  else list = E.popularInterests(c.gender, c.age);
  return list.filter((x) => !have.includes(norm(x))).slice(0, 6).map((h) => `<button type="button" class="chip chip-s" data-act="hob-pick" data-w="${where}" data-v="${esc(h)}">+ ${esc(h)}</button>`).join('');
}
function hobAddPanel(where) {
  if (hobAdd.where !== where) return '';
  const c = hobAddCtx(where); if (!c) return '';
  const lbl = c.who === 'dir' ? 'Was magst du noch?' : c.who ? 'Was mag ' + esc(c.who) + ' noch?' : 'Welches Interesse?';
  return `<div class="hob-add" id="hob-add-${where}"><label class="hob-add-l" for="hob-q">${lbl}</label>
    <input id="hob-q" class="input search-input" type="text" placeholder="Interesse suchen, z. B. Grillen" autocomplete="off" enterkeyhint="done" data-enter="hob-enter" data-w="${where}">
    <div class="chips" id="hob-sugg" aria-live="polite">${hobSuggHtml(where, '')}</div>
    ${c.p ? `<p class="hint">Wird in ${c.who === 'dir' ? 'deinem' : esc(c.who) + 's'} Profil gespeichert.</p>` : ''}</div>`;
}
function hobAddToggle(where) {
  hobAdd.where = hobAdd.where === where ? '' : where;
  if (where === 'li') render(true); else refreshFacets();
  if (hobAdd.where) { const i = document.getElementById('hob-q'); if (i) i.focus({ preventScroll: true }); }
}
function hobAddValue(where, v) {
  v = (E.ALL_INTERESTS.find((x) => norm(x) === norm(v)) || v).trim(); if (!v) return;
  const c = hobAddCtx(where); if (!c) return;
  if (c.p && !c.p.interests.some((x) => norm(x) === norm(v))) { c.p.interests.push(v); save(); }
  hobAdd.where = '';
  if (where === 'li') { render(true); toast(v + ' hinzugefügt'); return; }
  finder.hobBase = finder.hobBase || [];
  if (!finder.hobBase.includes(v)) finder.hobBase.push(v);
  const list = draft.f_interests; if (!list.includes(v)) list.push(v);
  refreshChips('f_interests'); onDraftChange('f_interests');
  toast(v + ' hinzugefügt');
}
document.addEventListener('input', (e) => { if (e.target.id === 'hob-q') { const b = document.getElementById('hob-sugg'); if (b) b.innerHTML = hobSuggHtml(e.target.dataset.w, e.target.value); } });
/* Hobby-Reihe wie auf der Personenseite: „Alle“ oder genau ein Hobby, „+ Anderes“ öffnet die Suche */
function hobRowHtml() {
  const base = finder.hobBase || []; const sel = draft.f_interests || [];
  const all = base.length > 0 && base.every((x) => sel.includes(x));
  const chips = base.map((h) => `<button type="button" class="chip chip-s" aria-pressed="${base.length === 1 ? sel.includes(h) : !all && sel.includes(h)}" data-act="f-hob" data-v="${esc(h)}">${esc(h)}</button>`).join('');
  return (base.length > 1 ? `<button type="button" class="chip chip-s" aria-pressed="${all}" data-act="f-hob" data-v="">Alle</button>` : '') + chips +
    `<button type="button" class="chip chip-s chip-add" data-act="hob-add" data-w="f" aria-expanded="${hobAdd.where === 'f'}">+ Interesse</button>`;
}
const facetsHtml = () => facetData().map(([k, label, on]) => `<button type="button" class="facet${on ? ' on' : ''}" data-act="f-facet" data-v="${k}" aria-expanded="${finder.open === k}" aria-controls="fp-${k}">${esc(label)}<span class="facet-c" aria-hidden="true">${finder.open === k ? '▴' : '▾'}</span></button>`).join('');
function refreshFacets(focus) {
  const box = document.getElementById('f-facets'); if (!box) return;
  box.innerHTML = facetsHtml();
  const hr = document.getElementById('f-hobs'); if (hr) hr.innerHTML = hobRowHtml();
  const ha = document.getElementById('f-hobadd'); if (ha) ha.innerHTML = hobAddPanel('f');
  document.querySelectorAll('.fpanel').forEach((el) => { el.hidden = el.id !== 'fp-' + finder.open; });
  if (focus) { const b = box.querySelector('[data-v="' + focus + '"]'); if (b) b.focus({ preventScroll: true }); }
}
/* Nur die Anzahl: die Filter stehen schon in den Chips darüber */
function finderSummary() {
  return finder.results.length + (finder.results.length === 1 ? ' Idee' : ' Ideen');
}
/* Keine Treffer: ehrlich sagen und die Idee direkt selbst eintragen lassen */
function finderEmptyHtml() {
  const own = draft.f_interests.filter((v) => !E.ALL_INTERESTS.includes(v));
  const term = own[0] || draft.f_interests[0] || '';
  const base = { name: finder.name, interests: draft.f_interests, gender: finder.gender, age: finder.age, rel: finder.rel, lastMinute: finder.lastMinute, count: 1 };
  const hint = finder.budget && E.suggest(Object.assign({}, base, { noGos: draft.f_noGos, budget: 0 })).length ? 'Mit einem höheren Budget gibt es Treffer.'
    : draft.f_noGos.length && E.suggest(Object.assign({}, base, { noGos: [], budget: finder.budget })).length ? 'Ohne deine No-Gos gibt es Treffer.' : '';
  return `<div class="empty f-empty"><p><strong>Leider keine passende Idee${term ? ' zu „' + esc(term) + '“' : ''}.</strong></p>
    ${hint ? `<p class="hint">${hint}</p>` : ''}
    <form data-form="f-own" class="quick"><label class="sr-only" for="f-own">Eigene Idee eintragen</label><input id="f-own" class="input" name="title" value="${esc(term)}" placeholder="Eigene Idee eintragen …" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn">Selbst eintragen</button></form></div>`;
}
function finderResultsHtml(freshFrom) {
  if (!finder.results.length && draft.f_interests.length) return finderEmptyHtml();
  return `<div class="res-head"><p class="result-summary" id="f-summary">${esc(finderSummary())}</p><span id="saved-bar" hidden></span></div>
    ${ideasList(finder.results, finder.name, '', { nope: 'f-nope', freshFrom })}
    ${finder.results.length ? `${finder.noMore ? '<p class="hint center">Das waren alle passenden Ideen.</p>' : '<button type="button" class="btn btn-ghost wide" data-act="f-more">10 weitere Ideen</button>'}` : ''}`;
}
/* Mehr Ideen unten anhängen, statt die Liste zu ersetzen */
function finderMore() {
  const opts = { name: finder.name, interests: draft.f_interests, noGos: draft.f_noGos, budget: finder.budget, gender: finder.gender, age: finder.age, rel: finder.rel, lastMinute: finder.lastMinute };
  const ex = new Set(finder.results.map((r) => r.title).concat([...(finder.nope || [])]));
  const saved = savedForPerson();
  const add = E.suggest(Object.assign({}, opts, { count: 10 + saved.size, exclude: ex })).filter((r) => !saved.has(r.title.toLowerCase())).slice(0, 10);
  const from = finder.results.length;
  finder.results = finder.results.concat(add);
  if (add.length < 10) finder.noMore = true;
  return from;
}
function updateFinder(reshuffle) {
  finderResults(reshuffle); finder.noMore = false; finder.nope = new Set();
  refreshFacets();
  const rb = document.getElementById('f-reset'); if (rb) rb.hidden = !(finder.name || finder.gender || finder.age || finder.rel || draft.f_interests.length || draft.f_noGos.length || finder.lastMinute);
  finder.key = JSON.stringify([finder.name, finder.gender, finder.age, draft.f_interests, draft.f_noGos, finder.budget, finder.lastMinute, finder.rel]);
  const r = document.getElementById('f-results');
  if (r) { r.innerHTML = finderResultsHtml(); savedBar(); }
  const j = document.getElementById('f-jump');
  if (j) {
    j.textContent = finder.results.length ? 'Zu deinen Ideen ↓' : 'Keine Treffer – Auswahl anpassen';
  }
  floatHint('f-res-h', finder.results.length ? finder.results.length + ' Ideen aktualisiert – ansehen ↓' : 'Keine Treffer – Auswahl anpassen');
  const ic = document.querySelector('.inline-count'); if (ic && !finder.results.length) ic.textContent = 'Keine Treffer – Auswahl anpassen';
}
function viewFinder(q) {
  if (q.reset) {
    const prev = { name: finder.name, gender: finder.gender, age: finder.age, rel: finder.rel, interests: finder.interests.slice(), noGos: finder.noGos.slice(), lastMinute: finder.lastMinute, budget: finder.budget };
    Object.assign(finder, { name: '', gender: '', age: '', rel: '', interests: [], noGos: [], lastMinute: false, budget: 30, key: '', pid: '', pidName: '', occ: '', hobBase: [], open: '' }); history.replaceState(null, '', '#/finden');
    setTimeout(() => { window.scrollTo(0, 0); const fn = document.getElementById('f-name'); if (fn) fn.focus({ preventScroll: true }); }, 0);
    if (prev.name || prev.gender || prev.age || prev.rel || prev.interests.length || prev.noGos.length || prev.lastMinute) setTimeout(() => toast('Neue Suche gestartet', () => { Object.assign(finder, prev, { key: '' }); render(true); }), 0);
  }
  draft = { f_interests: finder.interests, f_noGos: finder.noGos };
  /* Einstieg mit Vorauswahl, z. B. von den Ratgeber-Seiten: #/finden?budget=200&rel=eltern&gender=m&age=old&hobby=Garten&erlebnis=1 */
  if (!q.person && (q.rel || q.budget || q.gender || q.age || q.hobby || q.erlebnis)) {
    Object.assign(finder, { name: '', gender: '', age: '', rel: '', noGos: [], lastMinute: false, key: '', open: '', pid: '', pidName: '', occ: '' });
    if (REL_GROUPS.some((r) => r[0] === q.rel)) finder.rel = q.rel;
    finder.budget = BUDGETS.includes(Number(q.budget)) ? Number(q.budget) : q.budget === '0' ? 0 : 30;
    if (q.gender === 'f' || q.gender === 'm') finder.gender = q.gender;
    if (AGE_GROUPS.some((x) => x[0] === q.age)) finder.age = q.age;
    finder.interests = q.hobby ? [E.ALL_INTERESTS.find((x) => x.toLowerCase() === String(q.hobby).toLowerCase())].filter(Boolean) : [];
    finder.hobBase = finder.interests.slice();
    if (q.erlebnis) finder.lastMinute = true;
    draft = { f_interests: finder.interests, f_noGos: finder.noGos };
    history.replaceState(null, '', '#/finden');
  }
  if (q.person) {
    const p = q.person === ME ? ensureSelf() : person(q.person);
    if (p) {
      finder.name = p.self ? 'mich' : p.name; finder.pid = p.id; finder.pidName = finder.name; finder.occ = q.occ || '';
      draft.f_interests = finder.interests = p.interests.slice(); draft.f_noGos = finder.noGos = p.noGos.slice();
      finder.hobBase = p.interests.slice();
      const pb = personBudget(p, finder.occ); if (pb) finder.budget = BUDGETS.slice().sort((a, b) => a - b).find((b) => b >= pb) || BUDGETS[BUDGETS.length - 1];
      finder.gender = p.gender || '';
      finder.age = E.ageGroup(personAge(p));
      finder.rel = relGroup(p.relation);
      if (q.hobby) { draft.f_interests = finder.interests = [q.hobby]; if (!finder.hobBase.includes(q.hobby)) finder.hobBase.push(q.hobby); }
      finder.open = '';
    }
  }
  const key = JSON.stringify([finder.name, finder.gender, finder.age, draft.f_interests, draft.f_noGos, finder.budget, finder.lastMinute, finder.rel]);
  /* Neu auf die Seite gekommen: inzwischen Gemerktes ausblenden (direkt nach dem Merken bleibt es mit Haken stehen) */
  if (finder.seenNav !== navCount) {
    finder.seenNav = navCount;
    const saved = savedForPerson();
    if (saved.size && finder.results.some((r) => saved.has(r.title.toLowerCase()))) finder.key = '';
  }
  if (key !== finder.key || !finder.results.length) { finderResults(false); finder.key = key; }
  const ageBtns = AGE_GROUPS.concat([['', 'egal']]).map(([v, l]) => `<button type="button" class="chip" aria-pressed="${finder.age === v}" data-act="f-age" data-v="${v}">${l}</button>`).join('');
  const relBtns = REL_GROUPS.concat([['', 'egal']]).map(([v, l]) => `<button type="button" class="chip" aria-pressed="${finder.rel === v}" data-act="f-rel" data-v="${v}">${l}</button>`).join('');
  const budgetBtns = BUDGETS.map((b) => `<button type="button" class="chip" aria-pressed="${finder.budget === b}" data-act="f-budget" data-v="${b}">bis ${b} €</button>`).join('') +
    `<button type="button" class="chip" aria-pressed="${!finder.budget}" data-act="f-budget" data-v="0">egal</button>`;
  return {
    title: 'Geschenkfinder – Wishes',
    tab: 'finden',
    html: `<div class="row gap wrap head-row"><h1 class="grow">Geschenk finden</h1><a class="btn btn-ghost btn-small" id="f-reset" href="#/finden?reset=1" ${finder.name || finder.gender || finder.age || finder.rel || finder.interests.length || finder.noGos.length || finder.lastMinute ? '' : 'hidden'}>Neue Suche</a></div>
    <div class="facets" id="f-facets" role="group" aria-label="Filter">${facetsHtml()}</div>
    <div class="finder">
      <div class="fpanel" id="fp-who" ${finder.open === 'who' ? '' : 'hidden'}>
      ${data.people.length ? `<div class="field"><p class="label-like" id="f-people-l">Für jemanden aus deiner Liste?</p><div class="chips" role="group" aria-labelledby="f-people-l">${others().concat(selfP() ? [selfP()] : []).map((p) => `<a class="chip" href="${q.person === p.id ? '#/finden?reset=1' : '#/finden?person=' + p.id}" ${q.person === p.id || finder.pid === p.id ? 'aria-current="true"' : ''}>${esc(label(p))}</a>`).join('')}</div><p class="hint">Übernimmt Interessen, Alter und Budget aus dem Profil.</p></div>` : ''}
      <div class="field"><label for="f-name">${data.people.length ? 'Oder für jemand anderen' : 'Für wen?'} <span class="opt">(optional)</span></label>
        <input id="f-name" class="input" placeholder="z. B. Mama oder Jonas" value="${esc(finder.name)}" data-live="f-name" autocomplete="off"><p class="hint" id="f-match"></p></div></div>
      <div hidden>${chipGroup('f_interests', 'Was mag die Person?', '')}</div>
      <fieldset class="fpanel field" id="fp-age" ${finder.open === 'age' ? '' : 'hidden'}><legend class="sr-only">Alter</legend><div class="chips" role="group">${ageBtns}</div></fieldset>
      <fieldset class="fpanel field" id="fp-rel" ${finder.open === 'rel' ? '' : 'hidden'}><legend class="sr-only">Beziehung</legend><div class="chips" role="group">${relBtns}</div></fieldset>
      <div class="fpanel field" id="fp-hob" ${finder.open === 'hob' ? '' : 'hidden'}><div class="chips hob-filter f-hobs" id="f-hobs" role="group" aria-label="Nach Interessen filtern">${hobRowHtml()}</div>
        <div id="f-hobadd">${hobAddPanel('f')}</div><p class="hint">Mehrere antippen geht auch.</p></div>
      <fieldset class="fpanel field" id="fp-budget" ${finder.open === 'budget' ? '' : 'hidden'}><legend class="sr-only">Budget</legend><div class="chips" role="group">${budgetBtns}</div></fieldset>
    </div>
    <section class="section" aria-labelledby="f-res-h"><h2 id="f-res-h" class="sr-only">Ideen</h2>
      <div id="f-results" aria-live="polite">${finderResultsHtml()}</div>
      ${adNote}
    </section>`,
  };
}

/* ---------- Wichteln ---------- */
const sentCount = (g) => g.people.filter((n) => (g.sent || {})[n]).length;
const ICON_SEND = svgI('<path d="M4 12l16-8-6 16-3-7z"/><path d="M11 13l9-9"/>');
const ICON_SHUFFLE = svgI('<path d="M3 7h3c5 0 7 10 12 10h3"/><path d="M3 17h3c1.6 0 2.9-1 4-2.4"/><path d="M14 9.4C15.1 8 16.4 7 18 7h3"/><path d="M19 4l3 3-3 3"/><path d="M19 14l3 3-3 3"/>');
const ICON_COPY = svgI('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>');
const moreLink = (href, icon, label, sub) => `<a class="more-link" href="${href}">${icon}<span class="grow">${esc(label)}${sub ? `<span class="muted small">${esc(sub)}</span>` : ''}</span></a>`;
const wichtelGuide = () => `<details class="more-row"><summary>${ICON_BOOK}<span class="grow">Ideen bis 10 oder 20 €</span></summary>
  <ul class="foot-links">${HUBS.filter(([s]) => s.startsWith('wichtel')).map(([s, t]) => `<li><a href="geschenke/${s}.html">${esc(t)}</a></li>`).join('')}</ul></details>`;
const wichtelHow = (open) => `<details class="more-row"${open ? ' open' : ''}><summary>${ICON_SHUFFLE}<span class="grow">So geht’s</span></summary>
  <ol class="w-steps"><li><strong>Namen eintragen</strong>, Budget und Datum festlegen. Paare können sich ausschließen.</li>
  <li><strong>Auslosen.</strong> Du siehst selbst nicht, wer wen hat.</li>
  <li><strong>Links verschicken</strong>, z. B. per WhatsApp. Jede Person deckt ihren Wichtel selbst auf und bekommt Ideen im Budget.</li></ol>
  <p class="hint">Kein Konto, keine E-Mail-Adressen. Deinen eigenen Wunschzettel findest du unter <a href="#/menschen">Meine Menschen</a>.</p></details>`;
function viewWichtelList() {
  const parts = participations();
  const hasDraft = !!readDrafts()['#/wichteln/neu'];
  const empty = !data.groups.length && !parts.length && !hasDraft;
  return {
    title: 'Wichteln online auslosen – Wishes',
    tab: 'wichteln',
    html: `<h1>Wichteln</h1>
    <form data-form="w-quick" class="quick"><label class="sr-only" for="wq-name">Neue Runde</label><input id="wq-name" class="input" name="title" placeholder="Neue Runde, z. B. Familie …" autocomplete="off" enterkeyhint="go"><button type="submit" class="btn quick-btn" aria-label="Neue Wichtelrunde anlegen">+</button></form>
    ${empty ? `<p class="lead w-lead">Namen eintragen, auslosen, jeder Person ihren Link schicken. Ohne Anmeldung.</p>` : ''}
    ${hasDraft ? `<ul class="list section-s"><li class="list-row w-draft"><a class="grow w-draft-a" href="#/wichteln/neu"><span class="avatar" aria-hidden="true">${ICON_EDIT}</span><span class="grow"><strong>Angefangene Runde</strong><span class="muted small">Weitermachen, wo du warst</span></span></a><button type="button" class="ic-btn ic-s" data-act="draft-new" aria-label="Angefangene Runde verwerfen" title="Verwerfen">✕</button></li></ul>` : ''}
    ${parts.length ? `<section class="section-s" aria-labelledby="wp-h"><h2 class="h-small" id="wp-h">Hier machst du mit</h2><ul class="list">${parts.map((r) => {
      const st = partStale(r); const n = daysUntilDate(r.d);
      return `<li><a class="list-row" href="#/w/${r.p}">${n != null && n >= 0 && !st ? countBlock({ days: n }) : '<span class="avatar av-gift" aria-hidden="true"></span>'}<span class="grow">${st ? `<strong>Dein Wichtel in „${esc(r.g)}“</strong><span class="muted small"><span class="hint-dot" aria-hidden="true"></span> Neu ausgelost – frag nach deinem neuen Link</span>` : `<strong>Du beschenkst ${esc(r.t)}</strong><span class="muted small">${esc(r.g)}${r.b ? ' · bis ' + euro(r.b) : ''}</span>`}</span></a></li>`;
    }).join('')}</ul></section>` : ''}
    ${data.groups.length ? `<section class="section-s" aria-labelledby="wg-h"><h2 class="h-small" id="wg-h">Deine Runden</h2><ul class="list">${data.groups.slice().reverse().map((g) => {
      const s = sentCount(g); const n = daysUntilDate(g.date); const all = s === g.people.length;
      return `<li><a class="list-row" href="#/wichteln/${g.id}">${n != null && n >= 0 ? countBlock({ days: n }) : '<span class="avatar av-gift" aria-hidden="true"></span>'}<span class="grow"><strong>${esc(g.name)}</strong><span class="muted small">${all ? '✓ Alle ' + g.people.length + ' Links verschickt' : `<span class="hint-dot" aria-hidden="true"></span> ${s} von ${g.people.length} Links verschickt`}</span></span></a></li>`;
    }).join('')}</ul></section>` : ''}
    ${moreCard(wichtelHow(empty) + wichtelGuide())}`,
  };
}
function nameRow(i, v) {
  return `<li class="name-row list-row"><span class="avatar" aria-hidden="true">${v.trim() ? initial(v) : '?'}</span><label class="sr-only" for="wn-${i}">Name ${i + 1}</label>
    <input id="wn-${i}" class="input name-in" name="pname" value="${esc(v)}" placeholder="Name" autocomplete="off" enterkeyhint="next" data-live="w-names">
    <button type="button" class="ic-btn ic-s ic-x" data-act="w-remove" aria-label="${v.trim() ? esc(v.trim()) : 'Name ' + (i + 1)} entfernen">✕</button></li>`;
}
function exclRow(i, pair, names) {
  const opts = (sel, skip) => '<option value="">wählen</option>' + names.filter((n) => !skip || n !== skip).map((n) => `<option ${n === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');
  return `<li class="row gap excl-row"><label class="sr-only" for="wx-a-${i}">Erste Person</label><select id="wx-a-${i}" class="input" name="xa" aria-label="${i + 1}. Paar, erste Person">${opts(pair[0])}</select>
    <span aria-hidden="true">⇄</span><label class="sr-only" for="wx-b-${i}">Zweite Person</label><select id="wx-b-${i}" class="input" name="xb" aria-label="${i + 1}. Paar, zweite Person">${opts(pair[1], pair[0])}</select>
    <button type="button" class="ic-btn ic-s ic-x" data-act="w-excl-remove" aria-label="${pair[0] && pair[1] ? 'Paar ' + esc(pair[0]) + ' und ' + esc(pair[1]) + ' entfernen' : (i + 1) + '. Paar entfernen'}">✕</button></li>`;
}
function nameCount() {
  const n = readNames().filter((x) => x.trim()).length;
  const el = document.getElementById('w-count'); if (el) el.textContent = n ? n + ' dabei' + (n < 3 ? ' · mindestens 3' : '') : 'mindestens 3, du selbst eingeschlossen';
}
function viewWichtelNew(editId, q) {
  const d = new Date(); const xmas = d.getFullYear() + '-12-24';
  const g = editId ? group(editId) : null;
  if (editId && !g) return viewNotFound('Diese Wichtelrunde gibt es auf diesem Gerät nicht (mehr).');
  const meName = selfP() && selfP().name ? selfP().name : '';
  draft = { wNames: g ? g.people.slice() : (meName ? [meName] : []), wExcl: g ? (g.excl || []).map((x) => x.slice()) : [], wEdit: g ? g.id : '' };
  const dateVal = g ? g.date : (d.getMonth() === 11 && d.getDate() > 24 ? '' : xmas);
  const presetName = g ? g.name : String((q && q.name) || '').slice(0, 60);
  return {
    title: (g ? g.name + ' bearbeiten' : 'Neue Wichtelrunde') + ' – Wishes',
    tab: 'wichteln',
    after: () => { refreshExcl(); nameCount(); },
    html: `<div class="li-head"><a class="ic-back" href="${g ? '#/wichteln/' + g.id : '#/wichteln'}" aria-label="Zurück">←</a><span class="avatar av-gift" aria-hidden="true"></span><div class="grow"><h1>${g ? esc(g.name) : presetName ? esc(presetName) : 'Neue Runde'}</h1><p class="muted small li-sub">${g ? 'Bearbeiten' : presetName ? 'Neue Wichtelrunde' : 'Wichteln'}</p></div></div>
    ${g && sentCount(g) ? `<p class="card warn w-note">Nach dem Speichern wird neu ausgelost. Schick danach allen den neuen Link.</p>` : ''}
    <form data-form="wichtel" novalidate>
      <div id="w-errors"></div>
      <fieldset class="field w-who"><legend>Wer macht mit? <span class="opt" id="w-count"></span></legend>
        <div class="quick w-add"><label class="sr-only" for="w-new">Name hinzufügen</label><input id="w-new" class="input" placeholder="Name eintragen …" autocomplete="off" enterkeyhint="done" data-enter="w-new" data-live="w-new"><button type="button" class="btn quick-btn" data-act="w-add" aria-label="Name hinzufügen">+</button></div>
        <ol class="name-list" id="w-names">${draft.wNames.map((v, i) => nameRow(i, v)).join('')}</ol>
        <p class="hint w-paste">Tipp: Mehrere Namen auf einmal mit Komma, z. B. „Anna, Ben, Clara“.</p></fieldset>
      <div class="w-set">
        <div class="field"><label for="w-budget">Budget</label><div class="input-unit"><input id="w-budget" type="number" inputmode="numeric" min="1" step="1" class="input" name="gbudget" value="${esc(g ? g.budget : 20)}" placeholder="frei"><span>€</span></div></div>
        <div class="field"><label for="w-date">Bescherung</label><input id="w-date" type="date" class="input" name="gdate" min="${localIso()}" value="${esc(dateVal)}"></div>
      </div>
      <div class="field"><label for="w-name">Name der Runde <span class="opt">(optional)</span></label><input id="w-name" class="input" name="gname" value="${esc(presetName)}" placeholder="Wichteln ${d.getFullYear()}" autocomplete="off"></div>
      <div class="more-card section-s"><details class="more-row" ${draft.wExcl.length ? 'open' : ''}><summary>${svgI('<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-3 2.2-5 5-5s5 2 5 5M11 20c0-3 2.2-5 5-5s5 2 5 5"/>')}<span class="grow">Paare ausschließen <span class="opt" id="excl-count">${draft.wExcl.length ? '(' + draft.wExcl.length + ')' : ''}</span></span></summary>
        <p class="hint">Diese zwei ziehen sich nicht gegenseitig, praktisch für Paare.</p>
        <ul class="excl-list" id="w-excl"></ul>
        <button type="button" class="add-link" data-act="w-excl-add">+ Paar hinzufügen</button></details></div>
      <button type="submit" class="btn wide w-go">${ICON_SHUFFLE}<span>${g ? 'Speichern und neu auslosen' : 'Auslosen'}</span></button>
    </form>`,
  };
}
/* Wer gerade auf „Absenden“ tippt, soll den Knopf nicht durch nachrutschende Fehlermeldungen verfehlen:
   In dem Moment übernimmt die Prüfung beim Absenden. */
let submitPressing = false;
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest && e.target.closest('button[type="submit"], .btn')) { submitPressing = true; setTimeout(() => { submitPressing = false; }, 700); }
}, true);
/* Sofort-Prüfung beim Verlassen eines Feldes: doppelte Namen, Budget */
function checkWichtelInline() {
  if (submitPressing) return;
  const seen = {};
  document.querySelectorAll('#w-names input').forEach((i) => {
    const k = i.value.trim().toLowerCase();
    if (k && seen[k]) setFieldError(i, '„' + i.value.trim() + '“ steht schon in der Liste. Ergänze z. B. den Nachnamen.');
    else if (document.getElementById('err-' + i.id)) clearFieldError(i);
    if (k) seen[k] = 1;
  });
  checkBudget(document.getElementById('w-budget'));
}
function checkBudget(b) {
  if (!b || submitPressing) return;
  if (b.value !== '' && !(Number(b.value) >= 1)) setFieldError(b, 'Das Budget muss mindestens 1 € sein – oder lass das Feld leer.');
  else if (document.getElementById('err-' + b.id)) clearFieldError(b);
}
/* „Ben, Clara, David“ in einem Feld → drei Zeilen */
function splitNameField(input) {
  if (!document.contains(input)) return;
  const parts = input.value.split(/[\r\n,;]+/).map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) { input.value = parts[0] || ''; return; }
  const names = readNames(); const i = [...document.querySelectorAll('#w-names input')].indexOf(input);
  names.splice(i, 1, ...parts);
  while (names.length > 3 && !names[names.length - 1].trim()) names.pop();
  document.getElementById('w-names').innerHTML = names.map((v, k) => nameRow(k, v)).join('');
  refreshExcl();
  checkWichtelInline();
  const empty = [...document.querySelectorAll('#w-names input')].find((x) => !x.value.trim());
  (empty || document.querySelector('[data-act="w-add"]')).focus();
  toast('„' + parts.join('“, „') + '“ auf ' + parts.length + ' Felder aufgeteilt');
}
function readNames() { return [...document.querySelectorAll('#w-names input')].map((i) => i.value); }
function readExcl() { return [...document.querySelectorAll('#w-excl li')].map((li) => [li.querySelector('[name=xa]').value, li.querySelector('[name=xb]').value]); }
function refreshExcl() {
  const ul = document.getElementById('w-excl'); if (!ul) return;
  const cnt = document.getElementById('excl-count'); if (cnt) cnt.textContent = draft.wExcl.length ? '(' + draft.wExcl.length + ')' : '(optional)';
  if (draft.wExcl.length) { const det = ul.closest('details'); if (det) det.open = true; }
  const names = readNames().map((n) => n.trim()).filter(Boolean);
  ul.innerHTML = draft.wExcl.map((p, i) => exclRow(i, p, names)).join('');
}
function draw(names, excl) {
  const bad = (a, b) => a === b || excl.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (let attempt = 0; attempt < 5000; attempt++) {
    const perm = names.slice();
    for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    if (names.every((n, i) => !bad(n, perm[i]))) { const out = {}; names.forEach((n, i) => { out[n] = perm[i]; }); return out; }
  }
  return null;
}
function wichtelPayload(g, giver) {
  return encode({ v: 1, id: g.id.slice(-6), g: g.name, d: g.date, b: g.budget, f: giver, t: g.pairs[giver], at: g.drawnAt || '', ts: g.drawnTs || 0 });
}
function viewWichtelGroup(id) {
  const g = group(id);
  if (!g) return viewNotFound('Diese Wichtelrunde gibt es auf diesem Gerät nicht (mehr).');
  const sent = g.sent || {};
  const s = sentCount(g); const total = g.people.length;
  const next = g.people.find((n) => !sent[n]);
  const days = daysUntilDate(g.date);
  const meName = selfP() && selfP().name ? selfP().name.trim().toLowerCase() : '';
  const sub = [g.budget ? euro(g.budget) : 'Budget frei', g.date ? (days != null && days >= 0 ? inDays(days) : new Date(g.date + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })) : ''].filter(Boolean).join(' · ');
  return {
    title: g.name + ' – Wichteln – Wishes',
    tab: 'wichteln',
    html: `<div class="li-head"><a class="ic-back" href="#/wichteln" aria-label="Zurück zu Wichteln">←</a><span class="avatar av-gift" aria-hidden="true"></span><div class="grow"><h1>${esc(g.name)}</h1><p class="muted small li-sub">${esc(sub)}</p></div>
      <details class="dd"><summary class="ic-btn" aria-label="Mehr zu ${esc(g.name)}" title="Mehr">${ICON_MORE}</summary><div class="dd-menu">
        <a class="dd-item" href="#/wichteln/${g.id}/bearbeiten">${ICON_EDIT}<span>Bearbeiten</span></a>
        <button type="button" class="dd-item" data-act="w-copymsg" data-g="${g.id}">${ICON_COPY}<span>Text für die Gruppe kopieren</span></button>
        <button type="button" class="dd-item" data-act="w-redraw" data-g="${g.id}">${ICON_SHUFFLE}<span>Neu auslosen</span></button>
        <button type="button" class="dd-item" data-act="w-delete" data-g="${g.id}">${ICON_TRASH}<span>Runde löschen</span></button>
        ${(g.excl || []).length ? `<div class="dd-facts"><p><strong>Paare:</strong> ${g.excl.map(([a2, b2]) => esc(a2) + ' ⇄ ' + esc(b2)).join(', ')}</p></div>` : ''}
      </div></details></div>
    <div class="w-prog" role="status"><div class="w-bar" aria-hidden="true"><i style="width:${Math.round((s / total) * 100)}%"></i></div><p class="small"><strong>${s} von ${total}</strong> Links verschickt</p></div>
    ${next ? `<button type="button" class="btn wide w-next" data-act="w-send" data-g="${g.id}" data-n="${esc(next)}">${ICON_SEND}<span>Link an ${esc(next)} senden</span></button>
      ${s ? '' : '<p class="hint w-explain">Ausgelost. Jede Person bekommt ihren eigenen Link und sieht nur, wen sie beschenkt. Du siehst es nicht.</p>'}`
      : '<p class="card soft w-done">Alle Links sind raus. Jetzt nur noch Geschenke besorgen. 🎁</p>'}
    <ul class="list w-people">${g.people.map((n) => {
      const st = (g.stale || []).includes(n) && !sent[n];
      const isMe = meName && n.trim().toLowerCase() === meName;
      return `<li class="list-row w-person${sent[n] ? ' is-sent' : ''}"><span class="avatar" aria-hidden="true">${initial(n)}</span>
      <span class="grow"><strong>${esc(n)}${isMe ? '<span class="me-tag">ich</span>' : ''}</strong>
        <button type="button" class="w-stat small" data-act="w-toggle" data-g="${g.id}" data-n="${esc(n)}" aria-pressed="${!!sent[n]}" aria-label="${esc(n)}: ${sent[n] ? 'Link verschickt. Antippen, um es zurückzunehmen' : 'als verschickt abhaken'}">${sent[n] ? '✓ verschickt' : `<span class="hint-dot" aria-hidden="true"></span> ${st ? 'neu senden' : 'noch offen'}`}</button></span>
      <button type="button" class="ic-btn ic-s" data-act="w-copy" data-g="${g.id}" data-n="${esc(n)}" aria-label="Link für ${esc(n)} kopieren" title="Link kopieren">${ICON_LINK}</button>
      <button type="button" class="ic-btn ic-s" data-act="w-send" data-g="${g.id}" data-n="${esc(n)}" aria-label="Link an ${esc(n)} senden" title="Senden">${ICON_SEND}</button></li>`;
    }).join('')}</ul>
    <p class="hint">${meName && g.people.some((n) => n.trim().toLowerCase() === meName) ? 'Du machst selbst mit: Öffne nur deinen eigenen Link, sonst ist die Überraschung weg.' : 'Machst du selbst mit? Öffne nur deinen eigenen Link, sonst ist die Überraschung weg.'}</p>`,
  };
}
const groupMessage = (g) => `🎅 Wir wichteln${g.date ? ' am ' + fmtDate(g.date) : ''}! Budget: ${g.budget ? 'bis ' + euro(g.budget) : 'frei'}. Jede:r bekommt gleich einen persönlichen Link, der verrät, wen ihr beschenkt. Tipp: Erstellt euren Wunschzettel und postet den Link hier: ${shareUrl('wunschzettel', 'wichteln')}`;

/* ---------- Wichtel aufdecken (Empfänger-Link) ---------- */
let revealState = { key: '', interests: [], results: [] };
function viewReveal(payload) {
  const w = decode(payload);
  if (!w || !w.f || !w.t) return viewNotFound('Dieser Wichtel-Link ist unvollständig. Bitte die Person, die ausgelost hat, ihn noch einmal zu schicken.');
  const key = 'r' + hashStr(payload);
  const shown = !!data.revealed[key];
  const newer = (data.part || {})[partKey(w)];
  const orgG = data.groups.find((g) => w.id && g.id.slice(-6) === w.id);
  const outdatedByOrg = !!(orgG && (orgG.drawnTs || 0) > (w.ts || 0));
  const outdated = (newer && newer.p !== payload && (newer.ts || 0) > (w.ts || 0)) || outdatedByOrg;
  const outdatedNote = outdated ? `<div class="card warn" role="alert"><strong>Achtung: Dieser Link ist veraltet.</strong> Die Runde wurde neu ausgelost. ${newer && newer.p !== payload && (newer.ts || 0) > (w.ts || 0) ? `<a href="#/w/${newer.p}">Zur aktuellen Auslosung</a>` : 'Bitte nutze den neuen Link.'}</div>` : '';
  const ownGroup = data.groups.find((g) => g.id.slice(-6) === w.id);
  if (revealState.key !== key) revealState = { key, interests: arr((data.rint || {})[key] || w.i).slice(), results: [] };
  draft = { r_interests: revealState.interests };
  const days = daysUntilDate(w.d);
  const meta = `${w.b ? 'Budget: bis ' + euro(w.b) : ''}${w.b && w.d ? ' · ' : ''}${w.d ? 'Bescherung: ' + esc(fmtDate(w.d)) + (days != null && days >= 0 ? ' (' + inDays(days) + ')' : '') : ''}`;
  if (!shown) {
    return {
      title: 'Dein Wichtel – Wishes', tab: 'wichteln',
      html: `${outdatedNote}${ownGroup ? `<div class="card warn"><strong>Du hast diese Runde auf diesem Gerät ausgelost.</strong> Öffne nur deinen eigenen Link – sonst siehst du, wen ${esc(w.f)} beschenkt, und die Überraschung ist weg.</div>` : ''}<section class="reveal">${RIBBONS}<div class="reveal-card"><p class="reveal-hi">Hallo ${esc(w.f)}!</p>
      <h1>Du wichtelst bei „${esc(w.g || 'Wichteln')}“</h1><p class="muted">${meta}</p>
      <p>Bist du ${esc(w.f)}? Dann tippe auf den Knopf und finde heraus, wen du beschenkst.</p>
      <button type="button" class="btn wide big" data-act="reveal" data-k="${esc(key)}">Aufdecken, wen ich beschenke</button></div></section>`,
    };
  }
  revealState.results = E.suggest({ name: w.t, interests: draft.r_interests, budget: w.b, count: 20 });
  return {
    title: 'Dein Wichtel – Wishes', tab: 'wichteln',
    html: `${outdatedNote}<section class="reveal">${RIBBONS}<div class="reveal-card"><p class="muted">${esc(w.g || 'Wichteln')} · für ${esc(w.f)}</p>
      <p class="reveal-label">Du beschenkst</p><h1 class="reveal-name${String(w.t).length > 10 ? ' xs' : String(w.t).length > 6 ? ' sm' : ''}">${esc(w.t)}</h1><p class="muted">${meta}</p>
      ${w.at ? `<p class="muted small">Ausgelost am ${esc(fmtDate(w.at))}</p>` : ''}</div></section>
    <section class="section" aria-labelledby="r-h"><h2 id="r-h">Ideen für ${esc(w.t)}${w.b ? ' bis ' + euro(w.b) : ''}</h2>
      ${chipGroup('r_interests', 'Was mag ' + w.t + '?', 'Weißt du etwas? Dann passen die Ideen besser.')}
      <div id="r-results" aria-live="polite">${ideasList(revealState.results, w.t)}</div>
      <button type="button" class="btn btn-ghost wide" data-act="r-more" data-p="${esc(payload)}">10 weitere Ideen</button>${adNote}</section>
    ${moreCard(moreLink('#/wunschzettel?name=' + encodeURIComponent(w.f), ICON_NOTE, 'Meinen Wunschzettel schreiben', 'Damit dein Wichtel weiß, was dir gefällt') +
      `<button type="button" class="more-link" data-act="r-save" data-p="${esc(payload)}">${ICON_PLUS}<span class="grow">${esc(w.t)} in „Meine Menschen“ speichern<span class="muted small">Ideen merken und wiederfinden</span></span></button>` +
      moreLink('#/wichteln/neu', ICON_SHUFFLE, 'Eigene Wichtelrunde starten', ''))}`,
  };
}

/* ---------- Wunschzettel ---------- */
function wishRow(i, w) {
  return `<li class="wish-row"><div class="row gap"><label class="sr-only" for="ww-${i}">Wunsch ${i + 1}</label>
    <input id="ww-${i}" class="input" name="wt" value="${esc(w.t)}" placeholder="Wunsch ${i + 1}" autocomplete="off">
    <button type="button" class="icon-btn" data-act="z-remove" aria-label="Wunsch ${i + 1} entfernen">✕</button></div>
    <button type="button" class="add-link" data-act="z-link" ${w.u ? 'hidden' : ''}>+ Link zum Produkt</button>
    <div class="wu-wrap" ${w.u ? '' : 'hidden'}><label class="sr-only" for="wu-${i}">Link zu Wunsch ${i + 1}</label><input id="wu-${i}" class="input input-s" name="wu" type="url" inputmode="url" value="${esc(w.u)}" placeholder="Link zum Produkt (optional)" autocomplete="off"></div></li>`;
}
function wishShareSheet(wasEdit) {
  const url = shareUrl('z/' + encode(data.wish));
  openSheet(wasEdit ? 'Wunschzettel aktualisiert' : 'Dein Wunschzettel ist fertig', `<p>${wasEdit ? '<strong>Wichtig:</strong> Dein alter Link zeigt noch den alten Stand. Schick diesen neuen Link noch einmal in die Gruppe.' : 'Teile diesen Link mit deiner Gruppe oder Familie. Änderst du später etwas, schick einfach den neuen Link.'}</p>
    <label class="sr-only" for="z-url">Dein Wunschzettel-Link</label><input id="z-url" class="input input-s url-field" readonly value="${esc(url)}">
    <div class="row gap wrap"><button type="button" class="btn" data-act="z-share">${canShare() ? 'Link teilen' : 'Per WhatsApp teilen'}</button><button type="button" class="btn btn-ghost" data-act="z-copy">Link kopieren</button>
    <a class="btn btn-ghost" href="${esc(url.slice(url.indexOf('#')))}" data-act="close-sheet-nav">Vorschau ansehen</a></div>`);
}
function viewWishView(payload) {
  const w = decode(payload);
  if (!w || !w.n) return viewNotFound('Dieser Wunschzettel-Link ist unvollständig. Bitte die Person, ihn noch einmal zu schicken.');
  const wishes = arr(w.w).filter((x) => x && x.t);
  const own = !!(data.wish && encode(data.wish) === payload);
  const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const d = DESIGNS.some(([k]) => k === w.d) ? w.d : 'klassisch';
  const head = w.l ? (w.f ? 'Ideen von ' + esc(w.f) + ' für ' : 'Geschenkideen für ') + esc(w.n) : esc(w.n) + ' wünscht sich …';
  const by = !w.l && w.f && w.f !== w.n ? 'Geteilt von ' + esc(w.f) : '';
  return {
    title: (w.l ? 'Geschenkideen für ' : 'Wunschliste von ') + w.n + ' – Wishes', tab: 'menschen',
    html: `${own ? `<div class="card soft"><p>Das ist die Vorschau deiner Wunschliste – so sehen sie andere.</p><div class="row gap wrap"><button type="button" class="btn btn-small" data-act="z-share">${canShare() ? 'Link teilen' : 'Per WhatsApp teilen'}</button><button type="button" class="btn btn-ghost btn-small" data-act="z-copy">Link kopieren</button><a class="btn btn-ghost btn-small" href="#/menschen/${ME}">Bearbeiten</a></div></div>` : ''}
    <section class="wl wl-${d}"><div class="wl-band"><span class="wl-ribbon" aria-hidden="true"></span><p class="wl-kicker">${w.l ? 'Geteilte Liste' : 'Wunschliste'}${w.o ? ' ' + esc(w.o) : ''}</p><h1>${head}</h1>${by || w.at ? `<p class="wl-meta">${[by, w.at ? 'Stand: ' + esc(fmtDate(w.at)) : ''].filter(Boolean).join(' · ')}</p>` : ''}</div>
    ${wishes.length ? `<ul class="list wish-view">${wishes.map((x) => `<li class="list-row${x.g ? ' is-bought' : ''}"><span class="wl-dot" aria-hidden="true"></span><span class="grow"><strong>${esc(x.t)}</strong>${x.g ? '<span class="small ok">Schon besorgt</span>' : ''}</span>${safeUrl(x.u) ? `<a class="btn btn-ghost btn-small" href="${esc(safeUrl(x.u))}" target="_blank" rel="noopener nofollow ugc">Ansehen<span class="sr-only">: ${esc(x.t)} (öffnet neues Fenster)</span></a>` : ''}</li>`).join('')}</ul>` : '<p class="empty">Noch keine Wünsche eingetragen.</p>'}
    ${(w.s && (w.s.k || w.s.sh)) ? `<p class="wl-note"><strong>Größen:</strong> ${w.s.k ? 'Kleidung ' + esc(w.s.k) : ''}${w.s.k && w.s.sh ? ' · ' : ''}${w.s.sh ? 'Schuhe ' + esc(w.s.sh) : ''}</p>` : ''}
    ${w.m ? `<p class="wl-note">„${esc(w.m)}“</p>` : ''}
    </section>
    <p class="hint">${w.l ? 'Kommt etwas dazu oder wird etwas gekauft, braucht es einen neuen Link.' : 'Hat sich etwas geändert? Dann gibt es einen neuen Link – frag im Zweifel kurz nach.'}</p>
    ${own ? '' : `<section class="section"><div class="row gap wrap"><button type="button" class="btn btn-ghost" data-act="z-save" data-p="${esc(payload)}">${esc(w.n)} in „Meine Menschen“ speichern</button>
      <a class="btn btn-ghost" href="#/menschen/${ME}">Eigene Wunschliste anlegen</a></div></section>`}`,
  };
}

/* ---------- Menschen ---------- */
let quickTarget = '';
/* Schnelleingabe: neue Person direkt anlegen und die Idee dort notieren */
function quickNewPerson() {
  const inp = document.getElementById('q-np-name'); if (!inp) return;
  const name = inp.value.trim(); if (!name) { inp.focus(); return; }
  const title = (document.getElementById('q-new') || {}).value || '';
  let p = data.people.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
  const isNew = !p;
  if (isNew) { p = normPerson({ name }); data.people.push(p); }
  if (title.trim()) {
    const i = newIdea({ title: title.trim() }); p.ideas.unshift(i); quickTarget = ''; save(); render(true);
    toast(isNew ? p.name + ' angelegt, Idee notiert' : onList(p) + ' notiert', () => { if (isNew) data.people = data.people.filter((x) => x !== p); else p.ideas.splice(p.ideas.indexOf(i), 1); save(); render(true); });
  } else { quickTarget = p.id; save(); render(true); toast(isNew ? p.name + ' angelegt' : p.name + ' gewählt'); }
  const q = document.getElementById('q-new'); if (q) q.focus();
}
/* Eingabefeld der Liste: beim Antippen klappt darunter „Notieren“ und „Ideen finden“ auf (mit 3 Vorschlägen).
   „Ideen finden“ folgt dem Interesse-Filter oder einem eingetippten Interesse. */
const dropState = { key: '', sugs: [] };
function dropSugs(l, f) {
  const key = l.id + '|' + f;
  if (dropState.key === key && dropState.sugs.length) return dropState.sugs.slice(0, 3);
  const p = l.p; const have = new Set(l.ideas.map((i) => i.title.toLowerCase()));
  const opts = p ? { name: forName(p), interests: f ? [f] : p.interests, noGos: p.noGos, budget: personBudget(p, '') || 0, gender: p.gender || '', age: E.ageGroup(personAge(p)), rel: relGroup(p.relation) }
    : { interests: f ? [f] : [] };
  dropState.key = key; dropState.sugs = E.suggest(Object.assign(opts, { count: 8 })).filter((it) => !have.has(it.title.toLowerCase()));
  return dropState.sugs.slice(0, 3);
}
function dropHtml() {
  const l = listOf(listState.id); if (!l) return '';
  const inp = document.getElementById('i-new'); const q = inp ? inp.value.trim() : '';
  const f = oneFilter(); const p = l.p; const me = !!(p && p.self);
  const hit = q.length >= 3 ? (E.searchInterests(q).direct[0] || '') : '';
  const hob = hit || f;
  const who = p ? forName(p) : '';
  const href = '#/finden' + (p ? '?person=' + (me ? ME : p.id) + (hob ? '&hobby=' + encodeURIComponent(hob) : '') : hob ? '?hobby=' + encodeURIComponent(hob) : '?reset=1');
  const findTxt = (p ? 'Ideen für ' + who : 'Ideen') + (hob ? ' · ' + hob : '') + ' finden';
  const target = l.all ? 'Landet in Allgemein' : me ? 'Landet auf deiner Wunschliste' : 'Landet auf der Liste von ' + l.name;
  const sugs = dropSugs(l, f);
  return `<button type="button" class="drop-opt" data-act="drop-note"><span class="drop-k k-add" aria-hidden="true">+</span><span class="grow"><strong>${q ? '„' + esc(q) + '“ notieren' : me ? 'Eigenen Wunsch notieren' : 'Eigene Idee notieren'}</strong><span class="muted small">${esc(target + (f ? ' bei ' + f : ''))}</span></span></button>
    <a class="drop-opt" href="${href}"><span class="drop-k k-find" aria-hidden="true">✨</span><span class="grow"><strong>${esc(findTxt)}</strong><span class="muted small">${p ? 'Passend zu Alter, Interessen und Budget' : 'Nach Interesse, Budget und Alter'}</span></span></a>
    ${sugs.length ? `<ul class="drop-sugs" aria-label="Vorschläge">${sugs.map((it, n) => `<li class="drop-sug">${giftTile(it.category)}<span class="grow"><strong>${esc(it.title)}</strong><span class="muted small">${it.price ? 'ca. ' + euro(it.price) : ''}</span></span><button type="button" class="ic-btn ic-s" data-act="drop-add" data-i="${n}" aria-label="${esc(it.title)} übernehmen">+</button></li>`).join('')}</ul>` : ''}`;
}
function dropOpen(on) {
  const d = document.getElementById('i-drop'); if (!d) return;
  if (on) { d.innerHTML = dropHtml(); d.hidden = false; } else d.hidden = true;
}
document.addEventListener('focusin', (e) => { if (e.target.id === 'i-new') dropOpen(true); });
document.addEventListener('input', (e) => { if (e.target.id === 'i-new') dropOpen(true); });
document.addEventListener('click', (e) => { const d = document.getElementById('i-drop'); if (d && !d.hidden && !e.target.closest('#i-drop, form[data-form="idea"]')) dropOpen(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') dropOpen(false); });
/* Hobby-Chips höchstens 3 Zeilen; der Rest (wenige oder keine Ideen) hinter „Mehr“. Das gewählte Hobby bleibt immer sichtbar. */
function fitChips() {
  fitChipsInner();
  /* „+ Interesse“ nur, solange es in die drei Zeilen passt */
  const box = document.querySelector('.hob-filter'); const add = box && box.querySelector('.chip-add[data-w="li"]'); if (!add) return;
  add.hidden = false;
  if (rowsOf(box, [...box.querySelectorAll('.chip')].filter((e) => !e.hidden)) > 3) add.hidden = true;
}
function fitChipsInner() {
  const box = document.querySelector('.hob-filter'); if (!box) return;
  const more = box.querySelector('.chip-more'); if (!more) return;
  const chips = [...box.querySelectorAll('[data-act="li-filter"]')];
  chips.forEach((c) => { c.hidden = false; }); more.hidden = true;
  if (listState.hobAll) { more.hidden = false; more.textContent = 'Weniger'; if (rowsOf(box, chips.concat(more)) <= 3) { /* passt ohnehin */ } return; }
  if (rowsOf(box, chips) <= 3) return;
  more.hidden = false;
  const hide = []; const cand = chips.slice(1).filter((c) => c.getAttribute('aria-pressed') !== 'true').reverse();
  for (const c of cand) {
    c.hidden = true; hide.push(c);
    more.textContent = 'Mehr (' + hide.length + ')';
    if (rowsOf(box, chips.filter((x) => !x.hidden).concat(more)) <= 3) break;
  }
}
function rowsOf(box, els) { const tops = new Set(els.map((e) => Math.round(e.offsetTop))); return tops.size; }
let fitT = null;
window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitChips, 120); });
/* Reihenfolge der Listen auf „Meine Menschen“: Standard = Allgemein, dann alle nach nächstem Geburtstag (auch die eigene).
   Frei änderbar per langem Drücken oder „Reihenfolge ändern“, gespeichert in data.order */
let sortMode = false;
function homeLists() {
  const bd = (p) => (p ? (nextBirthday(p) || { days: 999 }).days : 999);
  const items = [{ id: ALL, all: true }].concat(data.people.map((p) => ({ id: p.self ? ME : p.id, p })));
  if (!selfP()) items.push({ id: ME, p: null });
  const def = [items[0]].concat(items.slice(1).sort((a, b) => bd(a.p) - bd(b.p)));
  const idx = (x) => { const i = data.order.indexOf(x.id); return i < 0 ? Infinity : i; };
  return def.map((x, n) => ({ x, n })).sort((a, b) => (idx(a.x) - idx(b.x)) || (a.n - b.n)).map((o) => o.x);
}
function homeRow(x, n, total, cnt) {
  const p = x.p; const self = x.id === ME;
  let av; let name; let sub;
  if (x.all) { av = '<span class="avatar av-gift" aria-hidden="true"></span>'; name = 'Allgemein'; sub = data.saved.length ? cnt(data.saved) : 'Ideen, die noch zu niemandem gehören'; }
  else if (self) {
    const nm = p && p.name ? p.name : '';
    av = `<span class="avatar" aria-hidden="true">${nm ? initial(nm) : '★'}</span>`; name = esc(nm || 'Meine Wunschliste') + '<span class="me-tag">ich</span>';
    const k = p ? p.ideas.filter((i) => i.status !== 'verschenkt').length : 0; sub = k ? k + (k === 1 ? ' Wunsch' : ' Wünsche') : 'Wünsche sammeln und teilen';
  } else { av = `<span class="avatar" aria-hidden="true">${initial(p.name)}</span>`; name = esc(p.name); sub = esc(cnt(p.ideas)); }
  const plain = x.all ? 'Allgemein' : self ? 'Meine Wunschliste' : p.name;
  if (sortMode) return `<li class="list-row sort-row" data-sort-id="${esc(x.id)}"><span class="sort-handle" aria-hidden="true">⠿</span>${av}<span class="grow"><strong>${name}</strong></span><button type="button" class="ic-btn ic-s" data-act="sort-move" data-id="${esc(x.id)}" data-d="-1" aria-label="${esc(plain)} nach oben"${n === 0 ? ' disabled' : ''}>↑</button><button type="button" class="ic-btn ic-s" data-act="sort-move" data-id="${esc(x.id)}" data-d="1" aria-label="${esc(plain)} nach unten"${n === total - 1 ? ' disabled' : ''}>↓</button></li>`;
  const nb = p ? nextBirthday(p) : null;
  const right = nb ? `<span class="pill${self ? ' pill-lite' : ''}"><span class="sr-only">Geburtstag </span>${inDays(nb.days)}</span>` : '';
  return `<li><a class="list-row" href="#/menschen/${esc(x.id)}" data-sort-id="${esc(x.id)}">${av}<span class="grow"><strong>${name}</strong><span class="muted small">${sub}</span></span>${right}</a></li>`;
}
function setSort(on) { sortMode = on; render(true); }
function sortIds() { return [...document.querySelectorAll('#home-lists [data-sort-id]')].map((el) => el.dataset.sortId); }
/* „⋯“-Menü schließt bei Klick daneben oder Escape */
document.addEventListener('click', (e) => { document.querySelectorAll('details.dd[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('details.dd[open]').forEach((d) => { d.open = false; const s = d.querySelector('summary'); if (s) s.focus(); }); });
/* Langes Drücken auf eine Liste startet das Sortieren */
(() => {
  let timer = null; let start = null; let fired = false;
  const cancel = () => { clearTimeout(timer); timer = null; };
  document.addEventListener('pointerdown', (e) => {
    const row = e.target.closest && e.target.closest('#home-lists a[data-sort-id]'); if (!row || sortMode) return;
    fired = false; start = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => { fired = true; timer = null; if (navigator.vibrate) navigator.vibrate(15); setSort(true); }, 550);
  });
  document.addEventListener('pointermove', (e) => { if (timer && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) cancel(); });
  document.addEventListener('pointerup', cancel); document.addEventListener('pointercancel', cancel);
  document.addEventListener('click', (e) => { if (fired) { fired = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#home-lists [data-sort-id]')) e.preventDefault(); });
  /* Ziehen am Griff */
  let drag = null;
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest && e.target.closest('.sort-row'); if (!h || e.target.closest('button')) return;
    drag = h; h.classList.add('dragging'); try { h.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    e.preventDefault();
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const rows = [...drag.parentNode.querySelectorAll('.sort-row')].filter((r) => r !== drag);
    const below = rows.find((r) => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
    if (below) { if (drag.nextElementSibling !== below) drag.parentNode.insertBefore(drag, below); } else { const last = rows[rows.length - 1]; if (last && last.nextElementSibling !== drag) last.after(drag); }
  });
  const drop = () => { if (!drag) return; drag.classList.remove('dragging'); drag = null; saveOrder(sortIds()); render(true); };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
})();
function saveOrder(ids) { data.order = ids; save(); }
function viewPeople() {
  const people = others().sort((a, b) => ((nextBirthday(a) || { days: 999 }).days - (nextBirthday(b) || { days: 999 }).days));
  const me = selfP();
  const cnt = (ideas) => { const n = ideas.filter((i) => i.status !== 'verschenkt').length; return n ? n + (n === 1 ? ' Idee' : ' Ideen') : 'Noch keine Ideen'; };
  if (quickTarget && quickTarget !== ME && !person(quickTarget)) quickTarget = '';
  return {
    title: 'Meine Menschen – Wishes', tab: 'menschen',
    html: `<h1>Meine Menschen</h1>
    <form data-form="quick" class="quick"><label class="sr-only" for="q-new">Idee notieren</label><input id="q-new" class="input" name="title" placeholder="Idee notieren …" autocomplete="off" enterkeyhint="done" data-live="quick"><button type="submit" class="btn quick-btn" aria-label="Idee hinzufügen">+</button></form>
    <div class="quick-who" id="q-who" hidden><span class="muted small" id="q-who-l">Für wen?</span><div class="chips" role="group" aria-labelledby="q-who-l">${[['', 'Allgemein']].concat(people.map((p) => [p.id, p.name]), [[ME, 'Für mich']]).map(([id, n]) => `<button type="button" class="chip chip-s" aria-pressed="${quickTarget === id}" data-act="q-target" data-v="${id}">${esc(n)}</button>`).join('')}<button type="button" class="chip chip-s chip-add" data-act="q-newp" aria-expanded="false" aria-controls="q-np">+ Neue Person</button></div>
      <div class="row gap q-np" id="q-np" hidden><label class="sr-only" for="q-np-name">Name der neuen Person</label><input id="q-np-name" class="input" placeholder="Name, z. B. Frank" data-enter="q-np" autocomplete="off" enterkeyhint="done"><button type="button" class="btn" data-act="q-np-add">Anlegen</button></div></div>
    ${(() => { const up = upcoming().filter((u) => u.days <= 60).slice(0, 3); return up.length ? `<section class="section-s upcoming" aria-labelledby="up-h"><h2 class="h-small" id="up-h">Demnächst</h2><ul class="list">${up.map((u) => `<li><a class="list-row" href="${u.href}">${countBlock(u)}<span class="grow"><strong>${esc(u.text)}</strong><span class="muted small">${esc(u.sub)}</span></span><span class="sr-only">${inDays(u.days)}</span></a></li>`).join('')}</ul></section>` : ''; })()}
    ${data.v1Imported && people.length ? '<p class="hint">Deine Daten aus der alten Wishes-Version wurden übernommen.</p>' : ''}
    <ul class="list section${sortMode ? ' sorting' : ''}" id="home-lists">
      ${sortMode ? '<li class="sort-bar"><span class="grow muted small">Ziehen oder Pfeile nutzen</span><button type="button" class="btn btn-small" data-act="sort-done">Fertig</button></li>' : ''}
      ${homeLists().map((x, n, all) => homeRow(x, n, all.length, cnt)).join('')}
      ${sortMode ? '' : `<li><a class="list-row add-person" href="#/menschen/neu"><span class="avatar" aria-hidden="true">+</span><span class="grow"><strong>Person hinzufügen</strong>${people.length ? '' : '<span class="muted small">Eigene Liste, Geburtstag und Interessen</span>'}</span></a></li>`}
    </ul>
    ${sortMode ? '' : '<p class="sort-tip"><button type="button" class="sort-link" data-act="sort-start">Reihenfolge ändern</button></p>'}
    ${moreCard(guideRow() + `<details class="more-row"><summary>${ICON_SAVE}<span class="grow">Daten sichern und Kalender</span></summary>
      <p class="hint">Alles ist nur auf diesem Gerät gespeichert. Wichtig: Löschst du die Browserdaten oder nutzt ein privates Fenster, ist alles weg. Sichere es deshalb gelegentlich – so kannst du es auch auf ein neues Handy übertragen.</p>
      <div class="row gap wrap"><button type="button" class="btn btn-ghost" data-act="ics-all">Geburtstage in Kalender übernehmen</button>
      <button type="button" class="btn btn-ghost" data-act="backup">Sicherung herunterladen</button>
      <label class="btn btn-ghost file-btn">Sicherung einspielen<input type="file" accept="application/json,.json" data-live="restore" class="sr-only"></label></div></details>` + installRow())}`,
  };
}
const dayOpts = (sel) => Array.from({ length: 31 }, (_, i) => `<option ${sel === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('');
const monOpts = (sel) => MONTHS.map((m, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${m}</option>`).join('');
const budgetIn = (k, v) => `<div class="input-unit occ-budget"><label class="sr-only" for="ob-${k}">Budget</label><input id="ob-${k}" class="input" name="ob_${k}" type="number" inputmode="numeric" min="1" value="${esc(v || '')}" placeholder="Budget"><span>€</span></div>`;
const yearOpts = (sel) => { const y0 = today().getFullYear(); const ys = Array.from({ length: 6 }, (_, i) => y0 + i); if (sel && !ys.includes(Number(sel))) ys.unshift(Number(sel)); return ys.map((y) => `<option value="${y}" ${Number(sel) === y ? 'selected' : ''}>nur ${y}</option>`).join(''); };
function customOccRow(o) {
  const md = /^(\d{2})-(\d{2})$/.exec(o.date || '') || [0, 0, 0];
  return `<div class="orow on" data-custom="${esc(o.id)}"><div class="row gap"><label class="sr-only" for="oc-n-${o.id}">Name des Anlasses</label><input id="oc-n-${o.id}" class="input grow" name="ocn_${o.id}" value="${esc(o.name || '')}" placeholder="z. B. Namenstag" autocomplete="off"><button type="button" class="icon-btn" data-act="occ-del" aria-label="Anlass entfernen">✕</button></div>
    <div class="row gap wrap"><label class="sr-only" for="oc-d-${o.id}">Tag</label><select id="oc-d-${o.id}" class="input" name="ocd_${o.id}"><option value="">Tag</option>${dayOpts(Number(md[2]))}</select>
    <label class="sr-only" for="oc-m-${o.id}">Monat</label><select id="oc-m-${o.id}" class="input" name="ocm_${o.id}"><option value="">Monat</option>${monOpts(md[1] ? Number(md[1]) - 1 : -1)}</select>
    <label class="sr-only" for="oc-y-${o.id}">Wie oft</label><select id="oc-y-${o.id}" class="input" name="ocy_${o.id}"><option value="">jedes Jahr</option>${yearOpts(o.year)}</select>${budgetIn(o.id, o.budget)}</div></div>`;
}
/* Anlässe im Personenformular: Geburtstag (Jahr optional), Weihnachten, Jahrestag, Valentinstag, eigene. Alter nur ohne Geburtsjahr */
function occasionFields(p, isNew) {
  const b = parseDate(p.birthday) || { y: 0, m: -1, d: 0 };
  const occ = (k) => arr(p.occasions).find((o) => o.kind === k);
  const def = isNew ? '' : p.budget;
  const jt = occ('jt') || {}; const jmd = /^(\d{2})-(\d{2})$/.exec(jt.date || '') || [0, 0, 0];
  const tog = (k, name, sub, inner) => { const on = !!occ(k); return `<div class="orow${on ? ' on' : ''}"><label class="orow-top" for="oc-${k}"><span class="grow"><strong>${name}</strong>${sub ? ` <span class="muted small">${sub}</span>` : ''}</span><input id="oc-${k}" type="checkbox" class="tog" name="oc_${k}" ${on ? 'checked' : ''} data-live="occ-tog"></label>
    <div class="orow-b" ${on ? '' : 'hidden'}>${inner}</div></div>`; };
  return `<fieldset class="field occ-form"><legend>Anlässe</legend><p class="hint">${p.self ? 'Wann wünschst du dir etwas?' : 'Wann schenkst du etwas?'} Jeder Anlass hat sein eigenes Budget.</p>
    <div class="orow on"><p class="orow-top"><strong>Geburtstag</strong> <span class="muted small">(optional)</span></p>
      <div class="row gap wrap"><label class="sr-only" for="p-bd">Tag</label><select id="p-bd" class="input" name="bd"><option value="">Tag</option>${dayOpts(b.d)}</select>
      <label class="sr-only" for="p-bm">Monat</label><select id="p-bm" class="input" name="bm"><option value="">Monat</option>${monOpts(b.m)}</select>
      <label class="sr-only" for="p-by">Jahr (optional)</label><input id="p-by" class="input input-year" name="by" type="number" inputmode="numeric" placeholder="Jahr" min="1900" max="${today().getFullYear()}" value="${b.y > 1900 ? b.y : ''}" data-live="by">
      ${budgetIn('bd', (occ('bd') || {}).budget || def)}</div>
      <p class="field-error" id="bd-err" role="alert"></p>
      <p class="hint">Jahr ist freiwillig. Damit rechnet Wishes das Alter selbst aus.</p></div>
    ${tog('xmas', 'Weihnachten', '24. Dezember', budgetIn('xmas', (occ('xmas') || {}).budget || def))}
    ${tog('jt', 'Jahrestag', '', `<div class="row gap wrap"><label class="sr-only" for="jt-d">Tag</label><select id="jt-d" class="input" name="jtd"><option value="">Tag</option>${dayOpts(Number(jmd[2]))}</select>
      <label class="sr-only" for="jt-m">Monat</label><select id="jt-m" class="input" name="jtm"><option value="">Monat</option>${monOpts(jmd[1] ? Number(jmd[1]) - 1 : -1)}</select>${budgetIn('jt', jt.budget || def)}</div>`)}
    ${tog('val', 'Valentinstag', '14. Februar', budgetIn('val', (occ('val') || {}).budget || def))}
    <div id="occ-custom">${arr(p.occasions).filter((o) => o.kind === 'custom').map(customOccRow).join('')}</div>
    <button type="button" class="add-link" data-act="occ-add">+ Eigener Anlass</button>
  </fieldset>
  <div class="field" id="p-age-wrap" ${b.y > 1900 ? 'hidden' : ''}><label for="p-age">Ungefähres Alter <span class="opt">(optional, passt die Ideen an)</span></label><select id="p-age" class="input" name="ageRange"><option value="">keine Angabe</option>${AGE_GROUPS.map(([v, , l]) => `<option value="${v}" ${p.ageRange === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
}
function viewPersonForm(id) {
  const p = id === ME ? ensureSelf() : id ? person(id) : normPerson({ id: '' });
  if (id && !p) return viewNotFound('Diese Person gibt es nicht (mehr).');
  if (id === ME) id = p.id;
  const me = !!p.self;
  draft = { p_interests: p.interests.slice(), p_noGos: p.noGos.slice() };
  return {
    title: (me ? 'Meine Angaben' : id ? p.name + ' bearbeiten' : 'Person hinzufügen') + ' – Wishes', tab: 'menschen',
    html: `<p class="crumb"><a href="${id ? '#/menschen/' + id : '#/menschen'}">← Zurück</a></p>
    <h1>${me ? 'Meine Angaben' : id ? esc(p.name) + ' bearbeiten' : 'Person hinzufügen'}</h1>
    <form data-form="person" data-id="${esc(id || '')}" novalidate><div id="p-errors"></div>
      <div class="field"><label for="p-name">${me ? 'Dein Name' : 'Name'}</label><input id="p-name" class="input" name="name" value="${esc(p.name)}" placeholder="${me ? 'z. B. Anna' : 'z. B. Mama'}" autocomplete="${me ? 'given-name' : 'off'}" required>${me ? '<p class="hint">Steht auf deiner geteilten Wunschliste.</p>' : ''}</div>
      ${occasionFields(p, !id)}
      ${chipGroup('p_interests', 'Interessen', '')}
      <details class="field" ${p.noGos.length ? 'open' : ''}><summary>No-Gos <span class="opt">(optional)</span></summary>${chipGroup('p_noGos', 'Was geht gar nicht?', '')}</details>
      <details class="field" ${p.relation || p.gender || p.notes || p.size || p.shoe ? 'open' : ''}><summary>Mehr Angaben <span class="opt">(${me ? 'Größen, Hinweis' : 'Beziehung, Notizen'})</span></summary>
      ${me ? `<div class="row gap wrap"><div class="field grow"><label for="p-size">Kleidergröße <span class="opt">(optional)</span></label><input id="p-size" class="input" name="size" value="${esc(p.size || '')}" placeholder="z. B. M"></div>
        <div class="field grow"><label for="p-shoe">Schuhgröße <span class="opt">(optional)</span></label><input id="p-shoe" class="input" name="shoe" value="${esc(p.shoe || '')}" placeholder="z. B. 39"></div></div>` : `<div class="field"><label for="p-rel">Beziehung <span class="opt">(optional)</span></label><input id="p-rel" class="input" name="relation" list="rel-list" value="${esc(p.relation)}" placeholder="z. B. Mutter, Freundin" autocomplete="off">
        <datalist id="rel-list">${RELATIONS.map((r) => `<option value="${r}">`).join('')}</datalist></div>`}
      <div class="field"><label for="p-gender">Geschlecht <span class="opt">(optional)</span></label><select id="p-gender" class="input" name="gender"><option value="">keine Angabe</option><option value="f" ${p.gender === 'f' ? 'selected' : ''}>weiblich</option><option value="m" ${p.gender === 'm' ? 'selected' : ''}>männlich</option></select></div>
      <div class="field"><label for="p-notes">${me ? 'Hinweis für andere' : 'Notizen'} <span class="opt">(optional)</span></label><textarea id="p-notes" class="input" name="notes" rows="3" placeholder="${me ? 'z. B. Ich freue mich auch über Selbstgemachtes' : 'z. B. hat erwähnt, dass die Kaffeemaschine kaputt ist'}">${esc(p.notes)}</textarea></div>
      </details>
      <div class="row gap"><button type="submit" class="btn grow">Speichern</button><a class="btn btn-ghost" href="${id ? '#/menschen/' + id : '#/menschen'}">Abbrechen</a></div>
    </form>
    ${id && !me ? `<section class="section"><h2 class="h3">Person entfernen</h2><p class="hint">Löscht ${esc(p.name)} mit allen Ideen. Du kannst das direkt danach rückgängig machen.</p><button type="button" class="btn btn-ghost danger-text" data-act="person-del" data-p="${p.id}">${esc(p.name)} löschen</button></section>` : ''}`,
  };
}
function readIdeaForm(f, i) {
  i.price = f.price.value ? Math.max(0, Math.round(Number(f.price.value))) || '' : '';
  i.hobby = f.hobby.value.trim(); i.url = E.productUrl(f.url.value.trim()); i.note = f.note.value.trim();
}
const listState = { id: '', filters: [], open: '', edit: '' };
/* Genau ein Hobby gewählt? Dann wird es für neue Ideen und „Ideen finden“ übernommen */
const oneFilter = () => (listState.filters.length === 1 ? listState.filters[0] : '');
const hostOf = (u) => { try { return new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const hrefOf = (u) => (/^https?:\/\//i.test(u) ? u : 'https://' + u);
/* Erster Link in einem Text (Teilen-Texte aus Shop-Apps enthalten oft Titel + Link) */
const firstUrl = (t) => { const m = String(t || '').match(/https?:\/\/[^\s<>"']+/i) || String(t || '').match(/(?:www\.)?[\w-]+(?:\.[\w-]+)+\/[^\s<>"']*/i); return m ? m[0].replace(/[).,;]+$/, '') : ''; };
/* Link im Notierfeld: Text daneben wird der Name, sonst Name aus dem Link (bearbeitbar), sonst „Produkt bei …“ */
function splitLink(text) {
  const t = String(text || '').trim(); const u = firstUrl(t); if (!u) return { title: t, url: '' };
  const rest = t.replace(u, ' ').replace(/^[\s:–—|-]+|[\s:–—|-]+$/g, '').replace(/\s+/g, ' ').trim();
  const url = E.productUrl(/^https?:\/\//i.test(u) ? u : 'https://' + u);
  const info = E.linkInfo(url);
  const guess = rest.length >= 3 ? rest : E.nameFromUrl(u);
  return { title: guess || 'Produkt bei ' + (info ? info.shop : hostOf(u)), url, guessed: !!guess };
}
/* Nach „Im Shop suchen“: beim Zurückkommen nachfragen, ob ein Produkt gefunden wurde */
let pendingPick = null;
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-pick-i]');
  if (a) pendingPick = { l: a.dataset.pickL, i: a.dataset.pickI, at: Date.now() };
}, true);
function askPick() {
  const pk = pendingPick; pendingPick = null;
  if (!pk || Date.now() - pk.at > 30 * 60 * 1000 || !$sheet.hidden) return;
  const l = listOf(pk.l); const i = l && l.ideas.find((x) => x.id === pk.i); if (!i) return;
  const info = E.linkInfo(i.url); if (!info || info.kind !== 'search') return;
  openSheet('Was Passendes gefunden?', `<p>Hast du ein Produkt kopiert? Dann hängen wir es an „${esc(i.title)}“.</p>
    <label for="pick-url" class="label-like">Produktlink</label>
    <div class="row gap"><input id="pick-url" class="input grow" type="url" inputmode="url" enterkeyhint="done" placeholder="Link hier einfügen" data-enter="pick-url" data-l="${l.id}" data-i="${i.id}" autocomplete="off"><button type="button" class="btn" data-act="li-pick-save" data-l="${l.id}" data-i="${i.id}">Übernehmen</button></div>
    <p class="hint">Im Shop: Teilen › Link kopieren. Dann hier einfügen.</p>
    <div class="row gap wrap">${canReadClip() ? `<button type="button" class="btn btn-ghost btn-small" data-act="li-paste" data-l="${l.id}" data-i="${i.id}">Aus Zwischenablage holen</button>` : ''}<button type="button" class="btn btn-ghost btn-small" data-act="close-sheet">Später</button></div>`);
  const inp = document.getElementById('pick-url'); if (inp) inp.focus();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && pendingPick) setTimeout(askPick, 300); });
const canReadClip = () => !!(navigator.clipboard && navigator.clipboard.readText);
/* Gefundenen Link an die Idee hängen. Liefert false, wenn im Text kein Link steckt. */
function applyPicked(lId, iId, text) {
  const l = listOf(lId); const i = l && l.ideas.find((x) => x.id === iId); if (!i) return false;
  const u = firstUrl(text); if (!u) return false;
  const f = document.querySelector('form[data-form="li-edit"][data-i="' + i.id + '"]'); if (f) readIdeaForm(f, i);
  const prev = i.url; i.url = E.productUrl(/^https?:\/\//i.test(u) ? u : 'https://' + u);
  if (!$sheet.hidden) closeSheet();
  save(); render(true);
  toast('Produkt gespeichert', () => { i.url = prev; save(); render(true); });
  return true;
}
/* Einfügen ins Linkfeld (Sheet oder aufgeklappte Idee) übernimmt den Link sofort */
document.addEventListener('paste', (e) => {
  const t = e.target;
  if (t && (t.id === 'q-new' || t.id === 'i-new') && !t.value.trim()) {
    const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
    if (!firstUrl(txt)) return;
    e.preventDefault();
    const s = splitLink(txt); t.value = s.title; t.dataset.url = s.url;
    t.dispatchEvent(new Event('input', { bubbles: true }));
    if (!s.guessed) t.select();
    return;
  }
  if (!t || (t.id !== 'pick-url' && t.id !== 'le-url')) return;
  const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
  if (!firstUrl(txt)) return;
  e.preventDefault();
  if (t.id === 'pick-url') { applyPicked(t.dataset.l, t.dataset.i, txt); return; }
  const f = t.closest('form'); if (f) applyPicked(f.dataset.l, f.dataset.i, txt);
});
function listRow(l, i) {
  const o = listState.open === i.id;
  const ed = o && listState.edit === i.id;
  const occs = l.p ? occList(l.p) : [];
  const gw = i.status === 'verschenkt' ? givenWhen(l.p, i) : '';
  const loose = occs.length && i.status !== 'verschenkt' && !occs.some((x) => x.o.id === i.occ);
  const info = E.linkInfo(i.url) || null;
  const srch = info && info.kind === 'search';
  /* Hinter dem Preis steht nur bei einem feststehenden Produkt der Shop-Name: zu = Text, offen = Link zum Produkt. Suchen bleiben ohne */
  const prod = info && !srch;
  const linkIc = !prod ? '' : o ? `<a class="li-shoplink" href="${esc(hrefOf(i.url))}" target="_blank" rel="${isAffiliate(hrefOf(i.url)) ? 'sponsored noopener' : 'noopener nofollow'}">${esc(info.shop)}${ICON_OUT}<span class="sr-only"> (Produkt ansehen, öffnet neues Fenster)</span></a>` : `<span class="li-ic">${esc(info.shop)}</span>`;
  const sub = [euro(i.price), esc(gw)].filter(Boolean).join(' · ');
  const sr = [STATUS[i.status], info ? (srch ? 'noch kein Produkt' : 'Produkt bei ' + info.shop) : '', loose ? 'noch kein Anlass' : ''].filter(Boolean).join(', ');
  const k = Object.keys(STATUS).indexOf(i.status);
  const occName = (occs.find((x) => x.o.id === i.occ) || {}).name;
  /* Ohne Produkt: Zeile öffnet die Suche, „+ Link“ fügt einen eigenen Link ein. Mit Produkt: leise Zeile „Link · Ändern“ */
  const shopUrl = info ? hrefOf(i.url) : E.amazonUrl(i.title);
  const shopName = info ? info.shop : 'Amazon';
  const ad = isAffiliate(shopUrl);
  const shopRow = prod
    ? `<button type="button" data-act="li-paste" data-l="${l.id}" data-i="${i.id}" aria-label="${esc(i.title)}: Link ändern">${ICON_LINK}<span>Link${info.host ? ` <span class="li-host">· ${esc(info.host)}</span>` : ''}</span><b class="li-chg">Ändern</b></button>`
    : `<div class="li-shop"><a href="${esc(shopUrl)}" target="_blank" rel="${ad ? 'sponsored noopener' : 'noopener nofollow'}" data-pick-l="${l.id}" data-pick-i="${i.id}">${ICON_LENS}<span class="li-shop-t"><span class="li-go">Bei ${esc(shopName)} suchen${ICON_OUT}</span><span class="small">${ad ? 'Anzeige' : ''}</span></span><span class="sr-only"> (öffnet neues Fenster)</span></a>
      <button type="button" class="li-add" data-act="li-paste" data-l="${l.id}" data-i="${i.id}" aria-label="${esc(i.title)}: Eigenen Link einfügen">+ Link</button></div>`;
  const view = `<div class="li-info">
      ${shopRow}
      ${i.hobby ? `<div>${ICON_TAG}<span>Interesse</span><b>${esc(i.hobby)}</b></div>` : ''}
      ${occs.length && i.status !== 'verschenkt' ? `<button type="button" data-act="li-occ-ask" data-l="${l.id}" data-i="${i.id}">${ICON_CAL}<span>Anlass</span><b>${occName ? esc(occName) : '<span class="hint-dot"></span>Wählen'}</b></button>` : ''}
      ${i.note ? `<div>${ICON_NOTE}<span class="li-note">${esc(i.note)}</span></div>` : ''}
    </div>
    <div class="row gap-s li-actions"><button type="button" class="ic-btn" data-act="li-edit-open" data-i="${i.id}" aria-label="${esc(i.title)}: Bearbeiten">${ICON_EDIT}</button>
      <button type="button" class="ic-btn" data-act="idea-share" data-title="${esc(i.title)}" data-price="${esc(i.price || '')}" data-url="${esc(i.url ? hrefOf(i.url) : '')}" data-me="${l.p && l.p.self ? 1 : ''}" aria-label="${esc(i.title)}: ${l.p && l.p.self ? 'Wunsch teilen' : 'Teilen'}">${ICON_SHARE}</button>
      <button type="button" class="ic-btn" data-act="li-del" data-l="${l.id}" data-i="${i.id}" aria-label="${esc(i.title)}: Löschen">${ICON_TRASH}</button>
      <span class="grow"></span><button type="button" class="btn btn-small" data-act="li-open" data-i="${i.id}">Fertig</button></div>`;
  return `<li class="li-row${o ? ' is-open' : ''}${i.status === 'verschenkt' ? ' is-given' : ''}">
    ${(() => {
    const subHtml = sub || linkIc || loose ? `<span class="li-sub">${sub}${sub && linkIc ? ' · ' : ''}${linkIc}${loose ? '<span class="hint-dot" title="Noch kein Anlass"></span>' : ''}</span>` : '';
    const srTxt = `<span class="sr-only"> (${esc(sr)})</span>`;
    /* Offen mit Produkt: der Shop-Link darf nicht in einem Button liegen, deshalb Kachel und Titel als eigene Knöpfe */
    return o && prod
      ? `<div class="li-head li-head-p"><button type="button" class="li-main li-main-i" data-act="li-open" data-i="${i.id}" tabindex="-1" aria-hidden="true">${giftTile(i.title, i.hobby, i.status)}</button><span class="li-tx"><button type="button" class="li-ttl" data-act="li-open" data-i="${i.id}" aria-expanded="true"><strong class="li-title">${esc(i.title)}</strong>${srTxt}</button>${subHtml}</span></div>`
      : `<div class="li-head"><button type="button" class="li-main" data-act="li-open" data-i="${i.id}" aria-expanded="${o}">${giftTile(i.title, i.hobby, i.status)}<span class="li-tx"><strong class="li-title">${esc(i.title)}</strong>${subHtml}</span>${srTxt}</button></div>`;
  })()}
    ${o ? `<div class="li-body">
    <div class="steps" role="group" aria-label="Status">${Object.keys(STATUS).map((st, n) => `<button type="button" class="step${n === k ? ' on' : n < k ? ' past' : ''}" aria-pressed="${n === k}" data-act="li-status" data-l="${l.id}" data-i="${i.id}" data-s="${st}"><span class="step-c">${ST_ICON[st]}</span>${STATUS[st]}</button>`).join('')}</div>
    ${ed ? `<form class="li-edit" data-form="li-edit" data-l="${l.id}" data-i="${i.id}" novalidate>
      <div class="li-grid"><div><label for="le-price">Preis</label><div class="input-unit"><input id="le-price" class="input" name="price" type="number" inputmode="numeric" min="0" value="${esc(Number(i.price) ? Math.round(Number(i.price)) : '')}" placeholder="z. B. 30"><span>€</span></div></div>
        <div><label for="le-hobby">Interesse</label><input id="le-hobby" class="input" name="hobby" list="le-hobbys" value="${esc(i.hobby || '')}" placeholder="z. B. Garten" autocomplete="off"><datalist id="le-hobbys">${[...new Set((l.p ? l.p.interests : []).concat(E.ALL_INTERESTS))].map((h) => `<option value="${esc(h)}">`).join('')}</datalist></div></div>
      <div><label for="le-url">Link zum Produkt</label><input id="le-url" class="input" name="url" type="url" inputmode="url" value="${esc(i.url || '')}" placeholder="Einfügen, sonst bleibt es eine Idee" autocomplete="off"></div>
      ${occs.length ? `<div><p class="label-like" id="le-occ-l">Für welchen Anlass?</p><div class="chips" role="group" aria-labelledby="le-occ-l">${occs.map((x) => [x.o.id, x.name]).concat([['', 'Ohne Anlass']]).map(([oid, n]) => `<button type="button" class="chip chip-s" aria-pressed="${(occs.some((x) => x.o.id === i.occ) ? i.occ : '') === oid}" data-act="li-occ" data-l="${l.id}" data-i="${i.id}" data-o="${oid}">${esc(n)}</button>`).join('')}</div></div>` : ''}
      <div><label for="le-note">Notiz</label><input id="le-note" class="input" name="note" value="${esc(i.note || '')}" placeholder="z. B. Größe, Farbe, wo gesehen" autocomplete="off"></div>
      ${data.people.filter((p) => p.id !== l.id).length ? `<div><p class="label-like" id="le-move-l">${l.all ? 'Für wen?' : 'Verschieben zu'}</p><div class="chips" role="group" aria-labelledby="le-move-l">${(l.all ? [] : [[ALL, 'Allgemein']]).concat(data.people.filter((p) => p.id !== l.id).map((p) => [p.id, label(p)])).map(([id, n]) => `<button type="button" class="chip chip-s" data-act="li-move" data-l="${l.id}" data-i="${i.id}" data-to="${id}">${esc(n)}</button>`).join('')}</div></div>` : ''}
      <div class="row gap wrap li-actions"><span class="grow"></span><button type="submit" class="btn btn-small">Fertig</button></div>
    </form>` : view}
    </div>` : ''}</li>`;
}
const dateTile = (x) => `<span class="dtile" aria-hidden="true">${x.dt ? `<b>${x.dt.d}</b><span>${MON3[x.dt.m]}</span>` : '<b>?</b><span>Datum</span>'}</span>`;
/* Nach dem Anlass: einmal ruhig nachfragen, was verschenkt wurde */
function occAsk(l, x, me) {
  const who = me ? 'du' : esc(l.name);
  const open = x.pending.filter((i) => i.status !== 'gekauft').length;
  return `<section class="occ occ-ask-box"><form data-form="occ-done" data-l="${l.id}" data-o="${esc(x.o.id)}">
    <div class="occ-h as-div">${dateTile(x)}<span class="occ-t"><strong>${esc(x.name)}</strong><span class="small muted">${inDays(-x.ago)}</span></span><span class="occ-badge none">Kurz nachsehen</span></div>
    <div class="occ-ask"><p class="occ-ask-q">${esc(x.name)} ist vorbei. Was ${me ? 'hast du' : 'hat ' + who} bekommen?</p>
      <ul class="ask-list">${x.pending.map((i) => `<li><label class="ask-row"><input type="checkbox" name="g" value="${esc(i.id)}" ${i.status === 'gekauft' ? 'checked' : ''}>${giftTile(i.hobby)}<span class="grow"><strong>${esc(i.title)}</strong><span class="muted small">${[i.price ? euro(i.price) : '', i.status === 'gekauft' ? 'Gekauft' : 'Idee'].filter(Boolean).join(' · ')}</span></span></label></li>`).join('')}</ul>
      ${x.once ? '<p class="small muted">Was nicht verschenkt wurde, kommt zu „ohne Anlass“.</p>' : open || x.pending.length > 1 ? `<fieldset class="ask-keep"><legend class="small">Was nicht verschenkt wurde:</legend><div class="seg"><label><input type="radio" name="keep" value="1" checked><span>Fürs nächste Mal</span></label><label><input type="radio" name="keep" value="0"><span>Ohne Anlass</span></label></div></fieldset>` : ''}
      <div class="row gap"><button type="submit" class="btn">Fertig</button><button type="button" class="btn btn-ghost" data-act="occ-later" data-o="${esc(x.o.id + x.last)}">Später</button></div></div>
  </form></section>`;
}
function occCard(l, x, items, loose, findHref) {
  const open = !!listState.occ[x.o.id];
  const n = items.length; const bought = items.filter((i) => i.status === 'gekauft').length;
  const spent = items.reduce((sum, i) => sum + (Number(i.price) || 0), 0);
  const me = !!(l.p && l.p.self);
  if (x.ask) return occAsk(l, x, me);
  const sub = x.days == null ? 'Datum fehlt' : inDays(x.days) + (x.turns ? ' · wird ' + x.turns : '') + (x.once ? ' · ' + fmtDate(isoOf(x.once, x.dt.m, x.dt.d)) : '');
  const pc = x.budget ? Math.min(100, Math.round(spent / x.budget * 100)) : 0;
  return `<section class="occ${n || me ? '' : ' occ-empty'}">
    <button type="button" class="occ-h" data-act="occ-toggle" data-o="${x.o.id}" aria-expanded="${open}" aria-controls="occ-${x.o.id}">${dateTile(x)}
      <span class="occ-t"><strong>${esc(x.name)}</strong><span class="small muted">${sub}</span></span>
      <span class="occ-badge${n || me ? '' : ' none'}">${me ? (n ? n + (n === 1 ? ' Wunsch' : ' Wünsche') : 'Noch keine Wünsche') : n ? n + (n === 1 ? ' Geschenk' : ' Geschenke') + (bought ? ' · ' + bought + ' ✓' : '') : 'Noch offen'}</span><span class="occ-chev" aria-hidden="true">›</span></button>
    <div class="occ-b" id="occ-${x.o.id}" ${open ? '' : 'hidden'}>
      ${x.budget ? `<div class="occ-bar${spent > x.budget ? ' over' : ''}" role="img" aria-label="${spent} von ${x.budget} € verplant"><i style="width:${pc}%"></i></div><p class="occ-bartxt"><span>${spent ? spent + ' € verplant' : 'Noch nichts verplant'}</span><span>Budget ${x.budget} €</span></p>` : ''}
      ${n ? `<ul class="li-list">${items.map((i) => listRow(l, i)).join('')}</ul>` : `<p class="small occ-none">${me ? 'Was wünschst du dir zu ' + esc(x.name) + '?' : 'Für ' + esc(x.name) + ' ist noch nichts dabei.'}${loose.length ? ' Nimm eine Idee von unten:' : ''}</p>`}
      ${!n && loose.length ? `<div class="chips">${loose.slice(0, 6).map((i) => `<button type="button" class="chip chip-s" data-act="li-occ" data-l="${l.id}" data-i="${i.id}" data-o="${x.o.id}">+ ${esc(i.title)}</button>`).join('')}</div>` : ''}
      <div class="occ-foot"><a class="occ-find" href="${findHref(x.o.id)}">${ICON_SPARK}Mehr Geschenke finden<span class="sr-only"> für ${esc(x.name)}</span></a></div>
    </div></section>`;
}
function viewPerson(id) {
  const l = listOf(id);
  if (!l) return viewNotFound('Diese Liste gibt es nicht (mehr).');
  if (listState.id !== l.id) { Object.assign(listState, { id: l.id, filters: [], open: '', occ: null, hobAll: false, hobOpen: false }); hobAdd.where = ''; }
  const p = l.p; const me = !!(p && p.self); const nb = p ? nextBirthday(p) : null;
  const occs = p ? occList(p) : [];
  if (!listState.occ) { listState.occ = {}; const first = occs.find((x) => x.days != null) || occs[0]; if (first) listState.occ[first.o.id] = true; }
  /* Hobby-Chips: Hobbys aus den Ideen und aus dem Profil, nach Anzahl der Ideen sortiert (fitChips kürzt auf 3 Zeilen) */
  const hobN = (h) => l.ideas.filter((i) => i.hobby === h && i.status !== 'verschenkt').length;
  const hobbies = [...new Set(l.ideas.map((i) => i.hobby).filter(Boolean).concat(l.p ? l.p.interests : []))]
    .map((h, n) => ({ h, n, c: hobN(h) })).sort((a, b) => (b.c - a.c) || (a.n - b.n)).map((x) => x.h);
  listState.filters = listState.filters.filter((h) => hobbies.includes(h));
  const fs = listState.filters; const f = oneFilter();
  const shown = l.ideas.filter((i) => !fs.length || fs.includes(i.hobby));
  const active = shown.filter((i) => i.status !== 'verschenkt');
  const given = shown.filter((i) => i.status === 'verschenkt');
  const occIds = new Set(occs.map((x) => x.o.id));
  const loose = active.filter((i) => !occIds.has(i.occ));
  const who = p ? forName(p) : '';
  const findHref = (occ) => '#/finden' + (p ? '?person=' + p.id + (occ ? '&occ=' + encodeURIComponent(occ) : '') + (f ? '&hobby=' + encodeURIComponent(f) : '') : '?reset=1');
  const age = p ? personAge(p) : '';
  const ageTxt = typeof age === 'number' ? age + ' Jahre' : (AGE_GROUPS.find((a) => a[0] === age) || [])[2] || '';
  const facts = p ? [ageTxt, p.interests.slice(0, 3).join(', '), p.noGos.length ? p.noGos.length + (p.noGos.length === 1 ? ' No-Go' : ' No-Gos') : ''].filter(Boolean).join(' · ') : '';
  const fu = p ? followUps(l) : [];
  const editHref = p ? '#/menschen/' + p.id + '/bearbeiten' : '';
  return {
    title: l.name + ' – Wishes', tab: 'menschen',
    html: `<div class="li-head"><a class="ic-back" href="#/menschen" aria-label="Zurück zu Meine Menschen">←</a>${l.all ? '<span class="avatar av-gift" aria-hidden="true"></span>' : `<span class="avatar" aria-hidden="true">${me ? (p.name ? initial(p.name) : '★') : initial(l.name)}</span>`}<div class="grow"><h1>${esc(l.name)}</h1><p class="muted small li-sub">${esc(l.all ? 'Ideen, die noch zu niemandem gehören' : facts || (me ? 'Teile sie mit Familie und Freunden' : p.relation || cntTxt(l.ideas)))}</p></div>
      ${l.ideas.length || p ? `<details class="dd"><summary class="ic-btn" aria-label="Mehr zu ${esc(l.name)}" title="Mehr">${ICON_MORE}</summary><div class="dd-menu">
        ${l.ideas.length ? `<button type="button" class="dd-item" data-act="li-share" data-l="${l.id}">${ICON_SHARE}<span>${me ? 'Wunschliste teilen' : 'Liste teilen'}</span></button>` : ''}
        ${p ? `<a class="dd-item" href="${editHref}">${ICON_EDIT}<span>${me ? 'Meine Angaben bearbeiten' : 'Bearbeiten'}</span></a>` : ''}
        ${p && (facts || p.notes || p.relation) ? `<div class="dd-facts facts">
          ${p.relation && !me ? `<p><strong>Beziehung:</strong> ${esc(p.relation)}</p>` : ''}
          ${ageTxt ? `<p><strong>Alter:</strong> ${esc(ageTxt)}</p>` : ''}
          ${p.interests.length ? `<p><strong>${me ? 'Das mag ich' : 'Interessen'}:</strong> ${p.interests.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</p>` : ''}
          ${p.noGos.length ? `<p><strong>No-Gos:</strong> ${p.noGos.map((t) => `<span class="tag tag-no">${esc(t)}</span>`).join(' ')}</p>` : ''}
          ${me && (p.size || p.shoe) ? `<p><strong>Größen:</strong> ${esc([p.size ? 'Kleidung ' + p.size : '', p.shoe ? 'Schuhe ' + p.shoe : ''].filter(Boolean).join(' · '))}</p>` : ''}
          ${p.notes ? `<p><strong>${me ? 'Hinweis' : 'Notizen'}:</strong> ${esc(p.notes)}</p>` : ''}
          ${nb && !me ? `<button type="button" class="btn btn-ghost btn-small" data-act="ics-one" data-p="${p.id}">Geburtstag in Kalender</button>` : ''}
        </div>` : ''}
      </div></details>` : ''}</div>
    <form data-form="idea" data-l="${l.id}" class="quick"><label class="sr-only" for="i-new">Neue Idee</label><input id="i-new" class="input" name="title" placeholder="${l.all ? 'Idee notieren …' : me ? 'Wunsch notieren …' : 'Idee für ' + esc(l.name) + (f ? ' (' + esc(f) + ')' : '') + ' …'}" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn quick-btn" aria-label="${me ? 'Wunsch' : 'Idee'} hinzufügen">+</button></form>
    <div class="i-drop" id="i-drop" hidden></div>
    ${hobbies.length || fs.length || p ? `<div class="li-facets"><button type="button" class="facet${fs.length ? ' on' : ''}" data-act="li-hobopen" aria-expanded="${!!listState.hobOpen}" aria-controls="li-hob">${esc(fs.length ? fs.slice(0, 2).join(', ') + (fs.length > 2 ? ' +' + (fs.length - 2) : '') : hobbies.length ? 'Alle Interessen' : 'Interessen')}<span class="facet-c" aria-hidden="true">${listState.hobOpen ? '▴' : '▾'}</span></button></div>` : ''}
    ${(hobbies.length || fs.length || p) && listState.hobOpen ? `<div class="fpanel" id="li-hob"><div class="chips hob-filter${listState.hobAll ? ' all' : ''}" role="group" aria-label="Nach Interesse filtern">${hobbies.length ? `<button type="button" class="chip chip-s" aria-pressed="${!fs.length}" data-act="li-filter" data-v="">Alle</button>` : ''}${hobbies.map((h) => `<button type="button" class="chip chip-s${hobN(h) ? '' : ' chip-zero'}" aria-pressed="${fs.includes(h)}" data-act="li-filter" data-v="${esc(h)}">${esc(h)}${hobN(h) ? `<span class="chip-n">${hobN(h)}</span>` : ''}</button>`).join('')}<button type="button" class="chip chip-s chip-more" data-act="hob-more" aria-expanded="${!!listState.hobAll}" hidden></button>${p && p.interests.length <= 3 ? `<button type="button" class="chip chip-s chip-add" data-act="hob-add" data-w="li" aria-expanded="${hobAdd.where === 'li'}">+ Interesse</button>` : ''}</div>${hobAddPanel('li')}</div>` : ''}
    ${occs.length ? `<div class="occs">${occs.map((x) => occCard(l, x, active.filter((i) => i.occ === x.o.id), loose, findHref)).join('')}</div>` : ''}
    ${(() => { const past = p ? occPast(p) : []; return past.length ? `<details class="more occ-past"><summary>Vergangene Anlässe (${past.length})</summary><ul class="list">${past.map((x) => { const g = l.ideas.filter((i) => i.occ === x.o.id && i.status === 'verschenkt').length; return `<li class="list-row">${dateTile(x)}<span class="grow"><strong>${esc(x.name)}</strong><span class="muted small">${fmtDate(isoOf(x.once, x.dt.m, x.dt.d))} · einmalig${g ? ' · ' + g + ' verschenkt' : ''}</span></span></li>`; }).join('')}</ul></details>` : ''; })()}
    ${p && !occs.length ? `<p class="hint"><a href="${editHref}">Anlässe hinzufügen</a>, z. B. Geburtstag oder Weihnachten, mit eigenem Budget.</p>` : ''}
    ${occs.length && (loose.length || active.length) ? '<h2 class="h-small li-sec">Weitere Ideen · ohne Anlass</h2>' : ''}
    ${loose.length ? `<ul class="li-list">${loose.map((i) => listRow(l, i)).join('')}</ul>` : (active.length ? (occs.length ? '<p class="hint">Alle Ideen haben einen Anlass.</p>' : '') : `<p class="empty">${f ? 'Noch keine Idee zu ' + esc(f) + '.' : me ? 'Noch leer. Notiere oben, was du dir wünschst, dann teil die Liste.' : 'Noch leer. Tipp oben eine Idee ein oder lass dir welche vorschlagen.'}</p>`)}
    ${fu.length ? `<section class="follow" aria-labelledby="fu-h"><h2 class="h-small" id="fu-h">Passt zu Verschenktem</h2><ul class="follow-list">${fu.map((x) => `<li class="follow-row">${giftTile(x.title, x.hobby)}<span class="grow"><strong>${esc(x.title)}</strong><span class="small muted">ca. ${euro(x.price)} · weil ${esc(x.from.title)}${givenWhen(p, x.from) ? ' (' + esc(givenWhen(p, x.from)) + ')' : ''} gut ankam</span></span><button type="button" class="add-btn" data-act="fu-add" data-l="${l.id}" data-title="${esc(x.title)}" data-price="${x.price}" data-url="${esc(x.url)}" data-hobby="${esc(x.hobby || '')}" aria-label="${esc(x.title)}: Merken">${ICON_PLUS}</button></li>`).join('')}</ul></section>` : ''}
    ${given.length ? `<details class="section more" ${given.some((i) => i.id === listState.open) ? 'open' : ''}><summary>${me ? 'Schon bekommen' : 'Schon verschenkt'} (${given.length})</summary><ul class="li-list">${given.map((i) => listRow(l, i)).join('')}</ul></details>` : ''}
`,
  };
}

function viewHelp() {
  const mail = CFG.feedbackMail ? `<p>Fragen oder Ideen? Schreib an <a href="mailto:${esc(CFG.feedbackMail)}">${esc(CFG.feedbackMail)}</a>.</p>` : '';
  const qa = [
    ['Wie funktioniert die Wichtel-Auslosung?', 'Du trägst alle Namen ein und tippst auf „Auslosen“. Danach schickst du jeder Person ihren eigenen Link. Wer den Link öffnet, sieht nur, wen er oder sie beschenkt – plus passende Geschenkideen. Ein Konto braucht niemand.'],
    ['Kann ich als Organisator:in selbst mitmachen?', 'Ja. Trag dich einfach mit ein und öffne nur deinen eigenen Link. Die Zuordnung der anderen zeigt Wishes dir nicht an.'],
    ['Wo werden meine Daten gespeichert?', 'Nur auf deinem Gerät, im Speicher deines Browsers. Wishes hat keinen Server, der deine Personen oder Ideen speichert. Wichtel- und Wunschzettel-Links enthalten die nötigen Angaben selbst.'],
    ['Warum steht an manchen Links „Anzeige“?', 'Das sind Partner-Links zu Shops. Kaufst du dort, erhält Wishes eine kleine Provision. Der Preis für dich bleibt gleich. So bleibt Wishes kostenlos.'],
    ['Woher kommen die Geschenkideen?', 'Aus einer handverlesenen Sammlung mit über 300 Ideen, sortiert nach Interessen, Preis und No-Gos. Die Auswahl ist regelbasiert, keine künstliche Intelligenz.'],
    ['Wie bekomme ich meine Daten auf ein neues Handy?', 'Unter „Menschen“ → „Sicherung herunterladen“. Die Datei öffnest du auf dem neuen Gerät über „Sicherung einspielen“.'],
    ['Kann ich meinen Wunschzettel später ändern?', 'Ja. Öffne „Meine Wunschliste“ (unter Meine Menschen), ändere deine Wünsche und tippe auf „Teilen“. Da der Link die Wünsche selbst enthält, bekommst du dabei einen neuen Link – schick ihn einfach noch einmal in die Gruppe. Jeder Wunschzettel zeigt, von wann er ist.'],
    ['Was passiert mit alten Wichtel-Links nach dem Neu-Auslosen?', 'Jeder Link enthält die Person, die beschenkt wird. Alte Links lassen sich weiter öffnen, zeigen aber die alte Auslosung (mit ihrem Datum). Lost du neu aus oder änderst die Teilnehmer, ändert sich die Zuordnung – deshalb braucht jede Person dann ihren neuen Link. Wishes warnt dich vorher und zeigt dir, wer einen neuen Link braucht.'],
    ['Was bedeuten Idee, Gekauft und Verschenkt?', '„Idee“ ist ein Einfall, „Gekauft“ heißt, das Geschenk liegt bereit, und „Verschenkt“ verschiebt es in die Liste „Schon verschenkt“. So schenkst du nichts doppelt.'],
    ['Kann ich Wishes als App installieren?', 'Ja. Öffne das Browser-Menü und wähle „Zum Startbildschirm hinzufügen“ bzw. „App installieren“. Wishes funktioniert dann auch offline.'],
  ];
  return {
    title: 'Hilfe – Wishes', tab: '',
    html: `<p class="crumb"><a href="#/" data-act="back">← Zurück</a></p><h1>Hilfe</h1><div class="faq">${qa.map(([q, a]) => `<details class="card"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>${mail}`,
  };
}
function viewNotFound(msg) {
  return { title: 'Nicht gefunden – Wishes', tab: '', html: `<h1>Hoppla</h1><p>${esc(msg || 'Diese Seite gibt es nicht.')}</p><a class="btn" href="#/">Zur Startseite</a>` };
}

/* ===================== Entwürfe (nichts geht verloren) ===================== */
const DRAFT_KEY = 'giftmind2-drafts';
const DRAFT_FORMS = 'form[data-form="wichtel"], form[data-form="person"], form[data-form="wish"]';
const draftRoute = () => location.hash.split('?')[0] || '#/';
function readDrafts() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch (e) { return {}; } }
function writeDrafts(d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) { /* egal */ } }
function clearDraft() { const d = readDrafts(); delete d[draftRoute()]; writeDrafts(d); }
let draftTimer = null; let draftSuspended = false;
function scheduleDraftSave() {
  if (draftSuspended) return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    const f = document.querySelector(DRAFT_FORMS); if (!f) return;
    const fields = {};
    [...f.elements].forEach((el) => { if (el.name && !['pname', 'xa', 'xb', 'wt', 'wu'].includes(el.name) && el.type !== 'submit' && el.type !== 'button') fields[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; });
    const chips = {}; Object.keys(draft).forEach((k) => { if (/_(interests|noGos)$/.test(k)) chips[k] = draft[k]; });
    const entry = { at: Date.now(), form: f.dataset.form, fields, chips };
    if (document.getElementById('w-names')) { entry.names = readNames(); entry.excl = readExcl(); }
    if (document.getElementById('z-wishes')) entry.wishes = readWishes();
    const all = readDrafts(); all[draftRoute()] = entry; writeDrafts(all);
  }, 300);
}
function restoreDraft() {
  const f = document.querySelector(DRAFT_FORMS); if (!f) return;
  const e = readDrafts()[draftRoute()]; if (!e || e.form !== f.dataset.form) return;
  draftSuspended = true;
  if (e.names) { document.getElementById('w-names').innerHTML = e.names.map((v, i) => nameRow(i, v)).join(''); draft.wExcl = e.excl || []; refreshExcl(); }
  if (e.wishes) document.getElementById('z-wishes').innerHTML = e.wishes.map((x, i) => wishRow(i, x)).join('');
  Object.keys(e.chips || {}).forEach((k) => { draft[k] = e.chips[k]; refreshChips(k); });
  ['bm', 'by'].concat(Object.keys(e.fields || {})).forEach((n) => { const el = f.elements[n]; if (!el || e.fields[n] == null) return; if (el.type === 'checkbox') { el.checked = e.fields[n] === '1'; el.dispatchEvent(new Event('input', { bubbles: true })); } else el.value = e.fields[n]; });
  if (f.elements.by) { const w = document.getElementById('p-age-wrap'); if (w) w.hidden = !!f.elements.by.value; }
  if (f.elements.bm && f.elements.bm.value !== '') { const keep = e.fields.bd; limitDays(f); f.elements.bd.value = keep || ''; }
  const note = document.createElement('div');
  note.className = 'card soft draft-note row gap wrap';
  note.innerHTML = '<span class="grow">Dein Entwurf von vorhin ist wiederhergestellt.</span><button type="button" class="btn btn-ghost btn-small" data-act="draft-discard">Verwerfen</button>';
  f.parentNode.insertBefore(note, f);
  draftSuspended = false;
}

/* ===================== Router ===================== */
let lastRoute = null;
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const seg = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  const [a, b, c] = seg;
  if (!a) return viewHome();
  if (a === 'finden') return viewFinder(q);
  if (a === 'merken') return viewMerken(q);
  if (a === 'wichteln' && !b) return viewWichtelList();
  if (a === 'wichteln' && b === 'neu') return viewWichtelNew('', q);
  if (a === 'wichteln' && c === 'bearbeiten') return viewWichtelNew(b);
  if (a === 'wichteln') return viewWichtelGroup(b);
  if (a === 'w' && b) return viewReveal(b);
  if (a === 'wunschzettel') { const me = ensureSelf(); if (q.name && !me.name) { me.name = q.name; save(); } history.replaceState(null, '', '#/menschen/' + me.id); return viewPerson(me.id); }
  if (a === 'z' && b) return viewWishView(b);
  if (a === 'menschen' && !b) return viewPeople();
  if (a === 'menschen' && b === ALL) return viewPerson(ALL);
  if (a === 'menschen' && b === ME && c === 'bearbeiten') return viewPersonForm(ME);
  if (a === 'menschen' && b === ME) return viewPerson(ME);
  if (a === 'menschen' && b === 'neu') return viewPersonForm('');
  if (a === 'menschen' && c === 'bearbeiten') return viewPersonForm(b);
  if (a === 'menschen') return viewPerson(b);
  if (a === 'hilfe') return viewHelp();
  return viewNotFound();
}
/* Idee von einer Ratgeber-Seite übernehmen: #/merken?t=Titel&p=Preis&u=Link&h=Hobby → Start, dann „merken für …“ */
function viewMerken(q) {
  const idea = { title: String(q.t || '').trim().slice(0, 120), price: String(q.p || '').replace(/[^\d.,]/g, ''), url: isAffiliate(q.u) ? q.u : '', hobby: q.h || '' };
  history.replaceState(null, '', '#/');
  const v = viewHome(); const after = v.after;
  v.after = () => {
    if (after) after();
    if (!idea.title) return;
    if (savedWhere(idea.title).length) { toast('„' + idea.title + '“ ist schon gemerkt'); return; }
    if (!data.people.length) {
      const sv = newIdea({ id: uid('s'), title: idea.title, price: idea.price, url: idea.url, hobby: idea.hobby }); data.saved.unshift(sv); save(); render(true);
      toast('In „Allgemein“ gemerkt', { label: 'Person zuordnen', fn: () => { if (data.saved.includes(sv)) saveIdeaSheet(Object.assign({}, sv, { savedId: sv.id }), ''); } });
      return;
    }
    saveIdeaSheet(idea, '');
  };
  return v;
}
function render(keepScroll) {
  const v = route();
  $main.innerHTML = v.noFoot ? v.html : '<div class="view">' + v.html + '</div>' + footer();
  document.title = v.title;
  document.querySelectorAll('.tabbar a').forEach((l) => {
    if (l.dataset.tab === v.tab) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
  });
  if (v.after) v.after();
  fitChips();
  restoreDraft();
  const r = location.hash;
  if (!keepScroll && r !== lastRoute) {
    window.scrollTo(0, 0);
    if (lastRoute !== null) $main.focus({ preventScroll: true });
  }
  lastRoute = r;
}
window.addEventListener('hashchange', () => {
  navCount++;
  sortMode = false;
  if (!$sheet.hidden) closeSheet();
  /* Hinweise (und ihr „Rückgängig“) gehören zur Ansicht, in der sie entstanden sind */
  if (location.hash !== toastHash) { $toast.classList.remove('show'); toastUndo = null; }
  render();
});

/* ===================== Aktionen ===================== */
function toggleChip(btn) {
  const box = btn.closest('.chips'); const key = box.dataset.key; const v = btn.dataset.v;
  const list = draft[key] || (draft[key] = []);
  const i = list.indexOf(v);
  if (i >= 0) list.splice(i, 1); else list.push(v);
  btn.setAttribute('aria-pressed', String(i < 0));
  onDraftChange(key);
}
function addChipValue(key, v) {
  const list = draft[key] || (draft[key] = []);
  const known = E.ALL_INTERESTS.find((x) => norm(x) === norm(v));
  if (!isNogoKey(key) && known) v = known;
  const dup = list.some((x) => norm(x) === norm(v));
  if (!dup) list.push(v);
  refreshChips(key);
  onDraftChange(key);
  return !dup;
}
function addCustomChip(key) {
  const input = document.getElementById('add-' + key); if (!input) return;
  const v = input.value.trim(); if (!v) { input.focus(); toast('Tippe zuerst etwas ins Feld ein.'); return; }
  input.value = '';
  const added = addChipValue(key, v);
  input.focus();
  if (added) chipStatus(key, v + ' hinzugefügt'); else toast('„' + v + '“ ist schon ausgewählt');
}
function removeChip(btn) {
  const key = btn.closest('.chips').dataset.key; const v = btn.dataset.v;
  const list = draft[key] || [];
  const i = list.indexOf(v); if (i >= 0) list.splice(i, 1);
  refreshChips(key);
  onDraftChange(key);
  const rest = document.querySelectorAll('#cg-' + key + ' button');
  (rest[Math.min(i, rest.length - 1)] || document.querySelector('.pick-open[data-key="' + key + '"]')).focus();
  chipStatus(key, v + ' entfernt');
}
function onDraftChange(key) {
  if (key.startsWith('f_')) {
    finder.interests = draft.f_interests; finder.noGos = draft.f_noGos;
    finder.hobBase = finder.hobBase || []; (draft.f_interests || []).forEach((h) => { if (!finder.hobBase.includes(h)) finder.hobBase.push(h); });
    updateFinder(false);
  }
  if (key === 'r_interests') {
    revealState.interests = draft.r_interests;
    data.rint = data.rint || {}; data.rint[revealState.key] = draft.r_interests.slice(); save();
    const w = decode(location.hash.split('/')[2] || '');
    if (w) {
      revealState.results = E.suggest({ name: w.t, interests: draft.r_interests, budget: w.b, count: 20 }); const r = document.getElementById('r-results'); if (r) r.innerHTML = ideasList(revealState.results, w.t);
      const rj = document.getElementById('r-jump'); if (rj) { rj.textContent = revealState.results.length + ' Ideen für ' + w.t + ' aktualisiert ↓'; rj.classList.remove('pulse'); void rj.offsetWidth; rj.classList.add('pulse'); }
    }
  }
}

let pendingIdea = null;
/* Kontext für neu angelegte Personen: was im Finder bzw. beim Wichteln schon ausgewählt war */
function currentPrefill() {
  const a = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  if (a === 'finden') return { interests: (draft.f_interests || []).slice(), noGos: (draft.f_noGos || []).slice(), budget: finder.budget || '' };
  if (a === 'w') { const w = decode(location.hash.split('/')[2] || ''); return { interests: (draft.r_interests || []).slice(), noGos: [], budget: (w && w.b) || '' }; }
  return { interests: [], noGos: [], budget: '' };
}
function saveIdeaSheet(idea, preferName) {
  pendingIdea = idea;
  const t = idea.title.toLowerCase();
  const has = (p) => p.ideas.some((i) => i.title.toLowerCase() === t);
  const fp = finder.pid && person(finder.pid);
  const match = (fp && preferName && preferName.toLowerCase() === String(finder.pidName || '').toLowerCase() ? fp : null) || others().find((p) => preferName && p.name.toLowerCase() === preferName.toLowerCase());
  const me = selfP() || { self: true, id: ME, name: '', ideas: [] };
  const list = others().concat([me]);
  const people = match ? [match].concat(list.filter((p) => p !== match && !(match.self && p.self))) : list;
  const inSaved = !idea.savedId && data.saved.some((s) => s.title.toLowerCase() === t);
  const pf = currentPrefill();
  const pfText = [pf.interests.length ? pf.interests.join(', ') : '', pf.budget ? 'Budget ' + pf.budget + ' €' : ''].filter(Boolean).join(' · ');
  openSheet('„' + idea.title + '“ merken für …', `<ul class="list">${people.map((p) => (has(p)
    ? `<li><div class="list-row is-done" aria-disabled="true"><span class="avatar${p.self ? ' av-checks' : ''}" aria-hidden="true">${p.self ? '★' : initial(p.name)}</span><span class="grow"><strong>${esc(label(p))}</strong><span class="small ok">✓ schon gemerkt</span></span></div></li>`
    : `<li><button type="button" class="list-row as-btn" data-act="save-to" data-p="${p.self ? ME : p.id}"><span class="avatar${p.self ? ' av-checks' : ''}" aria-hidden="true">${p.self ? '★' : initial(p.name)}</span><span class="grow"><strong>${esc(label(p))}</strong>${p.self ? '<span class="muted small">Auf deine Wunschliste</span>' : p.relation ? `<span class="muted small">${esc(p.relation)}</span>` : ''}</span></button></li>`)).join('')}
    ${idea.savedId ? '' : (inSaved
      ? '<li><div class="list-row is-done" aria-disabled="true"><span class="avatar" aria-hidden="true">✦</span><span class="grow"><strong>Allgemein</strong><span class="small ok">✓ schon gemerkt</span></span></div></li>'
      : '<li><button type="button" class="list-row as-btn" data-act="save-to" data-p=""><span class="avatar" aria-hidden="true">✦</span><span class="grow"><strong>Allgemein</strong><span class="muted small">Du kannst die Idee später jemandem zuordnen</span></span></button></li>')}</ul>
    <form data-form="save-new" class="new-person"><label for="sn"><strong>Neue Person anlegen</strong></label>
      <div class="row gap"><input id="sn" class="input" name="name" placeholder="Name, z. B. Oma" value="${match ? '' : esc(preferName || '')}" autocomplete="off"><button type="submit" class="btn">Anlegen</button></div>
      ${pfText ? `<p class="hint">Übernimmt deine Auswahl: ${esc(pfText)}</p>` : ''}</form>`);
}

/* ---------- Liste teilen: was, wie und in welchem Design ---------- */
const DESIGNS = [['klassisch', 'Klassisch'], ['weihnachten', 'Weihnachten'], ['geburtstag', 'Geburtstag'], ['baby', 'Baby & Kind'], ['sterne', 'Sternenhimmel']];
const designFor = (kind) => (kind === 'xmas' ? 'weihnachten' : kind === 'bd' ? 'geburtstag' : 'klassisch');
function shareSheet(lid) {
  const l = listOf(lid); if (!l) return;
  const p = l.p; const me = !!(p && p.self);
  const act = l.ideas.filter((i) => i.status !== 'verschenkt');
  const occs = p ? occList(p).map((x) => Object.assign(x, { n: act.filter((i) => i.occ === x.o.id).length })).filter((x) => x.n) : [];
  const first = occs[0];
  const unit = (n) => (l.all ? (n === 1 ? 'Idee' : 'Ideen') : (n === 1 ? 'Wunsch' : 'Wünsche'));
  openSheet(me ? 'Meine Wunschliste teilen' : l.all ? 'Liste teilen' : 'Wunschliste von ' + l.name + ' teilen', `<form data-form="share" data-l="${l.id}" class="share-form">
    ${occs.length ? `<fieldset class="field"><legend>Was teilen?</legend><div class="opt-list">
      <label class="opt-row"><input type="radio" name="occ" value="" checked data-live="share-occ" data-d="klassisch"><span><strong>Alles</strong><span class="muted small">${act.length} ${unit(act.length)}</span></span></label>
      ${occs.map((x) => `<label class="opt-row"><input type="radio" name="occ" value="${x.o.id}" data-live="share-occ" data-d="${designFor(x.o.kind)}"><span><strong>Nur ${esc(x.name)}</strong><span class="muted small">${x.n} ${unit(x.n)}${x.days != null ? ' · ' + inDays(x.days) : ''}</span></span></label>`).join('')}
    </div></fieldset>` : ''}
    <fieldset class="field"><legend>Design</legend><input type="hidden" name="design" value="klassisch"><div class="design-pick">${DESIGNS.map(([k, n]) => `<button type="button" class="design-sw" data-act="share-design" data-v="${k}" aria-pressed="${k === 'klassisch'}"><span class="wl-prev wl-${k}" aria-hidden="true"></span><span>${n}</span></button>`).join('')}</div></fieldset>
    <p class="hint">Interessen, No-Gos und Notizen bleiben privat. Geteilt werden nur die Titel und Links.</p>
    <button type="submit" class="btn wide">Link teilen</button></form>`);
}
async function shareGo(f) {
  const l = listOf(f.dataset.l); if (!l) return;
  const oid = (f.elements.occ && f.elements.occ.value) || '';
  const design = f.elements.design.value || 'klassisch';
  const on = oid && l.p ? occName(l.p, oid) : '';
  const kind = on ? (arr(l.p.occasions).find((o) => o.id === oid) || {}).kind : '';
  const zu = on ? (kind === 'xmas' ? 'zu Weihnachten' : kind === 'custom' ? '· ' + on : 'zum ' + on) : '';
  const pick = l.ideas.filter((i) => i.status !== 'verschenkt' && (!oid || i.occ === oid));
  const me = selfP();
  const from = (me && me.name) || (data.wish && data.wish.n) || '';
  const extra = Object.assign({}, zu ? { o: zu } : {}, design !== 'klassisch' ? { d: design } : {});
  closeSheet();
  if (l.p && l.p.self) {
    if (!l.p.name.trim()) { toast('Trag zuerst deinen Namen ein, damit man weiß, von wem die Liste ist.'); location.hash = '#/menschen/' + l.p.id + '/bearbeiten'; return; }
    const wasEdit = !!data.wish;
    data.wish = Object.assign({ v: 1, at: localIso(), n: l.p.name, w: pick.map((i) => Object.assign({ t: i.title }, i.url ? { u: hrefOf(i.url) } : {})), s: { k: l.p.size || '', sh: l.p.shoe || '' }, m: l.p.notes || '' }, extra);
    if (save()) wishShareSheet(wasEdit);
    return;
  }
  const items = pick.map((i) => Object.assign({ t: i.title }, i.url ? { u: hrefOf(i.url) } : {}, i.status === 'gekauft' ? { g: 1 } : {}));
  const wish = !l.all;
  const u = shareUrl('z/' + encode(Object.assign({ n: l.all ? 'alle' : l.name, w: items, at: localIso() }, wish ? {} : { l: 1 }, from ? { f: from } : {}, extra)));
  const text = wish ? '🎁 Die Wunschliste von ' + l.name + (zu ? ' ' + zu : '') + ':' : '🎁 ' + (from ? 'Ideen von ' + from : 'Geschenkideen') + (l.all ? '' : ' für ' + l.name) + (zu ? ' ' + zu : '') + ':';
  if (canShare()) { if (await shareLink(wish ? 'Wunschliste' : 'Geschenkideen', text, u) === 'shared') toast('Danke fürs Teilen!'); return; }
  const ok = await copyText(u); if (ok) toast('Link zur Liste kopiert'); else linkSheet('Link zur Liste', 'Automatisches Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn selbst.', u, text);
}

const actions = {
  'undo': () => {
    const fn = toastUndo; toastUndo = null; $toast.classList.remove('show'); if (fn) { fn(); setTimeout(() => toast('Wiederhergestellt'), 40); }
    setTimeout(() => { const h = $main.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }, 30);
  },
  'close-sheet': () => closeSheet(),
  'sheet-share': async () => { if (sheetShare && navigator.share) { try { await navigator.share(sheetShare); } catch (e) { /* abgebrochen */ } } },
  'toast-close': () => { clearTimeout(toastTimer); $toast.classList.remove('show'); toastUndo = null; },
  'focus-field': (t) => { const el = document.getElementById(t.dataset.id); if (el) { const det = el.closest('details'); if (det) det.open = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); } },
  'draft-new': () => {
    const all = readDrafts(); const old = all['#/wichteln/neu']; delete all['#/wichteln/neu']; writeDrafts(all);
    render(true);
    toast('Angefangene Runde verworfen', () => { const d = readDrafts(); d['#/wichteln/neu'] = old; writeDrafts(d); render(true); });
  },

  'draft-discard': () => {
    const all = readDrafts(); const key = draftRoute(); const old = all[key];
    clearDraft(); render(true);
    toast('Entwurf verworfen', () => { const d = readDrafts(); d[key] = old; writeDrafts(d); render(true); });
  },
  'back': () => { if (history.length > 1) history.back(); else location.hash = '#/'; },
  'close-sheet-nav': (t) => { closeSheet(); location.hash = t.getAttribute('href'); },
  'confirm-yes': () => { const fn = confirmFn; confirmFn = null; closeSheet(); if (fn) fn(); },
  'install': async () => { if (!installEvent) return; installEvent.prompt(); installEvent = null; const b = document.getElementById('install'); if (b) b.hidden = true; },
  'chip': (t) => toggleChip(t),
  'pick-open': (t) => pickOpen(t.dataset.key),
  'pick-toggle': (t) => { pickToggle(t.dataset.v); pickRender('[data-v="' + CSS.escape(t.dataset.v) + '"]'); },
  'pick-cat': (t) => { pick.cat = t.dataset.v; pickRender('[data-act="pick-cat"][data-v="' + CSS.escape(t.dataset.v) + '"]'); },
  'pick-add': () => pickAdd(),
  'chip-remove': (t) => removeChip(t),
  'chip-add': (t) => addCustomChip(t.dataset.key),
  'f-budget': (t) => {
    finder.budget = Number(t.dataset.v);
    t.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === t)));
    finder.open = ''; updateFinder(false); refreshFacets('budget');
  },
  'f-rel': (t) => {
    finder.rel = t.dataset.v;
    t.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === t)));
    finder.open = ''; updateFinder(false); refreshFacets('rel');
  },
  'f-gender': (t) => {
    finder.gender = t.dataset.v;
    t.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === t)));
    finder.open = ''; updateFinder(false); refreshFacets('gender');
  },
  'f-facet': (t) => {
    const v = t.dataset.v;
    finder.open = finder.open === v ? '' : v; refreshFacets(v);
  },
  'f-hob': (t) => {
    /* Wie auf der Personenseite: aus „Alle“ heraus wählt ein Tipp nur dieses Hobby, danach schaltet jeder Tipp eins dazu oder weg */
    const v = t.dataset.v; const list = draft.f_interests; const base = finder.hobBase || [];
    const all = base.length > 0 && base.every((x) => list.includes(x));
    let next;
    if (base.length === 1) next = list.includes(v) ? [] : [v];
    else { next = !v ? base : all ? [v] : list.includes(v) ? list.filter((x) => x !== v) : list.concat([v]); if (!next.length) next = base; }
    list.splice(0, list.length, ...next);
    refreshChips('f_interests'); onDraftChange('f_interests');
    const b = document.querySelector('#f-hobs [data-v="' + v.replace(/"/g, '\\"') + '"]'); if (b) b.focus({ preventScroll: true });
  },
  'hob-add': (t) => hobAddToggle(t.dataset.w),
  'hob-pick': (t) => hobAddValue(t.dataset.w, t.dataset.v),
  'f-age': (t) => {
    finder.age = finder.age === t.dataset.v ? '' : t.dataset.v;
    t.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(finder.age === c.dataset.v)));
    finder.open = ''; updateFinder(false); refreshFacets('age');
  },
  'f-more': () => {
    const from = finderMore();
    const r = document.getElementById('f-results'); r.innerHTML = finderResultsHtml(from); savedBar();
    const first = r.querySelectorAll('.idea-open')[from];
    if (first) first.focus(); else { const b = r.querySelector('[data-act="f-more"]') || r.querySelector('.hint.center'); if (b) b.focus && b.focus(); }
    if (finder.results.length === from) toast('Keine weiteren Ideen – ändere Budget oder Interessen');
  },
  'f-nope': (t) => {
    const title = t.dataset.title; (finder.nope = finder.nope || new Set()).add(title);
    const i = finder.results.findIndex((x) => x.title === title); if (i < 0) return;
    const ex = new Set(finder.results.map((x) => x.title).concat([...finder.nope]));
    const rep = E.suggest({ name: finder.name, interests: draft.f_interests, noGos: draft.f_noGos, budget: finder.budget, gender: finder.gender, age: finder.age, rel: finder.rel, lastMinute: finder.lastMinute, count: 1 + savedForPerson().size, exclude: ex }).filter((r) => !savedForPerson().has(r.title.toLowerCase())).slice(0, 1);
    if (rep.length) finder.results.splice(i, 1, rep[0]); else finder.results.splice(i, 1);
    const r = document.getElementById('f-results'); r.innerHTML = finderResultsHtml(); savedBar();
    const li = r.querySelectorAll('.idea')[i]; if (li) { li.classList.add('fresh'); li.querySelector('.idea-open').focus(); }
    toast(rep.length ? 'Ersetzt durch „' + rep[0].title + '“' : 'Entfernt');
  },
  'idea-open': (t) => { const m = document.getElementById(t.getAttribute('aria-controls')); const open = t.getAttribute('aria-expanded') === 'true'; t.setAttribute('aria-expanded', String(!open)); if (m) m.hidden = open; },
  'float-jump': (t) => { const h = document.getElementById(t.dataset.target); if (h) { h.setAttribute('tabindex', '-1'); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); h.focus({ preventScroll: true }); } },
  'r-jump': () => { const h = document.getElementById('r-h'); if (h) { h.setAttribute('tabindex', '-1'); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); h.focus({ preventScroll: true }); } },
  'f-jump': () => { const h = document.getElementById('f-res-h'); if (h) { h.setAttribute('tabindex', '-1'); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); h.focus({ preventScroll: true }); } },
  'save-idea': (t) => {
    const idea = { title: t.dataset.title, price: t.dataset.price, url: t.dataset.url, hobby: t.dataset.hobby || '' };
    const ctx = (t.dataset.ctx || '').trim().toLowerCase();
    const fp = finder.pid && person(finder.pid);
    const who = (fp && ctx === String(finder.pidName || '').toLowerCase() ? fp : null) || (ctx && others().find((p) => p.name.toLowerCase() === ctx));
    /* Sucht man für eine Person aus der Liste, landet die Idee direkt dort */
    if (who && !savedWhere(idea.title).length) { pendingIdea = idea; const b = document.createElement('button'); b.dataset.p = who.id; actions['save-to'](b); return; }
    /* Noch keine Personen: direkt in „Allgemein“ merken, zuordnen geht über den Hinweis */
    if (!data.people.length && !savedWhere(idea.title).length) {
      const sv = newIdea({ id: uid('s'), title: idea.title, price: idea.price, url: idea.url, hobby: idea.hobby || '' }); data.saved.unshift(sv); save(); refreshSaveButtons(idea.title);
      toast('Gemerkt in „Allgemein“', { label: 'Person zuordnen', fn: () => { if (data.saved.includes(sv)) saveIdeaSheet(Object.assign({}, sv, { savedId: sv.id }), t.dataset.ctx); } });
      return;
    }
    saveIdeaSheet(idea, t.dataset.ctx);
  },
  'save-to': (t) => {
    const idea = pendingIdea; if (!idea) return;
    const pid = t.dataset.p; closeSheet();
    if (pid) {
      const p = pid === ME ? ensureSelf() : person(pid); const ni = newIdea({ title: idea.title, price: idea.price, url: idea.url, hobby: idea.hobby || '', note: idea.note || '', status: idea.status || 'idee' });
      const occ = finder.pid === p.id && finder.occ && arr(p.occasions).some((o) => o.id === finder.occ) ? finder.occ : '';
      if (occ) ni.occ = occ;
      p.ideas.unshift(ni); save();
      toast(onList(p) + ' gemerkt' + (occ ? ' (' + occName(p, occ) + ')' : ''), () => { p.ideas.splice(p.ideas.indexOf(ni), 1); save(); refreshSaveButtons(idea.title); });
    } else { const sv = newIdea({ id: uid('s'), title: idea.title, price: idea.price, url: idea.url, hobby: idea.hobby || '' }); data.saved.unshift(sv); save(); toast('In „Allgemein“ gemerkt', () => { data.saved = data.saved.filter((x) => x !== sv); save(); refreshSaveButtons(idea.title); }); }
    if (idea.savedId) { data.saved = data.saved.filter((s) => s.id !== idea.savedId); save(); render(true); }
    refreshSaveButtons(idea.title);
    pendingIdea = null;
  },
  'saved-assign': (t) => { const s = data.saved.find((x) => x.id === t.dataset.id); if (!s) return; if (!data.people.length) { toast('Leg zuerst eine Person an.'); return; } saveIdeaSheet(Object.assign({}, s, { savedId: s.id }), ''); },
  'saved-del': (t) => {
    const idx = data.saved.findIndex((x) => x.id === t.dataset.id); if (idx < 0) return;
    const [s] = data.saved.splice(idx, 1); save(); render(true);
    toast('„' + s.title + '“ gelöscht', () => { data.saved.splice(idx, 0, s); save(); render(true); });
  },

  /* Wichteln */
  'w-add': (t, e, raw) => {
    const inp = document.getElementById('w-new'); if (!inp) return;
    const parts = (typeof raw === 'string' ? raw : inp.value).split(/[\r\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) { inp.focus(); return; }
    const names = readNames().filter((n) => n.trim());
    const have = new Set(names.map((n) => n.trim().toLowerCase()));
    const dup = parts.filter((x) => have.has(x.toLowerCase()));
    names.push(...parts.filter((x) => !have.has(x.toLowerCase())));
    document.getElementById('w-names').innerHTML = names.map((v, i) => nameRow(i, v)).join('');
    inp.value = ''; inp.focus(); refreshExcl(); nameCount(); scheduleDraftSave();
    if (document.getElementById('err-w-new')) clearFieldError(inp);
    if (names.length >= 3) { const eb = document.getElementById('w-errors'); if (eb && /mindestens 3|Noch \d/.test(eb.textContent)) eb.innerHTML = ''; }
    if (dup.length) toast('„' + dup.join('“, „') + '“ ist schon dabei. Ergänze z. B. den Nachnamen.');
    else if (parts.length > 1) toast(parts.length + ' Namen hinzugefügt');
  },
  'w-remove': (t) => {
    const names = readNames();
    const idx = [...document.querySelectorAll('#w-names li')].indexOf(t.closest('li'));
    const before = names.slice(); const removed = names[idx];
    names.splice(idx, 1);
    document.getElementById('w-names').innerHTML = names.map((v, i) => nameRow(i, v)).join('');
    refreshExcl(); nameCount();
    if (removed && removed.trim()) toast('„' + removed.trim() + '“ entfernt', () => { const ul = document.getElementById('w-names'); if (!ul) return; ul.innerHTML = before.map((v, i) => nameRow(i, v)).join(''); refreshExcl(); nameCount(); });
    const next = document.getElementById('wn-' + Math.min(idx, names.length - 1)) || document.getElementById('w-new'); if (next) next.focus();
  },
  'w-toggle': (t) => {
    const g = group(t.dataset.g); if (!g) return; const n = t.dataset.n;
    const was = !!(g.sent || {})[n];
    g.sent = Object.assign({}, g.sent, { [n]: !was }); save(); render(true);
    const again = document.querySelector('.w-stat[data-n="' + CSS.escape(n) + '"]'); if (again) again.focus();
    toast(was ? 'Haken für ' + n + ' entfernt' : n + ' abgehakt');
  },
  'w-excl-add': () => {
    if (readNames().map((n) => n.trim()).filter(Boolean).length < 2) { toast('Trag zuerst mindestens zwei Namen ein.'); return; }
    draft.wExcl = readExcl(); draft.wExcl.push(['', '']); refreshExcl();
    const sel = document.getElementById('wx-a-' + (draft.wExcl.length - 1)); if (sel) sel.focus();
  },
  'w-excl-remove': (t) => {
    const idx = [...document.querySelectorAll('#w-excl li')].indexOf(t.closest('li'));
    draft.wExcl = readExcl(); const [gone] = draft.wExcl.splice(idx, 1); refreshExcl();
    const addBtn = document.querySelector('[data-act="w-excl-add"]'); if (addBtn) addBtn.focus();
    toast('Ausschluss entfernt', () => { draft.wExcl = readExcl(); draft.wExcl.splice(idx, 0, gone); refreshExcl(); });
  },
  'w-send': async (t) => {
    const g = group(t.dataset.g); const n = t.dataset.n;
    const url = shareUrl('w/' + wichtelPayload(g, n), 'wichteln');
    const res = await shareLink('Dein Wichtel', `🎅 Hallo ${n}! Hier ist dein persönlicher Wichtel-Link für „${g.name}“. Nur du siehst, wen du beschenkst:`, url);
    const markSent = () => { g.sent = Object.assign({}, g.sent, { [n]: true }); save(); render(true); };
    if (res === 'shared') { markSent(); toast('Link für ' + n + ' geteilt und abgehakt'); }
    else if (res === 'blocked') linkSheet('Link für ' + n, 'WhatsApp konnte nicht geöffnet werden (vielleicht blockiert dein Browser Pop-ups). Kopiere den Link und schick ihn ' + n + ' auf einem anderen Weg.', url, `🎅 Hallo ${n}! Dein Wichtel-Link für „${g.name}“:`);
    else if (res === 'whatsapp') { const was = !!(g.sent || {})[n]; markSent(); toast('WhatsApp geöffnet – ' + n + ' als verschickt abgehakt', () => { g.sent = Object.assign({}, g.sent, { [n]: was }); save(); render(true); }); }
  },
  'w-copy': async (t) => {
    const g = group(t.dataset.g); const n = t.dataset.n;
    const ok = await copyText(shareUrl('w/' + wichtelPayload(g, n), 'wichteln'));
    if (ok) { const was = !!(g.sent || {})[n]; g.sent = Object.assign({}, g.sent, { [n]: true }); save(); render(true); toast('Link für ' + n + ' kopiert und abgehakt – jetzt in eine Nachricht an ' + n + ' einfügen', () => { g.sent = Object.assign({}, g.sent, { [n]: was }); save(); render(true); }); }
    else linkSheet('Link für ' + n, 'Automatisches Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn selbst – oder nutze einen der Knöpfe.', shareUrl('w/' + wichtelPayload(g, n), 'wichteln'), `🎅 Hallo ${n}! Dein Wichtel-Link für „${g.name}“:`);
  },
  'w-copymsg': async (t) => { const ok = await copyText(groupMessage(group(t.dataset.g))); toast(ok ? 'Text kopiert' : 'Kopieren hat nicht geklappt'); },
  'w-redraw': (t) => {
    const g0 = group(t.dataset.g); const sentN = new Set(Object.keys(g0.sent || {}).filter((n) => g0.sent[n]).concat(g0.stale || [])).size;
    if (sentN && !t.dataset.ok) { confirmSheet('Wirklich neu auslosen?', sentN + (sentN === 1 ? ' Person hat' : ' Personen haben') + ' schon einen Link. Nach dem Neu-Auslosen zeigen alle bisherigen Links weiter die alte Auslosung, und du musst allen ' + g0.people.length + ' Personen einen neuen Link schicken.', 'Ja, neu auslosen', () => { t.dataset.ok = '1'; actions['w-redraw'](t); }); return; }
    delete t.dataset.ok;
    const g = g0; const pairs = draw(g.people, g.excl || []);
    if (!pairs) { toast('Mit diesen Ausschlüssen ist keine Auslosung möglich.'); return; }
    const old = { pairs: g.pairs, sent: g.sent, stale: g.stale };
    g.stale = [...new Set((g.stale || []).concat(Object.keys(g.sent || {}).filter((n) => g.sent[n])))];
    old.drawnAt = g.drawnAt; old.drawnTs = g.drawnTs; g.drawnAt = localIso(); g.drawnTs = Date.now();
    g.pairs = pairs; g.sent = {}; save(); render(true);
    toast('Neu ausgelost. Alte Links zeigen weiter die alte Auslosung – bitte allen den neuen Link schicken.', () => { g.pairs = old.pairs; g.sent = old.sent; g.stale = old.stale; g.drawnAt = old.drawnAt; g.drawnTs = old.drawnTs; save(); render(true); });
  },
  'w-delete': (t) => {
    if (!t.dataset.ok) { const g0 = group(t.dataset.g); confirmSheet('„' + g0.name + '“ löschen?', 'Die Runde verschwindet von diesem Gerät. Bereits verschickte Links funktionieren weiter, du kannst die Runde aber nicht mehr verwalten.', 'Ja, löschen', () => { t.dataset.ok = '1'; actions['w-delete'](t); }); return; }
    delete t.dataset.ok;
    const idx = data.groups.findIndex((g) => g.id === t.dataset.g); if (idx < 0) return;
    const [g] = data.groups.splice(idx, 1); save(); location.hash = '#/wichteln';
    toast('„' + g.name + '“ gelöscht', () => { data.groups.splice(idx, 0, g); save(); location.hash = '#/wichteln/' + g.id; });
  },
  'reveal': (t) => {
    const w = decode(location.hash.split('/')[2] || '');
    data.revealed[t.dataset.k] = Date.now();
    if (w && !t.dataset.org) {
      data.part = data.part || {};
      const k = partKey(w); const cur = data.part[k];
      if (!cur || (w.ts || 0) >= (cur.ts || 0)) data.part[k] = { ts: w.ts || 0, id: w.id || '', g: w.g || 'Wichteln', t: w.t, d: w.d || '', b: w.b || '', p: location.hash.split('/')[2] };
    }
    save(); render(true); const h = document.querySelector('.reveal-name'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  },
  'r-more': (t) => {
    const w = decode(t.dataset.p); if (!w) return;
    const ex = new Set(revealState.results.map((r) => r.title));
    const add = E.suggest({ name: w.t, interests: draft.r_interests, budget: w.b, count: 10, exclude: ex });
    const from = revealState.results.length;
    revealState.results = revealState.results.concat(add);
    const r = document.getElementById('r-results'); r.innerHTML = ideasList(revealState.results, w.t, '', { freshFrom: from });
    if (add.length) r.querySelectorAll('.idea-open')[from].focus(); else { t.hidden = true; toast('Das waren alle passenden Ideen'); }
  },
  'r-save': (t) => {
    const w = decode(t.dataset.p); if (!w) return;
    const exists = data.people.find((p) => p.name.toLowerCase() === w.t.toLowerCase());
    if (exists) { exists.interests = [...new Set(exists.interests.concat(draft.r_interests || []))]; save(); toast(w.t + ' ist schon gespeichert – Interessen ergänzt'); return; }
    const p = normPerson({ name: w.t, interests: (draft.r_interests || []).slice(), budget: w.b || '', notes: 'Wichtel bei „' + (w.g || 'Wichteln') + '“' });
    data.people.push(p); save(); toast(w.t + ' gespeichert', () => { data.people = data.people.filter((x) => x !== p); save(); });
  },

  /* Wunschzettel */
  'z-link': (t) => { const li = t.closest('li'); t.hidden = true; const w = li.querySelector('.wu-wrap'); w.hidden = false; w.querySelector('input').focus(); },
  'z-add': () => {
    const rows = readWishes(); rows.push({ t: '', u: '' });
    document.getElementById('z-wishes').innerHTML = rows.map((x, i) => wishRow(i, x)).join('');
    document.getElementById('ww-' + (rows.length - 1)).focus();
  },
  'z-remove': (t) => {
    const rows = readWishes(); const idx = [...document.querySelectorAll('#z-wishes li')].indexOf(t.closest('li'));
    const before = rows.map((x) => Object.assign({}, x)); const gone = rows[idx];
    if (rows.length <= 1) rows[0] = { t: '', u: '' }; else rows.splice(idx, 1);
    document.getElementById('z-wishes').innerHTML = rows.map((x, i) => wishRow(i, x)).join('');
    if (gone && gone.t.trim()) toast('„' + gone.t.trim() + '“ entfernt', () => { const ol = document.getElementById('z-wishes'); if (ol) ol.innerHTML = before.map((x, i) => wishRow(i, x)).join(''); });
  },
  'z-share': async () => { if (await shareLink('Mein Wunschzettel', '📝 Mein Wunschzettel – damit du weißt, worüber ich mich freue:', shareUrl('z/' + encode(data.wish)))) toast('Danke fürs Teilen!'); },
  'z-copy': async () => { const u = shareUrl('z/' + encode(data.wish)); const ok = await copyText(u); if (ok) toast('Link kopiert – jetzt in die Gruppe einfügen'); else linkSheet('Dein Wunschzettel-Link', 'Automatisches Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn selbst.', u, '📝 Mein Wunschzettel:'); },
  'z-save': (t) => {
    const w = decode(t.dataset.p); if (!w) return;
    const exists = data.people.find((p) => p.name.toLowerCase() === w.n.toLowerCase());
    const wishes = arr(w.w).filter((x) => x && x.t).map((x) => ({ id: uid('i'), title: x.t, url: /^https?:\/\//i.test(x.u || '') ? x.u : '', status: x.g ? 'gekauft' : 'idee', price: '' }));
    if (exists) {
      const titles = new Set(exists.ideas.map((i) => i.title.toLowerCase()));
      exists.ideas.push(...wishes.filter((x) => !titles.has(x.title.toLowerCase())));
      exists.interests = [...new Set(exists.interests.concat(arr(w.i)))]; exists.noGos = [...new Set(exists.noGos.concat(arr(w.x)))];
      save(); toast(w.n + ' aktualisiert'); return;
    }
    const p = normPerson({ name: w.n, interests: arr(w.i), noGos: arr(w.x), ideas: wishes, notes: [w.s && w.s.k ? 'Kleidergröße ' + w.s.k : '', w.s && w.s.sh ? 'Schuhgröße ' + w.s.sh : '', w.m || ''].filter(Boolean).join(' · ') });
    data.people.push(p); save(); toast(w.n + ' mit ' + wishes.length + ' Wünschen gespeichert', () => { data.people = data.people.filter((x) => x !== p); save(); });
  },

  /* Menschen */
  'q-target': (t) => {
    quickTarget = t.dataset.v;
    t.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === t)));
    const inp = document.getElementById('q-new'); if (inp) inp.focus();
  },
  'q-newp': (t) => {
    const box = document.getElementById('q-np'); if (!box) return;
    box.hidden = !box.hidden; t.setAttribute('aria-expanded', String(!box.hidden));
    if (!box.hidden) document.getElementById('q-np-name').focus();
  },
  'q-np-add': () => quickNewPerson(),
  'idea-share': async (t) => {
    const d = t.dataset; const url = d.url || base();
    const text = (d.me ? '🎁 Das wünsche ich mir: ' + d.title : '🎁 Wie wäre das: ' + d.title + (Number(d.price) ? ' (ca. ' + euro(d.price) + ')' : '') + '?');
    if (canShare()) { await shareLink(d.title, text, url); return; }
    const ok = await copyText(text + '\n' + url); if (ok) toast('Idee mit Link kopiert – jetzt einfügen und schicken'); else linkSheet('Idee schicken', 'Kopiere den Link und schick ihn weiter.', url, text);
  },
  'occ-later': (t) => { occLater.add(t.dataset.o); render(true); },
  'occ-toggle': (t) => {
    const o = t.dataset.o; listState.occ = listState.occ || {}; listState.occ[o] = !listState.occ[o];
    const b = document.getElementById('occ-' + o); if (b) b.hidden = !listState.occ[o]; t.setAttribute('aria-expanded', String(!!listState.occ[o]));
  },
  'li-occ-ask': (t) => {
    const l = listOf(t.dataset.l); const i = l && l.ideas.find((x) => x.id === t.dataset.i); if (!i || !l.p) return;
    openSheet('„' + i.title + '“ für …', `<ul class="list">${occList(l.p).map((x) => `<li><button type="button" class="list-row as-btn" data-act="li-occ" data-l="${l.id}" data-i="${i.id}" data-o="${x.o.id}">${dateTile(x)}<span class="grow"><strong>${esc(x.name)}</strong><span class="muted small">${x.days == null ? 'ohne Datum' : inDays(x.days)}</span></span></button></li>`).join('')}</ul>`);
  },
  'li-occ': (t) => {
    const l = listOf(t.dataset.l); const i = l && l.ideas.find((x) => x.id === t.dataset.i); if (!i) return;
    const f = t.closest('form'); if (f) readIdeaForm(f, i);
    const prev = i.occ || ''; i.occ = t.dataset.o || '';
    if (i.occ) { listState.occ = listState.occ || {}; listState.occ[i.occ] = true; }
    if (!$sheet.hidden) closeSheet();
    save(); render(true);
    const n = i.occ ? occName(l.p, i.occ) : '';
    toast(n ? '„' + i.title + '“ für ' + n : '„' + i.title + '“ ohne Anlass', () => { i.occ = prev; save(); render(true); });
  },
  'fu-add': (t) => {
    const l = listOf(t.dataset.l); if (!l) return;
    const i = newIdea({ title: t.dataset.title, price: Number(t.dataset.price) || '', url: t.dataset.url || '', hobby: t.dataset.hobby || '' });
    l.ideas.unshift(i); save(); render(true);
    toast('„' + i.title + '“ gemerkt', () => { const x = listOf(l.id); if (x) x.ideas.splice(x.ideas.indexOf(i), 1); save(); render(true); });
  },
  'occ-add': () => {
    const box = document.getElementById('occ-custom'); if (!box) return;
    const o = { id: uid('o'), kind: 'custom', name: '', date: '', budget: '' };
    box.insertAdjacentHTML('beforeend', customOccRow(o));
    const inp = document.getElementById('oc-n-' + o.id); if (inp) inp.focus();
  },
  'occ-del': (t) => { const row = t.closest('[data-custom]'); if (row) row.remove(); scheduleDraftSave(); },
  'li-filter': (t) => {
    /* Mehrfachauswahl: Antippen schaltet ein Hobby an oder aus, „Alle“ hebt die Auswahl auf */
    const v = t.dataset.v; const fs = listState.filters;
    listState.filters = !v ? [] : fs.includes(v) ? fs.filter((x) => x !== v) : fs.concat([v]);
    listState.open = ''; render(true);
    const b = document.querySelector('.hob-filter [data-act="li-filter"][data-v="' + v.replace(/"/g, '\\"') + '"]'); if (b) b.focus({ preventScroll: true });
  },
  'li-hobopen': () => {
    listState.hobOpen = !listState.hobOpen; if (!listState.hobOpen) hobAdd.where = ''; render(true);
    const b = document.querySelector('[data-act="li-hobopen"]'); if (b) b.focus({ preventScroll: true });
  },
  'li-edit-open': (t) => {
    listState.open = listState.edit = t.dataset.i; render(true);
    const inp = document.getElementById('le-price'); if (inp) inp.focus({ preventScroll: true });
  },
  'li-open': (t) => {
    const id = t.dataset.i; listState.open = listState.open === id ? '' : id; listState.edit = ''; render(true);
    const b = document.querySelector('.li-main[data-i="' + id + '"]'); if (b) b.focus({ preventScroll: true });
  },
  'li-status': (t) => {
    const l = listOf(t.dataset.l); const i = l && l.ideas.find((x) => x.id === t.dataset.i); if (!i) return;
    const f = t.closest('form'); if (f) readIdeaForm(f, i);
    const prev = i.status; i.status = t.dataset.s;
    if (i.status === 'verschenkt' && prev !== 'verschenkt') i.givenAt = localIso();
    save(); render(true);
    toast('„' + i.title + '“: ' + STATUS[i.status], () => { i.status = prev; save(); render(true); });
  },
  'li-paste': async (t) => {
    let txt = '';
    try { txt = canReadClip() ? await navigator.clipboard.readText() : ''; } catch (e) { txt = ''; }
    if (applyPicked(t.dataset.l, t.dataset.i, txt)) return;
    /* Zwischenablage nicht lesbar (z. B. iPhone) oder kein Link darin: ins Feld einfügen lassen */
    const inp = document.getElementById('pick-url') || (() => { listState.open = listState.edit = t.dataset.i; render(true); return document.getElementById('le-url'); })();
    if (inp) { if (inp.id === 'le-url') inp.select(); inp.focus(); }
    toast(txt ? 'In der Zwischenablage ist kein Link' : 'Lange ins Feld tippen › Einfügen');
  },
  'li-pick-save': (t) => {
    const inp = document.getElementById('pick-url'); const v = inp ? inp.value : '';
    if (!applyPicked(t.dataset.l, t.dataset.i, v)) { if (inp) inp.focus(); toast(v ? 'Das sieht nicht wie ein Link aus' : 'Füge zuerst den Link ein'); }
  },
  'li-del': (t) => {
    const l = listOf(t.dataset.l); if (!l) return;
    const idx = l.ideas.findIndex((x) => x.id === t.dataset.i); if (idx < 0) return;
    const [i] = l.ideas.splice(idx, 1); listState.open = ''; save(); render(true);
    toast('„' + i.title + '“ gelöscht', () => { listOf(l.id).ideas.splice(idx, 0, i); save(); render(true); });
  },
  'li-move': (t) => {
    const l = listOf(t.dataset.l); const to = listOf(t.dataset.to); if (!l || !to) return;
    const idx = l.ideas.findIndex((x) => x.id === t.dataset.i); if (idx < 0) return;
    const f = t.closest('form'); if (f) readIdeaForm(f, l.ideas[idx]);
    const [i] = l.ideas.splice(idx, 1); to.ideas.unshift(i); listState.open = ''; save(); render(true);
    toast('„' + i.title + '“ steht jetzt bei ' + (to.all ? '„Allgemein“' : to.name), () => { const a = listOf(to.id); const b = listOf(l.id); if (!a || !b) return; a.ideas.splice(a.ideas.indexOf(i), 1); b.ideas.splice(idx, 0, i); save(); render(true); });
  },
  'li-share': (t) => { const d = t.closest('details.dd'); if (d) d.open = false; shareSheet(t.dataset.l); },
  'sort-start': () => setSort(true),
  'hob-more': () => { listState.hobAll = !listState.hobAll; render(true); const b = document.querySelector('.hob-filter .chip-more'); if (b) b.focus({ preventScroll: true }); },
  'drop-note': () => { const f = document.querySelector('form[data-form="idea"]'); if (f) forms.idea(f); },
  'drop-add': (t) => {
    const l = listOf(listState.id); if (!l) return;
    const it = (dropState.sugs || [])[Number(t.dataset.i)]; if (!it) return;
    const i = newIdea({ title: it.title, price: it.price || '', url: it.url || '', hobby: oneFilter() || (E.ALL_INTERESTS.includes(it.category) ? it.category : '') });
    l.ideas.unshift(i); dropState.sugs.splice(Number(t.dataset.i), 1); save(); dropOpen(false); render(true);
    toast('„' + it.title + '“ ' + (l.p && l.p.self ? 'auf deiner Wunschliste' : l.all ? 'in Allgemein' : 'auf der Liste von ' + l.name), () => { l.ideas.splice(l.ideas.indexOf(i), 1); save(); render(true); });
  },
  'sort-done': () => setSort(false),
  'sort-move': (t) => {
    const ids = homeLists().map((x) => x.id); const i = ids.indexOf(t.dataset.id); const j = i + Number(t.dataset.d);
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; saveOrder(ids); render(true);
    const b = document.querySelector(`[data-act="sort-move"][data-id="${CSS.escape(t.dataset.id)}"][data-d="${t.dataset.d}"]`); if (b && !b.disabled) b.focus();
  },
  'share-design': (t) => { $sheet.querySelectorAll('[data-act="share-design"]').forEach((x) => x.setAttribute('aria-pressed', String(x === t))); const f = $sheet.querySelector('form[data-form="share"]'); if (f) f.elements.design.value = t.dataset.v; },
  'idea-status': (t) => {
    const p = person(t.dataset.p); const i = p && p.ideas.find((x) => x.id === t.dataset.i); if (!i) return;
    i.status = t.dataset.s; save(); render(true);
    toast('„' + i.title + '“: ' + STATUS[i.status]);
  },
  'idea-del': (t) => {
    const p = person(t.dataset.p); if (!p) return;
    const idx = p.ideas.findIndex((x) => x.id === t.dataset.i); if (idx < 0) return;
    const [i] = p.ideas.splice(idx, 1); save(); render(true);
    toast('„' + i.title + '“ gelöscht', () => { p.ideas.splice(idx, 0, i); save(); render(true); });
  },
  'person-del': (t) => {
    const idx = data.people.findIndex((p) => p.id === t.dataset.p); if (idx < 0) return;
    const [p] = data.people.splice(idx, 1); save(); location.hash = '#/menschen';
    toast(p.name + ' gelöscht', () => { data.people.splice(idx, 0, p); save(); render(true); });
  },
  'ics-one': (t) => { const p = person(t.dataset.p); download('geburtstag-' + p.name.toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-') + '.ics', 'text/calendar', ics([p])); toast('Kalenderdatei heruntergeladen – öffne sie, um den Termin zu übernehmen'); },
  'ics-all': () => { if (!data.people.some((p) => p.birthday)) { toast('Trag zuerst bei einer Person einen Geburtstag ein.'); return; } download('wishes-geburtstage.ics', 'text/calendar', ics(data.people)); toast('Kalenderdatei heruntergeladen – öffne sie, um alle Geburtstage zu übernehmen'); },
  'backup': () => { download('wishes-sicherung-' + localIso() + '.json', 'application/json', JSON.stringify(data, null, 1)); toast('Sicherung heruntergeladen'); },
};

function readWishes() { return [...document.querySelectorAll('#z-wishes li')].map((li) => ({ t: li.querySelector('[name=wt]').value, u: li.querySelector('[name=wu]').value })); }

function ics(people) {
  const pad = (n) => String(n).padStart(2, '0');
  const t = today();
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wishes//DE', 'CALSCALE:GREGORIAN'];
  people.forEach((p) => {
    const b = parseDate(p.birthday); if (!b) return;
    let y = t.getFullYear(); if (new Date(y, b.m, b.d) < t) y++;
    const name = String(p.name).replace(/[,;\\]/g, ' ');
    lines.push('BEGIN:VEVENT', 'UID:' + p.id + '@giftmind', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;VALUE=DATE:' + y + pad(b.m + 1) + pad(b.d), 'RRULE:FREQ=YEARLY', 'SUMMARY:🎂 ' + name + ' hat Geburtstag',
      'DESCRIPTION:Geschenkideen in Wishes: ' + base() + '#/menschen/' + p.id,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + name + ' hat in einer Woche Geburtstag', 'TRIGGER:-P7D', 'END:VALARM', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/* Tag-Auswahl an den Monat anpassen (kein 31. Februar) */
function limitDays(f) {
  const m = f.bm.value; const sel = f.bd;
  if (m === '') { const e0 = document.getElementById('bd-err'); if (e0) e0.textContent = ''; sel.removeAttribute('aria-invalid'); const c0 = Number(sel.value); sel.innerHTML = '<option value="">Tag</option>' + Array.from({ length: 31 }, (_, i) => `<option ${c0 === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join(''); return; }
  const y = Number(f.by.value) || 2024; const max = new Date(y, Number(m) + 1, 0).getDate();
  const cur = Number(sel.value);
  sel.innerHTML = '<option value="">Tag</option>' + Array.from({ length: max }, (_, i) => `<option ${cur === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('');
  const err = document.getElementById('bd-err');
  if (cur > max) { if (err) err.textContent = 'Den ' + cur + '. gibt es im ' + MONTHS[Number(m)] + ' nicht. Bitte wähle den Tag neu.'; sel.setAttribute('aria-invalid', 'true'); sel.setAttribute('aria-describedby', 'bd-err'); }
  else if (err) err.textContent = '';
}

/* ===================== Formulare ===================== */
/* Fehlermeldung direkt am Feld (mit aria-describedby verknüpft) */
function setFieldError(el, msg) {
  if (!el || !el.id) return;
  clearFieldError(el);
  const p = document.createElement('p'); p.className = 'field-error'; p.id = 'err-' + el.id; p.textContent = msg;
  const li = el.closest('li.name-row, li.excl-row');
  if (li) li.appendChild(p);
  else (el.closest('.input-unit') || (el.parentElement && el.parentElement.classList.contains('row') ? el.parentElement : el)).insertAdjacentElement('afterend', p);
  el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id);
}
function clearFieldError(el) {
  if (!el) return;
  const old = document.getElementById('err-' + el.id); if (old) old.remove();
  el.removeAttribute('aria-invalid'); if ((el.getAttribute('aria-describedby') || '').startsWith('err-')) el.removeAttribute('aria-describedby');
}
function showErrors(boxId, errs, form) {
  const box = document.getElementById(boxId);
  form.querySelectorAll('[aria-invalid]').forEach((el) => clearFieldError(el));
  form.querySelectorAll('.field-error[id^="err-"]').forEach((p) => p.remove());
  if (!errs.length) { box.innerHTML = ''; return false; }
  box.innerHTML = `<div class="card error" role="alert" tabindex="-1"><strong>Bitte prüfen (${errs.length}):</strong><ul>${errs.map((e) => `<li data-for="${e.el && e.el.id ? esc(e.el.id) : ''}">${e.el && e.el.id ? `<button type="button" class="link-btn" data-act="focus-field" data-id="${esc(e.el.id)}">${esc(e.msg)}</button>` : esc(e.msg)}</li>`).join('')}</ul></div>`;
  errs.forEach((e) => { if (e.el) setFieldError(e.el, e.msg); });
  box.firstElementChild.focus();
  return true;
}
const forms = {
  share: (f) => shareGo(f),
  'w-quick': (f) => {
    const n = f.title.value.trim();
    if (n) { const all = readDrafts(); delete all['#/wichteln/neu']; writeDrafts(all); }
    location.hash = '#/wichteln/neu' + (n ? '?name=' + encodeURIComponent(n) : '');
  },
  wichtel: (f) => {
    const pending = document.getElementById('w-new');
    if (pending && pending.value.trim()) { actions['w-add'](); return forms.wichtel(f); }
    const nameInputs = [...f.querySelectorAll('#w-names input')];
    const names = nameInputs.map((i) => i.value.trim());
    const errs = [];
    const multi = nameInputs.find((i) => /[,;]/.test(i.value));
    if (multi) { splitNameField(multi); return forms.wichtel(f); }
    const filled = names.filter(Boolean);
    if (filled.length < 3) errs.push({ msg: filled.length ? 'Noch ' + (3 - filled.length) + ' ' + (3 - filled.length === 1 ? 'Name' : 'Namen') + ', dann kann gelost werden. Zum Wichteln braucht ihr mindestens 3.' : 'Trag mindestens 3 Namen ein, z. B. „Anna, Ben, Clara“.', el: nameInputs.find((i) => !i.value.trim()) || document.getElementById('w-new') });
    const seen = {};
    nameInputs.forEach((i) => { const k = i.value.trim().toLowerCase(); if (!k) return; if (seen[k]) errs.push({ msg: '„' + i.value.trim() + '“ steht doppelt in der Liste. Ergänze z. B. den Nachnamen.', el: i }); seen[k] = 1; });
    readExcl().forEach(([a, b], k) => {
      const el = document.getElementById('wx-' + (a ? 'b' : 'a') + '-' + k);
      if (!a || !b) errs.push({ msg: 'Beim ' + (k + 1) + '. Ausschluss fehlt eine Person. Wähle beide aus oder entferne den Ausschluss.', el });
      else if (a === b) errs.push({ msg: 'Beim ' + (k + 1) + '. Ausschluss steht zweimal ' + a + '. Wähle zwei verschiedene Personen.', el: document.getElementById('wx-b-' + k) });
    });
    const excl = readExcl().filter(([a, b]) => a && b && a !== b);
    const budget = Number(f.gbudget.value) || 0;
    if (f.gdate.value) {
      const dd = daysUntilDate(f.gdate.value);
      if (dd < 0) errs.push({ msg: 'Das Bescherungsdatum liegt in der Vergangenheit. Bitte prüfe Tag und Jahr.', el: f.gdate });
      else if (dd > 400) errs.push({ msg: 'Das Bescherungsdatum liegt über ein Jahr in der Zukunft. Bitte prüfe das Jahr.', el: f.gdate });
    }
    if (f.gbudget.value !== '' && (!(Number(f.gbudget.value) >= 1) || Number(f.gbudget.value) > 10000)) errs.push({ msg: 'Das Budget muss mindestens 1 € sein – oder lass das Feld leer.', el: f.gbudget });
    if (!errs.length) {
      const pairs = draw(filled, excl);
      if (!pairs) { const det = f.querySelector('#w-excl') && f.querySelector('#w-excl').closest('details'); if (det) det.open = true; errs.push({ msg: 'Mit diesen Ausschlüssen (' + excl.map(([a, b]) => a + ' ⇄ ' + b).join(', ') + ') ist keine Auslosung möglich. Entferne einen Ausschluss oder füge eine Person hinzu.', el: document.querySelector('#w-excl li:last-child select[name=xb]') }); }
      else {
        showErrors('w-errors', [], f);
        const d = new Date();
        const editing = draft.wEdit ? group(draft.wEdit) : null;
        const fields = { name: f.gname.value.trim() || (editing ? editing.name : 'Wichteln ' + (f.gdate.value ? f.gdate.value.slice(0, 4) : d.getFullYear())), date: f.gdate.value || '', budget, people: filled, excl };
        confirmFn = () => {
          const fresh = draw(filled, excl); fields.drawnAt = localIso(); fields.drawnTs = Date.now();
          if (editing) {
            const before = JSON.parse(JSON.stringify(editing));
            Object.assign(editing, fields, { pairs: fresh, sent: {}, stale: [...new Set((editing.stale || []).concat(Object.keys(editing.sent || {}).filter((n) => editing.sent[n])))].filter((n) => filled.includes(n)) });
            if (save()) { clearTimeout(draftTimer); clearDraft(); location.hash = '#/wichteln/' + editing.id; toast('Gespeichert und neu ausgelost', () => { Object.assign(editing, before); save(); render(true); }); }
          } else {
            const g = Object.assign({ id: uid('g'), pairs: fresh, sent: {}, created: Date.now() }, fields);
            data.groups.push(g);
            if (save()) { clearTimeout(draftTimer); clearDraft(); location.hash = '#/wichteln/' + g.id; }
          }
        };
        const sentN = editing ? Object.values(editing.sent || {}).filter(Boolean).length : 0;
        if (!sentN) { confirmFn(); if (!editing) toast('Ausgelost! Jetzt die Links verschicken.'); return; }
        openSheet('Neu auslosen?', `<dl class="summary">
          <dt>Runde</dt><dd>${esc(fields.name)}</dd>
          <dt>Bescherung</dt><dd>${fields.date ? esc(fmtDate(fields.date)) : 'kein Datum'}</dd>
          <dt>Budget</dt><dd>${budget ? 'bis ' + euro(budget) : 'kein Budget'}</dd>
          <dt>${filled.length} Personen</dt><dd>${filled.map(esc).join(', ')}</dd>
          <dt>Paare</dt><dd>${excl.length ? excl.map(([a, b]) => esc(a) + ' ⇄ ' + esc(b)).join(', ') : 'keine'}</dd></dl>
          ${editing ? `<p class="card warn">Beim Speichern wird neu ausgelost.${Object.values(editing.sent || {}).some(Boolean) ? ' <strong>' + (Object.values(editing.sent).filter(Boolean).length === 1 ? 'Der bereits verschickte Link zeigt' : 'Die ' + Object.values(editing.sent).filter(Boolean).length + ' bereits verschickten Links zeigen') + ' dann weiter die alte Auslosung</strong> – schick danach allen den neuen Link.' : ''}</p>` : ''}
          <div class="row gap wrap"><button type="button" class="btn" data-act="confirm-yes">${editing ? 'Jetzt neu auslosen' : 'Jetzt auslosen'}</button><button type="button" class="btn btn-ghost" data-act="close-sheet">Zurück zum Bearbeiten</button></div>`);
        return;
      }
    }
    showErrors('w-errors', errs, f);
  },
  person: (f) => {
    const name = f.name.value.trim();
    const errs = [];
    if (!name) errs.push({ msg: 'Gib einen Namen ein.', el: f.name });
    else if (data.people.some((x) => x.id !== f.dataset.id && !x.self && x.name.trim().toLowerCase() === name.toLowerCase()) && !(person(f.dataset.id) || {}).self) errs.push({ msg: '„' + name + '“ gibt es schon in deiner Liste. Ergänze z. B. den Nachnamen oder öffne die vorhandene Person.', el: f.name });
    const bd = f.bd.value; const bm = f.bm.value; const by = f.by.value;
    const bdErr = document.getElementById('bd-err');
    if ((bd && bm === '') || (!bd && bm !== '')) errs.push({ msg: (bdErr && bdErr.textContent) || 'Wähle beim Geburtstag Tag und Monat aus – oder lass beides leer.', el: bd ? f.bm : f.bd });
    if (bdErr) bdErr.textContent = '';
    if (by && !bd && bm === '') errs.push({ msg: 'Du hast ein Geburtsjahr eingetragen – wähle auch Tag und Monat aus, sonst können wir den Geburtstag nicht speichern. Oder lass das Jahr leer.', el: f.bd });
    if (f.oc_jt.checked && (!f.jtd.value || f.jtm.value === '')) errs.push({ msg: 'Wähle beim Jahrestag Tag und Monat – oder schalte ihn aus.', el: f.jtd.value ? f.jtm : f.jtd });
    if (by && (Number(by) < 1900 || Number(by) > today().getFullYear())) errs.push({ msg: 'Bitte ein Geburtsjahr zwischen 1900 und ' + today().getFullYear() + ' eingeben – oder das Feld leer lassen.', el: f.by });
    if (bd && bm !== '') { const yy = Number(by) || 2000; const dt = new Date(yy, Number(bm), Number(bd)); if (dt.getMonth() !== Number(bm)) errs.push({ msg: 'Diesen Tag gibt es in dem Monat nicht.', el: f.bd }); }
    if (showErrors('p-errors', errs, f)) return;
    const pad = (n) => String(n).padStart(2, '0');
    const birthday = bd && bm !== '' ? (by ? by : '0000') + '-' + pad(Number(bm) + 1) + '-' + pad(Number(bd)) : '';
    const ob = (k) => { const el = f.elements['ob_' + k]; return el && el.value ? Math.max(1, Math.round(Number(el.value))) || '' : ''; };
    const md = (d, m) => (d && m !== '' ? pad(Number(m) + 1) + '-' + pad(Number(d)) : '');
    const occasions = [];
    if (birthday) occasions.push({ id: 'bd', kind: 'bd', budget: ob('bd') });
    if (f.oc_xmas.checked) occasions.push({ id: 'xmas', kind: 'xmas', budget: ob('xmas') });
    if (f.oc_jt.checked) occasions.push({ id: 'jt', kind: 'jt', date: md(f.jtd.value, f.jtm.value), budget: ob('jt') });
    if (f.oc_val.checked) occasions.push({ id: 'val', kind: 'val', budget: ob('val') });
    document.querySelectorAll('#occ-custom [data-custom]').forEach((row) => {
      const cid = row.dataset.custom; const n = (f.elements['ocn_' + cid] || {}).value || '';
      if (n.trim()) occasions.push({ id: cid, kind: 'custom', name: n.trim(), date: md(f.elements['ocd_' + cid].value, f.elements['ocm_' + cid].value), year: (f.elements['ocy_' + cid] || {}).value || '', budget: ob(cid) });
    });
    const oldP = person(f.dataset.id); occasions.forEach((o) => { const old = oldP && arr(oldP.occasions).find((x) => x.id === o.id); if (old && old.asked) o.asked = old.asked; });
    const fields = { name, birthday, ageRange: by ? '' : f.ageRange.value, gender: f.gender.value, interests: (draft.p_interests || []).slice(), noGos: (draft.p_noGos || []).slice(), notes: f.notes.value.trim(), occasions };
    if (f.relation) fields.relation = f.relation.value.trim();
    if (f.size) { fields.size = f.size.value.trim(); fields.shoe = f.shoe.value.trim(); }
    let p = person(f.dataset.id);
    if (p) Object.assign(p, fields); else { p = normPerson(fields); data.people.push(p); }
    if (save()) { clearTimeout(draftTimer); clearDraft(); location.hash = '#/menschen/' + p.id; toast('Gespeichert'); }
  },
  'occ-done': (f) => {
    const l = listOf(f.dataset.l); if (!l || !l.p) return;
    const o = arr(l.p.occasions).find((x) => x.id === f.dataset.o); if (!o) return;
    const x = occInfo(l.p, o);
    const given = new Set([...f.querySelectorAll('input[name="g"]:checked')].map((c) => c.value));
    const keepEl = f.querySelector('input[name="keep"]:checked'); const keep = !x.once && (!keepEl || keepEl.value === '1');
    const before = x.pending.map((i) => ({ i, status: i.status, occ: i.occ, givenAt: i.givenAt })); const prevAsked = o.asked;
    x.pending.forEach((i) => { if (given.has(i.id)) { i.status = 'verschenkt'; i.givenAt = x.last; } else if (!keep) i.occ = ''; });
    o.asked = x.last; save(); render(true);
    toast(given.size ? given.size + (given.size === 1 ? ' Geschenk' : ' Geschenke') + ' als verschenkt gemerkt' : 'Erledigt', () => { before.forEach((b) => Object.assign(b.i, { status: b.status, occ: b.occ, givenAt: b.givenAt })); o.asked = prevAsked; save(); render(true); });
  },
  idea: (f) => {
    dropOpen(false);
    const s = splitLink(f.title.value); const title = s.title; if (!title) { f.title.focus(); return; }
    const l = listOf(f.dataset.l); if (!l) return;
    l.ideas.unshift(newIdea({ title, hobby: oneFilter(), url: s.url || f.title.dataset.url || '' })); delete f.title.dataset.url; listState.open = '';
    save(); render(true); const inp = document.getElementById('i-new'); if (inp) inp.focus();
  },
  'f-own': (f) => {
    const title = f.title.value.trim(); if (!title) { f.title.focus(); return; }
    const b = document.createElement('button'); Object.assign(b.dataset, { title, price: '', url: '', ctx: finder.name || '' });
    actions['save-idea'](b);
  },
  quick: (f) => {
    const s = splitLink(f.title.value); const title = s.title; if (!title) { f.title.focus(); return; }
    const l = listOf(quickTarget || ALL); if (!l) return;
    const i = newIdea({ title, url: s.url || f.title.dataset.url || '' }); delete f.title.dataset.url; l.ideas.unshift(i); save(); render(true);
    toast(l.all ? 'In „Allgemein“ notiert' : onList(l.p) + ' notiert', () => { const x = listOf(l.id); if (x) x.ideas.splice(x.ideas.indexOf(i), 1); save(); render(true); });
    const inp = document.getElementById('q-new'); if (inp) inp.focus();
  },
  'li-edit': (f) => {
    const l = listOf(f.dataset.l); const i = l && l.ideas.find((x) => x.id === f.dataset.i); if (!i) return;
    readIdeaForm(f, i); listState.open = ''; listState.edit = ''; save(); render(true);
    const b = document.querySelector('.li-main[data-i="' + i.id + '"]'); if (b) b.focus({ preventScroll: true });
  },
  'save-new': (f) => {
    const name = f.name.value.trim(); if (!name) { setFieldError(f.name, 'Bitte gib einen Namen ein.'); f.name.focus(); return; }
    const existing = data.people.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
    if (existing) {
      const btn0 = document.createElement('button'); btn0.dataset.p = existing.id; actions['save-to'](btn0);
      toast('„' + existing.name + '“ gab es schon – die Idee ist dort gemerkt');
      return;
    }
    const pf = currentPrefill();
    const p = normPerson({ name, interests: pf.interests, noGos: pf.noGos, budget: pf.budget ? String(pf.budget) : '' }); data.people.push(p); save();
    const btn = document.createElement('button'); btn.dataset.p = p.id; actions['save-to'](btn);
  },
};

/* ===================== Events ===================== */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled) return;
  const fn = actions[t.dataset.act];
  if (fn) { e.preventDefault(); fn(t, e); if (t.dataset.act !== 'draft-discard' && t.closest(DRAFT_FORMS)) scheduleDraftSave(); }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'pick-q') { pick.q = e.target.value; pickRender(); return; }
  if (e.target.closest && e.target.closest(DRAFT_FORMS)) scheduleDraftSave();
});
document.addEventListener('change', (e) => { if (e.target.closest && e.target.closest(DRAFT_FORMS)) scheduleDraftSave(); });
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  forms[f.dataset.form](f);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const t = e.target.closest('[data-enter]');
  if (t && t.dataset.enter === 'chip-add') { e.preventDefault(); addCustomChip(t.dataset.key); return; }
  if (t && t.dataset.enter === 'pick-add') { e.preventDefault(); pickAdd(); return; }
  if (t && t.dataset.enter === 'hob-enter') { e.preventDefault(); const f = document.querySelector('#hob-sugg [data-act="hob-pick"]'); if (t.value.trim()) hobAddValue(t.dataset.w, f ? f.dataset.v : t.value); return; }
  if (t && t.dataset.enter === 'q-np') { e.preventDefault(); quickNewPerson(); return; }
  if (t && t.dataset.enter === 'w-new') { e.preventDefault(); if (t.value.trim()) actions['w-add'](); else { const go = document.querySelector('.w-go'); if (go) go.focus(); } return; }
  if (t && t.dataset.enter === 'pick-url') { e.preventDefault(); const b = document.querySelector('[data-act="li-pick-save"]'); if (b) actions['li-pick-save'](b); return; }
  /* Im Wichtel-Formular und im Wunschzettel löst Enter nie das Absenden aus: zum nächsten Feld springen */
  const wf = e.target.closest('form[data-form="wichtel"], form[data-form="wish"], form[data-form="person"]');
  if (wf && e.target.tagName === 'INPUT') {
    e.preventDefault();
    if (e.target.name === 'wu') {
      const rows = [...document.querySelectorAll('#z-wishes li')]; const li = e.target.closest('li');
      if (rows.indexOf(li) === rows.length - 1) { actions['z-add'](); return; }
      const nextT = rows[rows.indexOf(li) + 1].querySelector('[name=wt]'); nextT.focus(); return;
    }
    if (e.target.name === 'pname') {
      if (/[,;]/.test(e.target.value)) { splitNameField(e.target); return; }
      const inputs = [...document.querySelectorAll('#w-names input')];
      const i = inputs.indexOf(e.target);
      if (i < inputs.length - 1) inputs[i + 1].focus(); else if (e.target.value.trim()) actions['w-add']();
    } else {
      if (e.target.name === 'wt') {
        const rows = [...document.querySelectorAll('#z-wishes li')]; const li = e.target.closest('li'); const k = rows.indexOf(li);
        if (k === rows.length - 1) { if (e.target.value.trim()) actions['z-add'](); } else rows[k + 1].querySelector('[name=wt]').focus();
        return;
      }
      const fields = [...wf.querySelectorAll('input:not([type=checkbox]), select, textarea')].filter((x) => !x.closest('[hidden]') && !x.closest('details:not([open])'));
      const next = fields[fields.indexOf(e.target) + 1]; if (next) next.focus();
    }
  }
});
/* Mehrere Namen auf einmal einfügen (getrennt durch Zeilen, Kommas oder Semikolons) */
document.addEventListener('paste', (e) => {
  const t = e.target;
  if (t && t.id === 'w-new') {
    const txt0 = (e.clipboardData || window.clipboardData).getData('text');
    if (txt0.split(/[\r\n,;]+/).filter((x) => x.trim()).length < 2) return;
    e.preventDefault(); actions['w-add'](null, null, txt0); return;
  }
  if (!t || t.name !== 'pname') return;
  const txt = (e.clipboardData || window.clipboardData).getData('text');
  const parts = txt.split(/[\r\n,;]+/).map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) return;
  e.preventDefault();
  const names = readNames(); const i = [...document.querySelectorAll('#w-names input')].indexOf(t);
  names.splice(i, 1, ...parts);
  const clean = names.filter((n) => n.trim());
  document.getElementById('w-names').innerHTML = clean.map((v, k) => nameRow(k, v)).join('');
  refreshExcl();
  toast(parts.length + ' Namen eingefügt');
});
let nameTimer = null;
function resolveFieldOnChange(e) {
  if (submitPressing) return;
  if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') {
    clearFieldError(e.target);
    const f = e.target.form;
    const box = f && f.querySelector('[id$="-errors"]');
    if (box && e.target.id) box.querySelectorAll('li[data-for="' + e.target.id + '"]').forEach((li) => li.remove());
    if (box && box.firstElementChild && !box.querySelector('li')) box.innerHTML = '';
    else if (box && box.querySelector('strong')) box.querySelector('strong').textContent = 'Bitte prüfen (' + box.querySelectorAll('li').length + '):';
  }
}
document.addEventListener('change', resolveFieldOnChange);
document.addEventListener('input', (e) => {
  if (e.target.name === 'wu' && e.target.getAttribute('aria-invalid') === 'true' && (!e.target.value.trim() || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(e.target.value.trim()))) resolveFieldOnChange(e);
  if (e.target.matches && e.target.matches('select') && e.target.getAttribute('aria-invalid') === 'true') {
    resolveFieldOnChange(e);

  }
  if ((e.target.id === 'q-new' || e.target.id === 'i-new') && !e.target.value.trim()) delete e.target.dataset.url;
  const t = e.target.closest('[data-live]'); if (!t) return;
  const k = t.dataset.live;
  if (k === 'quick') { const w = document.getElementById('q-who'); if (w) w.hidden = !t.value.trim(); return; }
  if (k === 'share-occ') { const b = $sheet.querySelector('[data-act="share-design"][data-v="' + t.dataset.d + '"]'); if (b) actions['share-design'](b); return; }
  if (k === 'by') { const w = document.getElementById('p-age-wrap'); if (w) w.hidden = !!t.value.trim(); return; }
  if (k === 'occ-tog') { const row = t.closest('.orow'); if (row) { row.classList.toggle('on', t.checked); const b = row.querySelector('.orow-b'); if (b) b.hidden = !t.checked; } return; }
  if (k === 'f-name') {
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => {
      finder.name = t.value; updateFinder(false);
      const match = data.people.find((p) => p.name.toLowerCase() === t.value.trim().toLowerCase());
      document.querySelectorAll('a.chip[href^="#/finden?person="]').forEach((a) => { if (match && a.getAttribute('href').endsWith(match.id)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      const hint = document.getElementById('f-match');
      if (hint) hint.innerHTML = match && !document.querySelector('a.chip[aria-current="true"][href$="' + match.id + '"]#x') ? `<a href="#/finden?person=${match.id}">Profil von ${esc(match.name)} übernehmen (Interessen, Budget)</a>` : '';
    }, 250);
  }
  if (k === 'f-last') { finder.lastMinute = t.checked; updateFinder(false); }
  if (k === 'w-new' && /[,;\n]/.test(t.value)) { const done = t.value.split(/[\r\n,;]+/); if (done.slice(0, -1).some((x) => x.trim())) { const rest = done.pop(); t.value = done.join(','); actions['w-add'](); t.value = rest.trimStart(); } return; }
  if (k === 'w-names') { const av = t.closest('li') && t.closest('li').querySelector('.avatar'); if (av) av.textContent = t.value.trim() ? t.value.trim().charAt(0).toUpperCase() : '?'; nameCount(); }
  if (k === 'w-names' && /[,;]/.test(t.value)) {
    const done = t.value.split(/[\r\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (done.length >= 2) { splitNameField(t); return; }
    /* „Anna,“ → Komma heißt: weiter zum nächsten Namen */
    t.value = done[0] || '';
    const inputs = [...document.querySelectorAll('#w-names input')]; const i = inputs.indexOf(t);
    if (i < inputs.length - 1) inputs[i + 1].focus(); else if (t.value) actions['w-add']();
    return;
  }
  if (k === 'w-names') { clearTimeout(nameTimer); nameTimer = setTimeout(() => { draft.wExcl = readExcl(); refreshExcl(); }, 400); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset && t.dataset.live === 'f-last') { finder.lastMinute = t.checked; updateFinder(false); }
  if (t.dataset && t.dataset.live === 'w-sent') {
    const g = group(t.dataset.g); if (!g) return;
    g.sent = Object.assign({}, g.sent, { [t.dataset.n]: t.checked }); save();
    const id = t.closest('li') && [...document.querySelectorAll('.send-list input[type=checkbox]')].indexOf(t);
    render(true);
    const again = document.querySelectorAll('.send-list input[type=checkbox]')[id]; if (again) again.focus();
    toast(t.checked ? 'Für ' + t.dataset.n + ' abgehakt' : 'Haken für ' + t.dataset.n + ' entfernt');
  }
  if (t.name === 'bm' && t.form) limitDays(t.form);
  if (t.name === 'xa' || t.name === 'xb') {
    draft.wExcl = readExcl(); const id = t.id; refreshExcl(); const again = document.getElementById(id); if (again) again.focus();
    const filled = readNames().map((n) => n.trim()).filter(Boolean); const ex = readExcl().filter(([a, b]) => a && b && a !== b);
    const lastSel = document.querySelector('#w-excl li:last-child select[name=xb]');
    if (ex.length && filled.length >= 3 && !draw(filled, ex) && lastSel) setFieldError(lastSel, 'Mit diesen Ausschlüssen geht die Auslosung nicht auf. Füge eine Person hinzu oder entferne einen Ausschluss.');
  }
  if (t.name === 'pname' && /[,;]/.test(t.value)) splitNameField(t);
  if (t.name === 'pname' || t.name === 'gbudget') checkWichtelInline();
  if (t.name === 'budget' && t.form && t.form.dataset.form === 'person') checkBudget(t);
  if (t.dataset && t.dataset.live === 'restore' && t.files && t.files[0]) {
    const file = t.files[0];
    file.text().then((txt) => {
      let d; try { d = normalize(JSON.parse(txt)); } catch (err) { toast('Diese Datei ist keine Wishes-Sicherung.'); return; }
      confirmSheet('Sicherung einspielen?', 'Deine aktuellen Daten auf diesem Gerät werden durch die Sicherung ersetzt (' + d.people.length + ' Personen, ' + d.groups.length + ' Wichtelrunden).', 'Ja, einspielen', () => {
        const before = data; data = d; save(); render(true);
        toast('Sicherung eingespielt', () => { data = before; save(); render(true); });
      });
    });
    t.value = '';
  }
});

/* Tippen auf den aktiven Tab: nach oben scrollen */
document.querySelectorAll('.tabbar a').forEach((a) => a.addEventListener('click', (e) => {
  if (a.getAttribute('aria-current') === 'page' && location.hash.split('?')[0] === a.getAttribute('href')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}));

/* Kanal merken (?src=…) für Partner-Tracking-IDs */
try { const src = new URLSearchParams(location.search).get('src'); if (src) sessionStorage.setItem('gm-src', src.slice(0, 20)); } catch (e) { /* egal */ }

render();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
