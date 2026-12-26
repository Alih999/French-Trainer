// Checks the lessons, the scheduler and the recordings. Run: node --test tests/
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const at = p => path.join(__dirname, '..', p), store = {};
const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el(), set: () => true, apply: () => el() });
const ctx = vm.createContext({ console, setTimeout: () => 0, clearTimeout() {}, navigator: {}, document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, Audio: function () { return el(); }, indexedDB: { open: () => ({}) }, matchMedia: () => ({}), URL, Blob, TextEncoder });
ctx.window = ctx;
for (const f of ['data/lessons-1', 'data/lessons-2', 'data/speakers', 'data/sounds', 'data/edito', 'data/ipa', 'data/say', 'data/tricks', 'data/pics', 'data/voice-index', 'core', 'read', 'art', 'audio', 'speech', 'ai', 'exercises']) vm.runInContext(fs.readFileSync(at('js/' + f + '.js'), 'utf8'), ctx, { filename: f });
const get = s => vm.runInContext(s, ctx), FT = get('FT'), LESSONS = get('LESSONS'), MALE = get('MALE');

test('24 complete lessons', () => {
  assert.equal(LESSONS.length, 24); assert.equal(new Set(LESSONS.map(l => l.id)).size, 24);
  for (const l of LESSONS) { assert.ok(FT.validLesson(l), l.id); assert.ok(l.vocab.length >= 9, l.id + ' words'); assert.ok(l.drill.length >= 5, l.id + ' drills'); for (const d of l.drill) assert.match(d[0], /____/, d[0]); }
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
