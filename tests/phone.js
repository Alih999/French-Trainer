// The things that only go wrong on a phone: its keyboard, its suggestions and its speech recogniser. Run: node tests/phone.js http://localhost:8011/
const { chromium } = require('playwright'), assert = require('assert'), url = process.argv[2] || 'http://localhost:8011/', { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 740 } }), bad = []; p.on('pageerror', e => bad.push(e.message));
  // A recogniser that plays a script, one entry for each start: a list of events, each a list of [text, final], or an error.
  await p.addInitScript(() => { window.SCRIPT = []; window.STARTS = 0; window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { STARTS++; const s = SCRIPT.shift() || []; let i = 0; const go = () => { if (this.off) return; if (i >= s.length) return this.onend(); const x = s[i++]; if (typeof x === 'string') this.onerror({ error: x }); else this.onresult({ results: x.map(([t, f]) => Object.assign([].concat(t).map(transcript => ({ transcript, confidence: 0 })), { isFinal: f })) }); setTimeout(go, 5); }; setTimeout(go, 5); } stop() { if (!this.off) { this.off = 1; setTimeout(() => this.onend(), 5); } } }; });
  await p.goto(url); await p.evaluate(() => { FT.say = async () => true; FT.ding = () => {}; });
  const listen = (script, o = {}) => p.evaluate(([s, o]) => new Promise(r => { SCRIPT = s; STARTS = 0; FT.listen({ ...o, end: (t, w, a) => r({ t, w, a, n: STARTS }) }); }), [script, o]);
  assert.equal((await listen([[[['bonjour', false]]]])).t, 'bonjour', 'words that never became final are kept');
  assert.equal((await listen([[[['je', true]], [['je', true], ['je suis', true]], [['je', true], ['je suis', true], ['je suis Karim', true]]]])).t, 'je suis Karim', 'growing repeats are joined');
  let r = await listen([['no-speech'], [[['salut', true]]]]); assert.deepEqual([r.t, r.n], ['salut', 2], 'it listens again after silence');
  r = await listen([['no-speech'], ['no-speech']]); assert.deepEqual([r.t, r.w, r.n], ['', 'no-speech', 2]); r = await listen([['network']]); assert.deepEqual([r.w, r.n], ['offline', 1]);
  r = await listen([[[['je suis ingénieur', true]]], [[['et je suis iranien', true]]], []], { long: 1 }); assert.equal(r.t, 'je suis ingénieur et je suis iranien', 'a pause does not end a long answer');
  assert.equal(await p.evaluate(() => FT.setting('mic')), '4 1 1 0');
  // The best of several ways to hear it counts
  await p.evaluate(() => { FT.start('stop', 'd1-speak', [{ t: 'say', k: 'S', fr: 'Je suis ingénieur.', en: 'x' }], { title: 't', k: 'S' }); SCRIPT = [[[[['je suis un génie', 'je suis ingénieur'], true]]]]; }); await p.click('[data-a=mic]'); await p.waitForTimeout(200); assert.ok((await p.textContent('.pfoot')).includes('Very clear'));
  // No words: the learner can record and go on
  await p.evaluate(() => { FT.leave(); FT.start('stop', 'd1-speak', [{ t: 'say', k: 'S', fr: 'Salut !', en: 'x' }, { t: 'say', k: 'S', fr: 'Oui.', en: 'x' }], { title: 't', k: 'S' }); SCRIPT = [['network']]; }); await p.click('[data-a=mic]'); await p.waitForTimeout(200); assert.ok((await p.textContent('#pbody')).includes('could not reach Google')); assert.ok(await p.isVisible('[data-a=rec]')); assert.ok((await p.textContent('[data-a=skip]')).includes('I said it')); await p.click('[data-a=skip]'); assert.equal(await p.evaluate(() => FT.player.p.i), 1);
  // A missing word: hint, rule, letter buttons, and "I don't know yet"
  await p.evaluate(() => { FT.leave(); FT.start('stop', 'd1-write', FT.BUILD.write(LESSONS[0]).slice(0, 3), { title: 't', k: 'W' }); });
  await p.click('[data-a=help]'); assert.equal((await p.textContent('.letters')).trim(), 's _ _ _'); await p.click('[data-a=help]'); assert.ok((await p.textContent('#pbody .note')).includes('je suis')); assert.ok(!await p.isVisible('[data-a=help]'));
  await p.click('[data-a=kb]'); assert.equal(await p.getAttribute('#ans', 'inputmode'), 'none'); for (const c of 'suisx') await p.click(c === 'x' ? '.kb button:first-child' : `.kb [data-v="${c}"]`); await p.click('[data-a=del]'); assert.equal(await p.inputValue('#ans'), 'suis'); await p.click('#go'); assert.ok(await p.isVisible('.pfoot.yes')); await p.click('#go');
  await p.click('[data-a=give]'); assert.ok(await p.isVisible('.pfoot.no')); assert.equal(await p.evaluate(() => Object.keys(FT.S.err).length), 0); await p.click('#go'); await p.click('[data-a=kb]');
  // With the keyboard open, the main button is above it, whether the page shrinks or only its visible part does
  const seen = h => p.evaluate(h => { const g = document.querySelector('#go').getBoundingClientRect(), a = document.querySelector('#ans').getBoundingClientRect(); return g.bottom <= h && g.height > 40 && a.top >= 0 && a.bottom <= g.top; }, h);
  await p.focus('#ans'); await p.setViewportSize({ width: 360, height: 400 }); await p.waitForTimeout(150); assert.ok(await seen(400), 'page shrinks'); await p.setViewportSize({ width: 360, height: 740 });
  await p.evaluate(() => { Object.defineProperty(visualViewport, 'height', { get: () => 400, configurable: true }); visualViewport.dispatchEvent(new Event('resize')); }); await p.waitForTimeout(150); assert.ok(await seen(400), 'keyboard lies over the page');
  // A lesson from the project chat arrives through its link, and only once
  const f = path.join(os.tmpdir(), 'lesson.json'); fs.writeFileSync(f, JSON.stringify({ date: '2026-12-20', minutes: 8, summary: 'Greetings', words: [['à bientôt', 'see you soon']], mistakes: [{ wrong: 'Tu et prêt ?', right: 'Tu es prêt ?', rule: 'tu es' }] }));
  const link = execFileSync('node', [path.join(__dirname, '../tools/chat-lesson.js'), f]).toString().trim().split('\n').at(-1), q = await b.newPage(); q.on('pageerror', e => bad.push(e.message));
  for (let i = 0; i < 2; i++) { await q.goto('about:blank'); await q.goto(url + link.slice(link.indexOf('#'))); await q.waitForTimeout(300); }
  assert.deepEqual(await q.evaluate(() => [Object.keys(FT.S.talk).length, FT.mins(20807), FT.talkWords()[0][0], FT.S.err.tu_es_pret.right]), [1, 8, 'à bientôt', 'Tu es prêt ?']); await q.click('#nav [data-v=me]'); assert.ok((await q.textContent('#v')).includes('Greetings'));
  await b.close(); console.log(bad.length ? bad : 'phone checks passed'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
