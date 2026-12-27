// Checks the lessons, the scheduler and the recordings. Run: node --test tests/
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const at = p => path.join(__dirname, '..', p), store = {};
const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el(), set: () => true, apply: () => el() });
const ctx = vm.createContext({ console, setTimeout: () => 0, clearTimeout() {}, navigator: {}, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, Audio: function () { return el(); }, indexedDB: { open: () => ({}) }, matchMedia: () => ({}), URL, Blob, TextEncoder });
ctx.window = ctx;
for (const f of ['data/lessons-1', 'data/lessons-2', 'data/basics', 'data/gloss', 'data/speakers', 'data/sounds', 'data/edito', 'data/ipa', 'data/say', 'data/tricks', 'data/pics', 'data/voice-index', 'core', 'read', 'art', 'audio', 'speech', 'ai', 'exercises']) vm.runInContext(fs.readFileSync(at('js/' + f + '.js'), 'utf8'), ctx, { filename: f });
const get = s => vm.runInContext(s, ctx), FT = get('FT'), LESSONS = get('LESSONS'), MALE = get('MALE');

test('24 complete lessons', () => {
  assert.equal(LESSONS.length, 24); assert.equal(new Set(LESSONS.map(l => l.id)).size, 24);
  for (const l of LESSONS) { assert.ok(FT.validLesson(l), l.id); assert.ok(l.vocab.length >= 9, l.id + ' words'); assert.ok(l.drill.length >= 5, l.id + ' drills'); for (const d of l.drill) assert.match(d[0], /____/, d[0]); }
});
test('every rule card shows an example, and basics are complete', () => {
  const B = get('BASICS'), P = get('PAIRS').map(p => p.id); assert.equal(new Set(B.map(b => b.id)).size, B.length);
  for (const l of LESSONS) assert.ok(l.gram.ex.length >= l.gram.p.length, l.id);
  for (const b of B) {
    assert.ok(b.cards.length <= 3 && b.sum.length < 150, b.id); assert.deepEqual([...new Set(b.q.map(q => q[0]))].sort(), b.cards.map((_, i) => i), b.id);
    for (const c of b.cards) for (const x of c[2]) assert.ok(FT.hasClip(x[0]), x[0]);
    for (const q of b.q) { if (q[1] === 'ear') assert.ok(P.includes(q[2])); else if (q[1] === 'gap') assert.ok(FT.hasClip(FT.X.gap.check({ q: q[2], a: q[3] }, { val: '' }).full), q[2]); else assert.ok(FT.hasClip(q[1] === 'ask' ? q[4] : q[2]), JSON.stringify(q)); if (q[1] === 'read') assert.equal(q[3], FT.pronText(q[2]), q[2]); }
    for (const ex of FT.base(b.id)) { assert.ok(FT.X[ex.t].html(ex, {}).length > 20); if (ex.t === 'pick') assert.equal(new Set(ex.o).size, ex.o.length); }
  }
});
test('every word of the course has a meaning, and every gap sentence its English', () => {
  const G = get('GLOSS'), miss = new Set(), names = /^(karim|haddad|claire|roy|paul|martin|luc|tremblay|marie|david|omar|nadia|paris|ottawa|hassan|amir|karimi|moncton|sophie|canada|montréal|léa|saint-jean|québec|julie|marc|sami|hamid|reza|samira|iran|halifax|julien|lyon|ali|tcf)$/;
  const see = t => FT.wordsOf(t).forEach(w => { const k = FT.key(w).replace(/^['\-/]+|['\-/]+$/g, ''); if (/[a-zà-ÿœ]/.test(k) && !/[\d$@_]/.test(k) && !G[k] && !G[k.replace(/^(?:qu|[ldjnsmtc])'/, '')] && !names.test(k)) miss.add(k); });
  for (const l of LESSONS) { [...l.dlg.map(x => x[1]), ...[...l.gram.ex, ...l.speak.say, ...l.speak.ask].map(x => x[0]), l.read.fr, l.write.model, l.speak.model, ...l.drill.map(d => FT.X.gap.check({ q: d[0], a: d[1] }, { val: '' }).full)].forEach(see); for (const d of l.drill) assert.ok(d[2], d[0]); }
  get('BASICS').forEach(b => b.cards.forEach(c => c[2].forEach(x => see(x[0])))); assert.deepEqual([...miss], []);
});
test('the week goal rises slowly', () => {
  const D = FT.S.days, d = FT.dayNo(); FT.S.days = { [d]: { x: { L: 5 }, m: 7, t: 1 } }; assert.equal(FT.weekGoal(), 120); assert.equal(FT.weekMin(), 7); FT.S.days[d - 20] = { x: { L: 5 }, t: 1 }; assert.equal(FT.weekGoal(), 360); FT.S.days[d - 80] = { x: { L: 5 }, t: 1 }; assert.equal(FT.weekGoal(), 840); FT.S.set.months = { v: 18, t: 1 }; assert.equal(FT.weekGoal(), 540); delete FT.S.set.months; FT.S.days = D;
});
test('a lesson comes in small parts, and earlier progress keeps its place', () => {
  const put = (k, v = { v: 1 }) => { FT.S.done[k] = { ...v, t: 1 }; };
  for (const l of LESSONS) for (let n = 1; n <= FT.parts(l); n++) { const w = FT.BUILD.learn(l, n).filter(e => e.t === 'word').length; assert.ok(w >= 3 && w <= 5, l.id + ' part ' + n + ': ' + w); }
  const d2 = LESSONS[1]; assert.equal(FT.part(d2), 1); put('d2-learn.1'); assert.equal(FT.part(d2), 2); assert.ok(!FT.done(d2, 'learn')); put('d2-learn'); assert.ok(FT.done(d2, 'learn')); assert.equal(FT.deck().filter(c => d2.vocab.includes(c.w)).length, d2.vocab.length);
  delete FT.S.done['d2-learn']; delete FT.S.done['d2-learn.1'];
  put('d1-learn'); assert.equal(FT.nextBase().id, 'end'); for (const b of get('BASICS').filter(b => b.before <= 2)) put('base-' + b.id); assert.equal(FT.nextBase(), undefined); FT.S.done = {};
});
test('answers are not always in the same place', () => { const n = [0, 0, 0, 0]; for (const l of LESSONS) for (const q of [...l.lq, ...l.read.q]) n[q[2]]++; assert.ok(Math.max(...n) < .6 * n.reduce((a, b) => a + b), n.join()); });
test('every stop builds, and its own right answer is accepted', () => {
  let n = 0;
  for (const l of LESSONS) for (const s in FT.BUILD) for (let r = 0; r < 3; r++) for (const ex of FT.BUILD[s](l)) {
    const X = FT.X[ex.t]; assert.ok(X, ex.t); assert.ok(X.html(ex, {}).length > 20); if (!X.check) continue; n++;
    const st = ex.t === 'pick' || ex.o ? { pick: ex.a >= 0 ? ex.a : ex.oi } : ex.t === 'tiles' ? (() => { const left = ex.bank.map((b, i) => [b, i]); return { used: FT.wordsOf(ex.fr).map(w => { const i = left.findIndex(x => x[0] === w); assert.ok(i >= 0, ex.fr + ' lacks ' + w); return left.splice(i, 1)[0][1]; }) }; })() : ex.t === 'gap' ? { val: ex.a.split('|')[0] } : ex.t === 'dict' ? { val: ex.fr } : ex.t === 'type' ? { val: FT.plain(ex.w[0]) } : ex.t === 'say' ? { heard: ex.fr } : { ok: [] };
    const res = X.check(ex, st); assert.ok(res.ok, `${l.id} ${s} ${ex.t} ${ex.fr || ex.q || ex.h}`);
    if (ex.o && ex.t === 'pick') assert.equal(new Set(ex.o).size, ex.o.length, 'two equal options: ' + ex.o.join(' / '));
    if (ex.t === 'gap') assert.doesNotMatch(res.full, /_|  | [.,]|[’'] /, res.full);
  }
  assert.ok(n > 3000, String(n));
});
test('every sentence, word and number has a recording that exists', () => {
  const miss = [], need = (t, v) => { if (!FT.hasClip(t, v)) miss.push(t); };
  for (const l of LESSONS) { l.dlg.forEach(d => need(d[1], MALE.has(d[0]) ? 2 : 1)); [...l.gram.ex, ...l.speak.say, ...l.speak.ask, ...l.vocab].forEach(x => need(x[0])); l.vocab.forEach(x => need(get('TRICKS')[x[0]][1])); need(l.read.fr); need(l.write.model); for (const d of l.drill) need(FT.X.gap.check({ q: d[0], a: d[1] }, { val: '' }).full); }
  for (const x of get('SOUNDS')) x.w.forEach(w => { need(w[0]); need(w[0], 2); }); for (const p of get('PAIRS')) p.p.flat().forEach(w => { need(w); need(w, 2); });
  assert.deepEqual(miss, []);
  const VOX = get('VOX'); for (const p in VOX) assert.equal(fs.statSync(at('voice/' + p + '.mp3')).size, VOX[p].reduce((a, x) => a + x[1], 0), p); for (let i = 0; i <= 100; i++) assert.ok(VOX.num.some(x => x[0] === 'n|' + i), String(i));
  for (const l of LESSONS) assert.ok(fs.statSync(at(`bus/${l.id}.mp3`)).size > 3e5, l.id);
});
test('every lesson word has a picture', () => { const PIC = get('PIC'); assert.deepEqual(LESSONS.flatMap(l => l.vocab).filter(v => !PIC[v[0]]).map(v => v[0]), []); });
test('every word can be read aloud from its spelling', () => {
  const words = [...LESSONS.flatMap(l => l.vocab), ...Object.values(get('EDW')).flat()].map(v => v[0]);
  assert.deepEqual(words.filter(w => !FT.pronText(w)), []);
  for (const w of [...Object.values(get('SAY')), ...Object.values(get('IPA'))]) assert.match(FT.spellIpa(w), /^[a-zü ⁿ-]+$/, w);
  for (const [w, s] of [['bonsoir', 'boⁿ-swar'], ['un ami, une amie', 'uhⁿ nah-mee, ün ah-mee'], ['les yeux (m.)', 'lay zyuh'], ['français, française', 'frahⁿ-seh, frahⁿ-sez'], ['le travail', 'luh trah-vie']]) assert.equal(FT.pronText(w), s);
});
test('every word has a short trick and a simple sentence', () => {
  const T = get('TRICKS'), words = [...LESSONS.flatMap(l => l.vocab), ...Object.values(get('EDW')).flat()].map(v => v[0]);
  assert.deepEqual(words.filter(w => !T[w]), []); assert.deepEqual(Object.keys(T).filter(w => !words.includes(w)), []);
  for (const w in T) { assert.equal(T[w].length, 3, w); assert.ok(T[w][0].length <= 95, w); assert.ok(T[w][1].split(' ').length <= 8, T[w][1]); assert.ok(FT.hasClip(T[w][1]), T[w][1]); }
});
test('finding a word from memory: small slips are nearly right', () => {
  const w = s => LESSONS.flatMap(l => l.vocab).find(v => v[0].startsWith(s)), j = (s, t, h) => { const r = FT.judge(w(s), t, h); return !r.ok ? 'no' : r.near ? 'nearly' : 'yes'; };
  for (const [s, t, a] of [['enchanté', 'Enchanté', 'yes'], ['enchanté', 'enchante', 'nearly'], ['un ami', 'une amie', 'yes'], ['un ami', 'ami', 'nearly'], ['l’eau', "l'eau", 'yes'], ['bonsoir', 'bonsoire', 'nearly'], ['bonsoir', 'bonjour', 'no'], ['un emploi', 'un poste', 'nearly'], ['la mer', 'la mère', 'no'], ['oui', 'non', 'no'], ['oui', '', 'no']]) assert.equal(j(s, t), a, s + ' / ' + t);
  assert.equal(FT.letters('un ami, une amie'), 'un   a _ _'); assert.equal(FT.letters('l’eau (f.)'), 'l ’ e _ _');
  for (const l of LESSONS) { const L = FT.BUILD.learn(l); for (const v of l.vocab) { const a = L.findIndex(e => e.t === 'word' && e.w === v), b = L.findIndex((e, i) => i > a && (e.t === 'type' && e.w === v || e.t === 'tiles' && e.en === v[1])); assert.ok(a >= 0 && b > a + 1, v[0] + ' is not recalled'); } }
});
test('verb forms from memory: recorded, mixed, and strict', () => {
  const V = get('VERBS'); for (const [ru, need, f] of V) { for (const id of [ru, ...need]) assert.ok(get('BASICS').some(b => b.id === id), id); for (const x of f) { assert.ok(FT.hasClip(x[0]), x[0]); assert.equal(FT.judge(x, x[0], '', 1).ok, true, x[0]); assert.equal(FT.judge(x, f.find(y => y !== x)[0], '', 1).ok, false, x[0]); } }
  assert.equal(new Set(V.flatMap(v => v[2].map(x => x[1]))).size, V.flatMap(v => v[2]).length, 'each English line has one answer');
  const was = { ...FT.S.done }; for (const b of get('BASICS')) delete FT.S.done['base-' + b.id];
  assert.equal(FT.verbsFor().length, 0); FT.put('done', 'base-say', { v: 1 }); assert.equal(FT.verbsFor(50).length, 0); FT.put('done', 'base-be', { v: 1 }); assert.equal(FT.verbsFor(50).length, 12); Object.assign(FT.S.done, was);
});
test('un and une, and words that are easy to mix up', () => {
  assert.equal(FT.gender(['une voiture', 'a car']), 'une'); assert.equal(FT.gender(['le travail', 'work']), 'un'); assert.equal(FT.gender(['l’université (f.)', 'university']), 'une'); assert.equal(FT.gender(['un ami, une amie', 'a friend']), ''); assert.equal(FT.gender(['merci', 'thank you']), '');
  assert.match(FT.judge(['une voiture', 'a car'], 'un voiture').note, /“une” word/); assert.match(FT.judge(['bonjour', 'hello'], 'bonsoir').mix, /good evening/i);
});
test('today’s words: the last look and the count of new words', () => {
  const l = LESSONS[4], before = FT.newToday(); FT.review(FT.wkey(l.vocab[0]), 3); assert.equal(FT.newToday(), before + 1); assert.ok(FT.todayWords().some(c => c.w === l.vocab[0]));
  FT.review('snd:y', 3); FT.review('r_be', 3); assert.equal(FT.newToday(), before + 1); assert.ok(FT.lastLook().length <= 6);
});
test('a chat lesson counts once and brings its words', () => {
  const S = FT.S, d = FT.dayNo(), was = [FT.mins(d), FT.week().S, FT.newToday()], x = { talk: { c1: { d, m: '10', s: 'Greetings', w: [['à bientôt', 'see you soon'], ['Merci', 'thanks'], ['bad']], t: 5 } } };
  FT.merge(S, x); FT.merge(S, JSON.parse(JSON.stringify(x))); assert.deepEqual([FT.mins(d), FT.week().S, FT.newToday()], [was[0] + 10, was[1] + 20, was[2]]);
  const w = FT.talkWords().map(w => w[0]); assert.ok(w.includes('à bientôt') && w.includes('merci') && w.length === 2); assert.ok(FT.due().some(c => c.w[0] === 'à bientôt')); delete S.talk.c1;
});
test('missing words have a hint that holds the answer or its rule, and letters to build it', () => {
  for (const l of LESSONS) for (const x of FT.BUILD.write(l).filter(x => x.t === 'gap')) { assert.ok(x.hint, x.q); const h = FT.X.gap.html(x, { h: 2 }, null); assert.match(h, /The rule/); }
  const s = FT.BUILD.write(LESSONS[0]).find(x => x.a === 'suis'); assert.match(s.hint, /je suis/); assert.equal(FT.X.gap.check(s, { give: 1 }).ok, false);
  assert.ok([...'suis'].every(c => FT.keys('suis').includes(c)) && FT.keys('suis').length > 5);
});
test('speaking answers: a first word, and a repeated question is noticed', () => {
  const ask = LESSONS.slice(0, 8).flatMap(l => FT.BUILD.speak(l).filter(e => e.t === 'open')), q = ask.find(e => e.q === 'Vous êtes ingénieur ?');
  assert.equal(FT.starter(q), 'Oui, je suis …'); assert.equal(FT.starter(ask[0]), 'Bonjour ! Je suis …');
  assert.ok(FT.echo(q, 'vous êtes à Genève vous êtes ingénieur')); assert.ok(!FT.echo(q, 'oui je suis ingénieur')); assert.ok(!FT.echo(q, '')); for (const e of LESSONS.flatMap(l => FT.BUILD.speak(l).filter(x => x.t === 'open'))) assert.ok(!FT.echo(e, e.model), e.q);
});
test('two copies of progress keep the points of both', () => {
  const a = { ...FT.blank(), days: { 5: { x: { L: 10, R: 4 }, t: 1 } }, done: { 'd1-learn': { v: 1, p: 90, t: 9 } } };
  const m = FT.merge(a, { days: { 5: { x: { L: 3, S: 8 }, t: 2 } }, done: { 'd1-learn': { v: 1, p: 20, t: 3 }, 'd1-read': { v: 1, p: '<img>', t: 3 } } });
  assert.deepEqual({ ...m.days[5].x }, { L: 10, R: 4, S: 8 }); assert.equal(m.done['d1-learn'].p, 90); assert.equal(m.done['d1-read'].p, 0);
});
test('old progress still opens', () => { FT.S.cards.merci = { s: 3, due: FT.dayNo(), t: 1 }; const c = FT.card('merci'); assert.ok(c.s > 0 && c.d > 0); FT.review('merci', 3); assert.ok(FT.card('merci').due > FT.dayNo() + 3); });
test('the scheduler matches ts-fsrs', { skip: !process.env.TS_FSRS }, () => {
  const { fsrs, createEmptyCard } = require(process.env.TS_FSRS), f = fsrs({ enable_fuzz: false, enable_short_term: false, w: undefined }), t0 = new Date('2026-01-01T12:00:00Z'); let worst = 0;
  for (let k = 0; k < 300; k++) { let c = createEmptyCard(t0), m = null, now = t0, d = 100; for (let i = 0; i < 8; i++) { const g = 1 + Math.floor(Math.random() * 4); c = f.next(c, now, g).card; m = { ...FT.grade(m, g, d), last: d }; worst = Math.max(worst, Math.abs(c.stability - m.s) / c.stability, Math.abs(c.difficulty - m.d) / c.difficulty); const gap = 1 + Math.floor(Math.random() * 20); d += gap; now = new Date(+now + gap * 864e5); } }
  assert.ok(worst < .01, 'largest difference ' + worst);
});
test('spoken answers: words that sound the same are accepted', () => { assert.equal(FT.compare('Tu parles français ?', 'tu parle français').pc, 100); assert.equal(FT.compare('J’ai trois enfants.', 'j\'ai 3 enfants').pc, 100); assert.ok(FT.compare('Je voudrais un café', 'je vais au cinéma').pc < 60); });
