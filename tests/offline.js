// Installs the phone app, saves the audio, cuts the network and uses it. Run after tools/build-pwa.js: node tests/offline.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../pwa'), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': type[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(8022);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext({ viewport: { width: 360, height: 740 } }), p = await c.newPage(), bad = []; p.on('pageerror', e => bad.push(e.message));
  await p.goto('http://localhost:8022/'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.evaluate(() => { FT.U.v = 'listen'; FT.draw(1); }); await p.waitForFunction(() => !FT.offline.busy); await p.click('[data-a=offline]'); await p.waitForFunction(() => /All audio is saved/.test(FT.offline.text), null, { timeout: 60000 });
  await c.setOffline(true); srv.close(); srv.closeAllConnections(); await p.reload(); await p.waitForFunction(() => window.FT?.draw);
  assert.ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('700 20px Lexend'))), 'fonts');
  assert.equal(await p.evaluate(() => FT.say(LESSONS[23].dlg[0][1])), true, 'a sentence of lesson 24 plays offline'); assert.equal(await p.evaluate(() => FT.sayNumber(77)), true, 'a number plays offline');
  await p.evaluate(() => { FT.U.v = 'listen'; FT.draw(1); document.querySelector('[data-a=track][data-v=d9]').click(); }); await p.waitForFunction(() => FT.track.currentTime > .5, null, { timeout: 15000 });
  await p.evaluate(() => { FT.track.currentTime = 100; }); await p.waitForFunction(() => FT.track.currentTime > 100.3, null, { timeout: 15000 }); console.log('track', await p.evaluate(() => Math.round(FT.track.duration)), 'seconds, moves to 1:40 offline');
  await p.click('#nav [data-v=today]'); await p.click('.start'); await p.waitForTimeout(300); await b.close(); console.log(bad.length ? bad : 'offline checks passed'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 600)); process.exit(1); });
