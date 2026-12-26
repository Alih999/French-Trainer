// Plays every stop of every lesson in a real browser, one answer wrong in five, and reports page errors and anything wider than the screen.
// Run: node tests/walk.js http://localhost:8011/ [width]
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8011/', width = +process.argv[3] || 360;
(async () => {
  const b = await chromium.launch(), bad = [], seen = {};
  const jobs = Array.from({ length: 24 }, (_, i) => 'd' + (i + 1)).flatMap(l => ['learn', 'listen', 'read', 'write', 'speak'].map(s => `stop:${l}-${s}`)).concat(['base:end', 'base:who', 'base:be', 'base:vow', 'base:gen', 'base:mf', 'base:say', 'base:con', 'base:have', 'base:er', 'base:cog', 'rules', 'verbs', 'last', 'sounds', 'words', 'num', 'ear', 'fix', 'test', ...['i', 'y', 'R', 'mute'].map(x => 'sound:' + x)]);
  await Promise.all([0, 1, 2, 3].map(async w => {
    const p = await b.newPage({ viewport: { width, height: 740 } }); p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text())); await p.goto(url);
    await p.evaluate(() => { FT.say = FT.sayNumber = FT.playList = async () => true; FT.ding = () => {}; LESSONS.forEach((l, i) => i % 2 && FT.put('done', l.id + '-learn', { v: 1, p: 80 })); for (const b of ['end', 'be', 'say', 'have', 'er']) FT.put('done', 'base-' + b, { v: 1 }); FT.put('done', 'snd-y', { v: 1 }); LESSONS[1].vocab.slice(0, 6).forEach(w => FT.review(FT.wkey(w), 3)); FT.addErr('je suis content de te voire', 'je suis content de te voir', 'spelling'); });
    for (const j of jobs.filter((_, i) => i % 4 === w).flatMap(j => j.endsWith('-learn') ? [j, j, j] : [j])) {
      const r = await p.evaluate(async j => {
        const out = { types: {}, wide: [], steps: 0 }, id = j.slice(5), les = j.endsWith('-learn') && FT.lesson(id.slice(0, -6)), was = les && !FT.S.done[id] ? FT.part(les) : 0, $ = s => document.querySelector(s), ck = s => { const e = $(s); if (!e) throw Error(j + ' has no ' + s); e.click(); };
        const btn = document.createElement('button'); btn.dataset.a = 'task'; btn.dataset.v = j; document.body.append(btn); btn.click(); btn.remove();
        if (!FT.player.p) { return j === 'fix' || j.startsWith('sound:') ? out : { ...out, err: j + ' did not start' }; }
        while (FT.player.p && !FT.player.p.over && out.steps++ < 150) {
          const P = FT.player.p, ex = P.list[P.i], wrong = Math.random() < .2 && !ex.again; out.types[ex.t] = 1;
          for (const e of document.querySelectorAll('#pbody *')) if (e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('svg')) { out.wide.push(ex.t + ' ' + (e.className || e.tagName) + ' ' + e.textContent.slice(0, 40)); break; }
          const type = t => { const a = $('#ans'); a.value = t; a.dispatchEvent(new Event('input', { bubbles: true })); };
          if (ex.t === 'pick' || ex.o) document.querySelectorAll('[data-a=pick]')[wrong ? ((ex.t === 'gap' ? ex.oi : ex.a) + 1) % ex.o.length : ex.t === 'gap' ? ex.oi : ex.a].click();
          else if (ex.t === 'ear') { document.querySelectorAll('[data-a=pick]')[wrong ? 1 - ex.a : ex.a].click(); }
          else if (ex.t === 'tiles') { const left = ex.bank.map((x, i) => [x, i]), t = FT.wordsOf(ex.fr); if (wrong) t.reverse(); for (const x of t) ck(`.bank [data-v="${left.splice(left.findIndex(q => q[0] === x), 1)[0][1]}"]`); }
          else if (ex.t === 'pairs') { for (const i of ex.l) { ck(`[data-a=pl][data-v="${i}"]`); ck(`[data-a=pr][data-v="${i}"]`); } continue; }
          else if (ex.t === 'gap') type(wrong ? 'zut' : ex.a.split('|')[0]); else if (ex.t === 'dict') type(wrong ? 'zut' : ex.fr); else if (ex.t === 'type') type(wrong ? 'zut' : FT.plain(ex.w[0])); else if (ex.t === 'num') type(wrong ? '3' + ex.n % 10 : String(ex.n));
          else if (ex.t === 'say') { ck('[data-a=skip]'); continue; } else if (ex.t === 'open') { type('Bonjour, je suis là.'); if (!wrong) { ck('#go'); if (!$('.model')) throw Error(j + ' shows no model answer'); if (Math.random() < .5) ck('[data-a=self]'); } else { ck('[data-a=model]'); ck('[data-a=self]'); } }
          if ($('#go').disabled) throw Error(j + ' stuck on ' + JSON.stringify(ex).slice(0, 200)); ck('#go');
          if (!FT.X[ex.t].free) { if (FT.player.p.res && FT.player.p.res.ok === wrong && !(ex.t === 'num')) throw Error(j + ' marked wrongly ' + JSON.stringify(ex).slice(0, 250)); if (FT.player.p.res) ck('#go'); }
        }
        if (!FT.player.p?.over) out.err = j + ' did not finish'; if (j.startsWith('stop') && !FT.S.done[was && was < FT.parts(les) ? id + '.' + was : id]?.v) out.err = j + ' not saved'; ck('[data-a=leave]'); return out;
      }, j).catch(e => ({ err: e.message.split('\n')[0], types: {}, wide: [] }));
      if (r.err) { bad.push(r.err); await p.evaluate(() => FT.leave()); } bad.push(...r.wide); Object.assign(seen, r.types);
    }
  }));
  await b.close(); console.log(jobs.length, 'sessions; screens seen:', Object.keys(seen).sort().join(' ')); console.log(bad.length ? [...new Set(bad)].slice(0, 40) : 'no problems'); process.exit(bad.length ? 1 : 0);
})();
