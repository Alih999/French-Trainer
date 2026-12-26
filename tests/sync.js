// Saving progress to the private journal, against a pretend GitHub. Run: node tests/sync.js http://localhost:8011/
const { chromium } = require('playwright'), assert = require('node:assert'), url = process.argv[2] || 'http://localhost:8011/';
(async () => {
  const b = await chromium.launch(), bad = [], hub = { file: null, n: 0, puts: 0, fail: 0, dead: false, race: null }, cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
  const GOOD = 'github_pat_' + 'g'.repeat(30), WIDE = 'github_pat_' + 'w'.repeat(30), OTHER = 'github_pat_' + 'o'.repeat(30), READ = 'github_pat_' + 'r'.repeat(30);
  const open = async () => {
    const c = await b.newContext({ viewport: { width: 360, height: 740 } }); await c.route('https://api.github.com/**', r => {
      const q = r.request(), path = new URL(q.url()).pathname, key = (q.headers().authorization || '').slice(7), out = (status, json = {}) => r.fulfill({ status, headers: cors, json });
      if (q.method() === 'OPTIONS') return out(204); if (hub.dead || ![GOOD, WIDE, OTHER, READ].includes(key)) return out(401);
      if (path === '/user/repos') return out(200, [{ full_name: 'Alih999/French-Journal' }, { full_name: 'Alih999/Secret' }]);
      if (path.startsWith('/repos/Alih999/Secret')) return out(key === WIDE ? 200 : 404); if (key === OTHER) return out(404);
      if (path === '/repos/Alih999/French-Journal') return out(200);
      assert.equal(path, '/repos/Alih999/French-Journal/contents/progress/app.json');
      if (q.method() === 'GET') return hub.file ? out(200, { sha: 's' + hub.n, content: hub.file }) : out(404);
      if (key === READ) return out(403); const j = q.postDataJSON(); if (hub.race) { hub.file = hub.race; hub.race = null; hub.n++; }
      if (hub.file && j.sha !== 's' + hub.n) return out(409); hub.file = j.content; hub.n++; hub.puts++; return out(200);
    });
    const p = await c.newPage(); p.on('pageerror', e => bad.push(e.message)); await p.goto(url); return p;
  };
  const read = () => JSON.parse(Buffer.from(hub.file, 'base64').toString()), me = async p => { await p.click('#nav [data-v=me]'); }, join = async (p, k) => { await p.fill('#ghk', k); await p.click('[data-a=syncon]'); await p.waitForTimeout(350); return p.evaluate(() => [FT.sync.on, document.querySelector('#syn')?.textContent]); };
  const p = await open(); await me(p); assert.match(await p.getAttribute('a[href*=personal-access]', 'href'), /contents=write/);
  for (const [k, say] of [['hello', 'right kind'], ['github_pat_' + 'x'.repeat(30), 'does not know'], [OTHER, 'does not open'], [WIDE, 'too much'], [READ, 'may not write']]) { const [on, t] = await join(p, k); assert.equal(on, false, say); assert.ok(t.includes(say), t); }
  await p.evaluate(() => { FT.put('done', 'd1-learn', { v: 1, p: 88 }); FT.xp('L', 12); }); const [on, t] = await join(p, GOOD); assert.ok(on); assert.match(t, /Last saved/);
  assert.equal(read().data.done['d1-learn'].p, 88); assert.ok(read().report.join('\n').includes('Level')); assert.ok(!Buffer.from(hub.file, 'base64').toString().includes('github_pat_'), 'the key is never saved online');
  const n = hub.puts; await p.evaluate(() => FT.sync.now()); assert.equal(hub.puts, n, 'nothing new, nothing written');
  // a second phone gets it, adds to it, and the first one gets that back
  const q = await open(); await me(q); await join(q, GOOD); assert.equal(await q.evaluate(() => FT.S.done['d1-learn'].p), 88);
  await q.evaluate(async () => { FT.put('done', 'd2-read', { v: 1, p: 70 }); await FT.sync.now(); }); await p.reload(); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => FT.S.done['d2-read'].p), 70);
  // two writes at the same moment: both are kept
  const o = read(); o.data.done['d3-read'] = { v: 1, p: 61, t: 9 }; hub.race = Buffer.from(JSON.stringify(o)).toString('base64');
  await p.evaluate(async () => { FT.put('done', 'd4-read', { v: 1, p: 62 }); await FT.sync.now(); }); assert.equal(read().data.done['d3-read'].p, 61); assert.equal(read().data.done['d4-read'].p, 62);
  // no signal: it waits, then goes by itself
  await p.context().setOffline(true); await p.evaluate(async () => { FT.put('done', 'd5-read', { v: 1, p: 63 }); await FT.sync.now(); }); assert.ok(!read().data.done['d5-read']); await p.context().setOffline(false); await p.waitForTimeout(500); assert.equal(read().data.done['d5-read']?.p, 63);
  // leaving a session saves at once
  await p.evaluate(() => { FT.start('num', 1, FT.numbers(1), { title: 'Numbers', k: 'L' }); FT.xp('L', 7); FT.leave(); }); await p.waitForTimeout(400); assert.equal(Object.values(read().data.days).at(-1).x.L, 19);
  // the key stops working: the app says so and keeps everything
  hub.dead = true; await p.evaluate(() => FT.sync.now()); await p.click('#nav [data-v=today]'); assert.match(await p.textContent('.note.bad'), /key does not work/); assert.equal(await p.evaluate(() => FT.S.done['d5-read'].p), 63);
  await me(p); await p.click('[data-a=syncoff]'); assert.equal(await p.evaluate(() => localStorage.getItem('frtrainer-key')), null);
  await b.close(); console.log(bad.length ? bad : 'sync checks passed'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
