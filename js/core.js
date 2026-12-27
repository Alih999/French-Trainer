// Core: helpers, saved progress, daily points, and the word scheduler. Everything hangs off window.FT.
// FT.add keeps getters alive (Object.assign would freeze their first value).
window.FT = { add: o => Object.defineProperties(FT, Object.getOwnPropertyDescriptors(o)) };
{
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dayNo = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// key: how recordings are named. bare: for comparing answers without accents.
const key = t => String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,;:«»"()…]/g, '').replace(/\s+/g, ' ').trim();
const plain = t => String(t).replace(/\s*\([^)]*\)/g, '').trim();
const bare = t => key(t).replace(/-/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');

/* ---------- saved progress ----------
   S has one object per kind of thing. Every item carries a time t; when two copies meet, the newer item wins.
   Days are different: points from both copies are kept. The key and shape are the same as in versions 1 and 2. */
const KEY = 'frtrainer1', GROUPS = ['done', 'cards', 'draft', 'extra', 'err', 'days', 'tests', 'ear', 'pron', 'set', 'mem', 'chat', 'talk'];
const blank = () => Object.fromEntries(GROUPS.map(g => [g, {}]));
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const mergeDay = (a, b) => {
  const out = { ...a, ...((b.t || 0) > (a.t || 0) ? b : {}), x: { ...a.x }, fin: { ...a.fin, ...b.fin } };
  for (const k in b.x || {}) out.x[k] = Math.max(+out.x[k] || 0, +b.x[k] || 0);
  out.n = Math.max(a.n || 0, b.n || 0); out.m = Math.max(a.m || 0, b.m || 0); out.t = Math.max(a.t || 0, b.t || 0);
  return out;
};
// Progress can arrive from a pasted code or a link, so numbers are forced to be numbers before they reach a screen.
const NUM = { done: ['p'], cards: ['s', 'd', 'last', 'due', 'r', 'l'], tests: ['p'], pron: ['s'], days: ['n', 'm'] };
const tidy = (g, x) => {
  const n = { ...x, t: Math.min(+x.t || 0, Date.now() + 864e5) };
  for (const f of NUM[g] || []) if (f in n) n[f] = +n[f] || 0;
  if (g === 'days') { n.x = Object.fromEntries(['L', 'R', 'W', 'S'].filter(k => +x.x?.[k]).map(k => [k, +x.x[k]])); if (isObj(x.plan)) n.plan = Object.fromEntries(Object.entries(x.plan).filter(([, p]) => Array.isArray(p)).map(([w, p]) => [w, p.filter(q => isObj(q) && /^[LRWS]$/.test(q.k)).map(q => ({ id: String(q.id), t: String(q.t), d: String(q.d), k: q.k, m: +q.m || 5 }))])); else delete n.plan; }
  // A lesson in the project chat: day d, minutes m, words w as [French, English], a line s about it.
  if (g === 'talk') { n.d = Math.round(+x.d) || dayNo(); n.m = Math.min(240, Math.max(0, Math.round(+x.m) || 0)); n.s = String(x.s || '').slice(0, 300); n.w = (Array.isArray(x.w) ? x.w : []).filter(w => Array.isArray(w) && w.length > 1 && w[0] && w[1]).slice(0, 40).map(w => [String(w[0]).slice(0, 80), String(w[1]).slice(0, 120)]); }
  if (g === 'set' && typeof n.v !== 'number') n.v = String(n.v).slice(0, 80);
  return n;
};
const merge = (a, b) => {
  if (!isObj(b)) return a;
  for (const g of GROUPS) for (const i of Object.keys(b[g] || {})) {
    if (i === '__proto__') continue;
    if (!isObj(b[g][i])) continue;
    const n = tidy(g, b[g][i]), o = a[g][i];
    if (g === 'days' && o) a[g][i] = mergeDay(o, n);
    else if (!o || (n.t || 0) > (o.t || 0)) a[g][i] = n;
  }
  return a;
};
let S = blank(), saveOK = true, timer = 0;
const listeners = [];
try { merge(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { saveOK = false; }
// Old lists that would grow for ever keep their newest entries.
const trim = (g, n) => { const k = Object.keys(S[g]); if (k.length > n) k.sort((a, b) => (S[g][a].t || 0) - (S[g][b].t || 0)).slice(0, k.length - n).forEach(i => delete S[g][i]); };
const save = () => {
  trim('err', 150); trim('draft', 80); trim('pron', 150); trim('tests', 60);
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveOK = true; } catch { saveOK = false; }
  clearTimeout(timer); timer = setTimeout(() => listeners.forEach(f => f(S)), 1500);
};
const put = (g, i, v) => { S[g][i] = { ...v, t: Date.now() }; save(); };
const setting = (k, d) => S.set[k]?.v ?? d;

/* ---------- days, points, streak ---------- */
const SK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
const day = (d = dayNo()) => S.days[d] || {};
const touch = o => { const d = dayNo(), was = day(d); S.days[d] = { ...was, ...o, n: (was.n || 0) + 1, t: Date.now() }; save(); };
const total = d => Object.values(d.x || {}).reduce((a, b) => a + (+b || 0), 0);
const goal = () => +setting('goal', 40);
const xp = (k, n) => { const o = day(), x = { ...o.x }; x[k] = (+x[k] || 0) + n; touch({ x }); };
// Lessons in the project chat are kept apart from the app's own days, so that joining two copies never counts one twice.
const talks = d => Object.values(S.talk).filter(x => x.d === d), talkMin = d => talks(d).reduce((a, x) => a + x.m, 0);
const mins = d => (+S.days[d]?.m || 0) + talkMin(d), points = d => total(day(d)) + 2 * talkMin(d);
const week = () => { const w = { L: 0, R: 0, W: 0, S: 0 }; for (let d = dayNo() - 6; d <= dayNo(); d++) for (const k in w) w[k] += (+S.days[d]?.x?.[k] || 0) + (k === 'S' ? 2 * talkMin(d) : 0); return w; };
// The goal is a week, not a day: a low day is fine. Hours rise from 2 to 6, then to what the date needs.
// Alliance Française plans about 650 hours of class up to B2: about 14 a week for one year, 9 a week for a year and a half.
const monday = () => { const d = dayNo(); return d - (d + 3) % 7; };
const weekMin = () => { let n = 0; for (let d = monday(); d <= dayNo(); d++) n += mins(d); return n; };
const weekDays = () => { let n = 0; for (let d = monday(); d <= dayNo(); d++) if (points(d) || mins(d)) n++; return n; };
const weekNo = () => { const f = Math.min(dayNo(), ...Object.keys(S.days).filter(d => total(S.days[d])).map(Number), ...Object.values(S.talk).map(x => x.d)); return Math.floor((dayNo() - f) / 7) + 1; };
const weekGoal = () => { const w = weekNo(); return 60 * (w <= 2 ? 2 : w <= 8 ? 6 : +setting('months', 12) > 12 ? 9 : 14); };
const streak = () => { let d = dayNo(), n = 0; if (!points(d)) d--; while (points(d)) { n++; d--; } return n; };

/* ---------- word scheduler: FSRS-6 with its published default weights ----------
   Each word has a stability s (days until recall falls to 90%) and a difficulty d (1 to 10).
   grade: 1 forgot, 2 hard, 3 good, 4 easy. */
const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const FACTOR = Math.pow(0.9, -1 / W[20]) - 1, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const recall = (days, s) => Math.pow(1 + FACTOR * days / s, -W[20]);
const d0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;
const grade = (c, g, now = dayNo()) => {
  if (!c) return { s: clamp(W[g - 1], .001, 36500), d: clamp(d0(g), 1, 10) };
  const days = Math.max(0, now - c.last), { s, d } = c;
  const nd = clamp(W[7] * d0(4) + (1 - W[7]) * (d - W[6] * (g - 3) * (10 - d) / 9), 1, 10);
  let ns;
  if (days < 1) { let f = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(s, -W[19]); if (g >= 3) f = Math.max(1, f); ns = s * f; }
  else {
    const r = recall(days, s);
    ns = g === 1
      ? Math.min(s / Math.exp(W[17] * W[18]), W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)))
      : s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  }
  return { s: clamp(ns, .001, 36500), d: nd };
};
// Words saved by versions 1 and 2 had a step from 0 to 5 and no difficulty.
const card = k => { const c = S.cards[k]; if (!c) return null; return c.d ? c : { s: [.5, 1, 3, 7, 14, 30][c.s] || .5, d: 5, last: (c.due || dayNo()) - ([0, 1, 3, 7, 14, 30][c.s] || 0), due: c.due || 0, r: 1 }; };
const review = (k, g) => {
  const o = card(k), n = grade(o, g), now = dayNo();
  put('cards', k, { s: +n.s.toFixed(3), d: +n.d.toFixed(3), last: now, due: now + clamp(Math.round(n.s), 1, 365), r: (o?.r || 0) + 1, l: (o?.l || 0) + (g === 1 ? 1 : 0) });
};
const strength = k => { const c = card(k); return !c ? 0 : c.s < 2 ? 1 : c.s < 6 ? 2 : c.s < 15 ? 3 : c.s < 40 ? 4 : 5; };

