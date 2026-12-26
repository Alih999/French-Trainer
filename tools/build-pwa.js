// Builds the installable phone app into pwa/: the same files, plus a manifest and an offline worker. Run: node tools/build-pwa.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), out = path.join(root, 'pwa'), at = (...p) => path.join(root, ...p);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const d of ['css', 'js', 'fonts', 'voice', 'bus', 'icons']) fs.cpSync(at(d), path.join(out, d), { recursive: true });
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const all = walk(out).map(f => path.relative(out, f).split(path.sep).join('/')), hash = fs => { const h = crypto.createHash('sha1'); fs.forEach(f => h.update(f)); return h.digest('hex').slice(0, 10); };
// ADDED: packs that came later. They are left out of the cache name, so a phone keeps the audio it saved and fetches only the new files.
const audio = all.filter(f => /^(voice|bus)\//.test(f)), shell = all.filter(f => !audio.includes(f) && !/\.txt$/.test(f));
const read = f => fs.readFileSync(path.join(out, f)), ADDED = /^voice\/x\d+-/, AUDIO = 'fr-audio-' + hash(audio.filter(f => !ADDED.test(f)).map(read)), MB = audio.reduce((a, f) => a + read(f).length, 0) / 1e6;
const html = fs.readFileSync(at('index.html'), 'utf8').replace('<!--pwa-->', `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">\n<script>window.PWA = 1; window.AUDIO_CACHE = '${AUDIO}'; window.AUDIO_MB = ${MB.toFixed(1)};</script>`);
if (!html.includes('PWA = 1')) throw new Error('index.html lost its <!--pwa--> mark');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({ name: 'French trainer', short_name: 'French', description: 'French from zero to A1, on the way to NCLC 7', lang: 'en', start_url: './', scope: './', display: 'standalone', background_color: '#1b2559', theme_color: '#1b2559', icons: [192, 512].flatMap(n => ['any', 'maskable'].map(purpose => ({ src: `icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose }))) }, null, 1));
const SHELL = 'fr-app-' + hash([html, ...shell.map(read)]);
fs.writeFileSync(path.join(out, 'sw.js'), `// The app itself is saved on install. Audio is saved by the page, little by little, in its own cache.
const SHELL = '${SHELL}', AUDIO = '${AUDIO}';
const FILES = ${JSON.stringify(['./', 'manifest.webmanifest', ...shell])};
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('fr-') && x !== SHELL && x !== AUDIO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Audio players ask for byte ranges, so cut them out of the saved file.
const audio = async q => {
  const r = await (await caches.open(AUDIO)).match(q.url); if (!r) return fetch(q);
  const m = /bytes=(\\d+)-(\\d*)/.exec(q.headers.get('range') || ''); if (!m) return r;
  const b = await r.blob(), a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': \`bytes \${a}-\${z}/\${b.size}\`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' } });
};
// Saved copy first: it opens at once, with or without a signal. A new version installs in the background and is used at the next start.
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  if (q.url.endsWith('.mp3')) return e.respondWith(audio(q));
  e.respondWith(caches.open(SHELL).then(c => c.match(q, { ignoreSearch: true })).then(r => r || (q.mode === 'navigate' ? caches.match('./') : null) || fetch(q)));
});
`);
console.log(`pwa/ built: ${shell.length} app files, ${audio.length} audio files, ${MB.toFixed(1)} MB of audio`);
