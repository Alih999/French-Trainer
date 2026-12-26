// The online version with a stand-in for Claude: tutor, corrections, speaking check, saving and progress links. Run: node tests/online.js http://localhost:8011/
const { chromium } = require('playwright'), assert = require('assert'), url = process.argv[2] || 'http://localhost:8011/';
(async () => {
  const b = await chromium.launch(), bad = [], open = async (mock, opt = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, ...opt }), p = await c.newPage(); p.on('pageerror', e => bad.push(e.message)); if (mock) await p.addInitScript(mock); await p.goto(url); await p.waitForTimeout(300); return p; };
  const mock = () => {
    const DB = window.DB = { saved: null }, h = {}; window.spoken = [];
    const sample = async (turns, o) => { window.lastPrompt = turns; const t = 'Bonjour ! Tu vas bien ?\nEN: Hello! Are you well?\nFIX: je suis bon -> je vais bien | Use aller to say how you are.'; o?.onText?.({ text: t }); return { text: t }; };
    sample.json = async q => { window.lastPrompt = q; return /hint/.test(q) ? { hint: 'Think of a bone jar.' } : /"en"/.test(q) ? { en: 'good day' } : { corrected: 'Je vais bien, <b>merci</b>.', errors: [{ wrong: 'je suis bien', right: 'je vais bien', rule: 'Use aller.' }], good: 'Clear', level: 'A1', next: 'aller', score: 70 }; };
    const uses = { sample, tts: { speak: async t => { window.spoken.push(t); }, stop: async () => {} }, dictation: { onFinal: f => { h.f = f; }, onPartial() {}, onState: f => { h.s = f; }, start: async () => { h.s({ state: 'listening' }); setTimeout(() => { h.f({ text: window.sayThis || 'bonjour' }); h.s({ state: 'idle' }); }, 150); }, stop: async () => {} }, db: { doc: () => ({ set: async v => { DB.saved = v; }, onSnapshot: f => { setTimeout(() => f({ exists: true, metadata: { fromCache: false }, data: () => ({ done: { 'd1-learn': { v: 1, p: 88, t: 5 } }, days: {} }) }), 30); } }) } };
    window.claude = { use: async n => uses[n], hot: { snapshot: f => { window.snap = f; }, data: null } };
  };
  const p = await open(mock), has = async t => assert.ok((await p.textContent('body')).includes(t), 'missing: ' + t), tap = async s => { await p.click(s); await p.waitForTimeout(60); };
  assert.ok(await p.evaluate(() => FT.S.done['d1-learn'].p === 88), 'saved progress arrives');
  await tap('#nav [data-v=tutor]'); if (process.env.D) console.log(await p.evaluate(() => [!!FT.ai, FT.inClaude, FT.U.v, document.querySelector('#v').innerText.slice(0, 300)])); await tap('[data-v=talk]'); await tap('[data-a=begin]'); await has('Tu vas bien'); assert.equal(await p.locator('.m.me').count(), 0);
  await p.fill('#msg', 'Je suis bon <img src=x>'); await tap('[data-a=send]'); await has('Use aller to say how you are.'); await has('Je suis bon <img src=x>');
  await p.evaluate(() => { window.sayThis = 'ça va et vous'; }); await tap('[data-a=vtalk]'); await p.waitForTimeout(400); await has('ça va et vous');
  assert.ok(await p.evaluate(() => FT.errors().some(e => e.right === 'je vais bien')), 'correction is saved'); assert.equal(await p.evaluate(() => snap().v), 'tutor');
  await p.evaluate(() => FT.start('stop', 'd1-speak', FT.BUILD.speak(LESSONS[0]), { title: 't', k: 'S' }));
  await p.evaluate(() => { window.sayThis = FT.player.p.list[0].fr; }); await tap('[data-a=mic]'); await p.waitForTimeout(400); await has('Very clear'); await tap('#go');
  await p.evaluate(() => { window.sayThis = 'zut alors'; }); await tap('[data-a=mic]'); await p.waitForTimeout(400); await has('Not clear yet'); await tap('[data-a=retry]'); await has('Once more');
  await p.evaluate(() => { const P = FT.player.p; P.i = P.list.length - 1; P.st = {}; P.res = null; FT.player.show(1); }); await p.fill('#ans', 'Je suis bien'); await tap('[data-a=correct]'); await has('Je vais bien, <b>merci</b>.'); await tap('#go'); await has('right first time'); await tap('[data-a=leave]');
  await p.waitForTimeout(1700); assert.ok(await p.evaluate(() => DB.saved?.done['d1-speak']?.v === 1), 'progress is saved online');
  await p.evaluate(() => { FT.start('stop', 'd1-read', FT.BUILD.read(LESSONS[0]), { title: 't', k: 'R' }); }); await tap('#player .w'); await has('Spell'); await p.evaluate(() => FT.leave());
  await tap('#nav [data-v=me]'); await tap('[data-a=link]'); await p.waitForTimeout(200); const link = await p.getAttribute('#lnk a', 'href');
  // the link opens the phone version with the progress inside
  const q = await open(null); await q.goto(url + link.slice(link.indexOf('#'))); await q.reload(); await q.waitForTimeout(400); assert.ok(await q.evaluate(() => FT.S.done['d1-speak']?.v === 1), 'link carries progress'); assert.ok(!q.url().includes('sync'), 'link is cleaned');
  // old codes from version 2 still work
  await q.click('#nav [data-v=me]'); await q.fill('#code', Buffer.from(JSON.stringify({ done: { 'd2-learn': { v: 1, t: 9 } } })).toString('base64')); await q.click('[data-a=paste]'); await q.waitForTimeout(200); assert.ok(await q.evaluate(() => FT.S.done['d2-learn']?.v === 1), 'old code');
  await q.fill('#code', 'rubbish'); await q.click('[data-a=paste]'); await q.waitForTimeout(100); assert.ok((await q.textContent('#cm')).includes('not complete'));
  // resume after a reload
  await q.evaluate(() => { FT.start('stop', 'd3-learn', FT.BUILD.learn(LESSONS[2]), { title: 'Learn: age', k: 'R' }); FT.player.p.i = 2; FT.player.keep(); }); await q.reload(); await q.waitForTimeout(200); await q.click('[data-a=resume]'); assert.equal(await q.evaluate(() => FT.player.p.i), 2);
  // Start goes on from the same place, even after another session; Start again begins at the first card
  const P = (f, a) => q.evaluate(f, a), start = '.plan [data-a=task].start';
  await q.click('[data-a=quit]'); await P(() => { localStorage.removeItem('frtrainer-session'); FT.U.v = 'today'; FT.draw(1); });
  const text = () => q.textContent(start); assert.equal(await text(), 'Start'); await q.click(start); const id = await P(() => FT.sessionName(FT.player.p));
  await P(() => { FT.player.p.st = {}; FT.player.p.i = 4; FT.player.keep(); }); const card = await P(() => JSON.stringify(FT.player.p.list[4]));
  await q.click('[data-a=quit]'); await P(() => { FT.start('num', 1, FT.numbers(1), { title: 'Numbers', k: 'L' }); FT.player.p.i = 2; FT.player.keep(); FT.leave(); });
  await q.reload(); await q.waitForTimeout(200); assert.match(await text(), /^Continue, \d+ left$/); await q.click(start);
  assert.equal(await P(() => FT.sessionName(FT.player.p)), id); assert.equal(await P(() => JSON.stringify(FT.player.p.list[FT.player.p.i])), card); assert.ok(await q.isVisible('.back'));
  await q.click('[data-a=again]'); assert.equal(await P(() => FT.player.p.i), 0); assert.ok(!await q.isVisible('.back'));
  // after a night, three new words come back first; after four days, a fresh start
  const age = h => P(h => { const o = JSON.parse(localStorage.getItem('frtrainer-session')); o['stop:d1-learn'].t1 -= h * 36e5; localStorage.setItem('frtrainer-session', JSON.stringify(o)); }, h);
  await P(() => { FT.start('stop', 'd1-learn', FT.BUILD.learn(LESSONS[0]), { title: 'Learn', k: 'R' }); FT.player.p.i = FT.player.p.list.length - 1; FT.player.keep(); FT.leave(); });
  await age(12); assert.ok(await P(() => { FT.resume('stop:d1-learn'); const p = FT.player.p, x = p.list.slice(p.i); return x.length === 4 && x.slice(0, 3).every(e => e.t === 'word' && e.again); }), 'review after a break');
  await P(() => FT.leave()); await age(100); assert.equal(await P(() => FT.savedSession('stop:d1-learn')), null);
  await b.close(); console.log(bad.length ? bad : 'online checks passed'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