/* ---------- lessons and words ---------- */
const STEPS = [['learn', 'Learn', 'R', 'Rule and new words'], ['listen', 'Listen', 'L', 'A real conversation'], ['read', 'Read', 'R', 'A short text'], ['write', 'Write', 'W', 'Gaps, then your own text'], ['speak', 'Speak', 'S', 'Repeat and answer aloud']];
const okQ = q => Array.isArray(q) && q.length && q.every(x => Array.isArray(x) && Array.isArray(x[1]) && x[1][x[2]] !== undefined);
const okP = a => Array.isArray(a) && a.length > 0 && a.every(x => Array.isArray(x) && x.length > 1 && x.every(y => typeof y === 'string'));
const validLesson = l => !!(l && l.title && l.gram && Array.isArray(l.gram.p) && okP(l.gram.ex) && okP(l.vocab) && okP(l.drill) && okP(l.dlg) && okQ(l.lq) && l.read?.fr && okQ(l.read.q) && l.write?.task && l.speak && okP(l.speak.say) && okP(l.speak.ask));
const lessons = () => [...LESSONS, ...Object.entries(S.extra).filter(([, x]) => validLesson(x.l)).sort((a, b) => a[1].n - b[1].n).map(([id, x]) => ({ ...x.l, id, own: 1 }))];
const lesson = id => lessons().find(l => l.id === id);
const done = (l, s) => !!S.done[l.id + '-' + s]?.v, full = l => STEPS.every(s => done(l, s[0]));
const current = () => lesson(setting('les')) && !full(lesson(setting('les'))) ? lesson(setting('les')) : lessons().find(l => !full(l)) || lessons().at(-1);
// Learn stops come in parts of about five new words. Part n of a lesson is saved as "d2-learn.n"; the whole stop as "d2-learn".
const parts = l => Math.max(1, Math.ceil(l.vocab.length / 5));
const part = l => { let n = 1; while (n < parts(l) && S.done[l.id + '-learn.' + n]?.v) n++; return n; };
const slice = (a, n, of) => a.slice(Math.round((n - 1) * a.length / of), Math.round(n * a.length / of));
// The basics: which one comes next, before lesson l may bring new words.
const baseDone = b => !!S.done['base-' + b.id]?.v;
const baseFor = l => { const i = LESSONS.findIndex(x => x.id === l?.id) + 1; return BASICS.find(b => !baseDone(b) && (!i || b.before <= i)); };
const nextBase = () => baseFor(lessons().find(l => !done(l, 'learn')));
// Saved cards are words, rules (r_be) or sounds (snd:y).
const wordKeys = () => Object.keys(S.cards).filter(k => !/^(r_|snd:)/.test(k));
const newToday = () => wordKeys().filter(k => S.cards[k].r === 1 && S.cards[k].last === dayNo()).length;
// New words a day: a light start, then more, and none while many old words are waiting. At this pace a year brings about 3,000 words.
const newLimit = () => { const n = wordKeys().length; return due().length > 25 ? 0 : n < 70 ? 5 : n < 400 ? 8 : 10; };
const rulesDue = () => BASICS.filter(b => baseDone(b) && (card('r_' + b.id)?.due ?? 0) <= dayNo());
const soundsDue = () => SOUNDS.filter(x => S.done['snd-' + x.id]?.v && (card('snd:' + x.id)?.due ?? 0) <= dayNo());
const wkey = w => w[0].toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_');
const taught = () => [...lessons().flatMap(l => l.vocab), ...Object.values(EDW).flat()];
// Words from chat lessons: the course's own card when it has one, or a new card.
const talkWords = () => { const all = taught(), seen = new Set(); return Object.values(S.talk).flatMap(x => x.w).map(w => all.find(v => wkey(v) === wkey(w) || key(plain(v[0])) === key(plain(w[0]))) || w).filter(w => !seen.has(wkey(w)) && seen.add(wkey(w))); };
const vocabAll = () => { const a = taught(); return [...a, ...talkWords().filter(w => !a.includes(w))]; };
// The deck: words of lessons whose Learn stop is finished or half done, plus textbook words the learner added.
const deck = () => {
  const a = lessons().flatMap(l => done(l, 'learn') ? l.vocab : l.vocab.filter(w => S.cards[wkey(w)])), b = Object.keys(EDW).filter(n => S.done['edw-' + n]?.v).flatMap(n => EDW[n]), seen = new Set();
  return [...a, ...b, ...talkWords()].map(w => ({ k: wkey(w), w })).filter(c => !seen.has(c.k) && seen.add(c.k));
};
const due = () => deck().filter(c => (card(c.k)?.due ?? 0) <= dayNo());
// The words of today: new ones first, then the ones that were hard.
const todayWords = () => deck().filter(c => { const x = S.cards[c.k]; return x?.last === dayNo() && (x.r === 1 || x.s < 2); }).sort((a, b) => S.cards[a.k].r - S.cards[b.k].r || S.cards[a.k].s - S.cards[b.k].s);
const soundsDone = () => SOUNDS.filter(x => S.done['snd-' + x.id]?.v).length;

/* ---------- honest measures ---------- */
const STEP_OF = { L: 'listen', R: 'read', W: 'write', S: 'speak' };
// Mastery of the A1 course per skill: each finished stop counts by its score.
const mastery = k => LESSONS.reduce((a, l) => { const x = S.done[l.id + '-' + STEP_OF[k]]; return a + (x?.v ? (x.p ?? 50) / 100 : 0); }, 0) / LESSONS.length;
const addErr = (wrong, right, rule) => { if (wrong && right && bare(wrong) !== bare(right)) put('err', bare(right).replace(/[^a-z0-9]+/g, '_').slice(0, 60) || 'x', { wrong: String(wrong).slice(0, 300), right: String(right).slice(0, 300), rule: String(rule || '').slice(0, 300) }); };
const errors = () => Object.entries(S.err).filter(([, e]) => !e.ok).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.t - a.t);

FT.add({ E, dayNo, shuffle, key, plain, bare, GROUPS, merge, blank, put, save, setting, day, touch, total, goal, xp, week, streak, mins, points, talkWords, weekMin, weekDays, weekNo, weekGoal, grade, recall, card, review, strength, STEPS, SK, validLesson, lessons, lesson, done, full, current, parts, part, slice, baseDone, baseFor, nextBase, wordKeys, newToday, todayWords, newLimit, rulesDue, soundsDue, wkey, vocabAll, deck, due, soundsDone, mastery, addErr, errors,
  get S() { return S; }, get saveOK() { return saveOK; }, onSave: f => listeners.push(f), flush: () => listeners.forEach(f => f(S)) });
}
