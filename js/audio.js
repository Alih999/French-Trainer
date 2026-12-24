// Sound: recorded clips first (they work offline), then Claude's voice, then the phone's own French voice.
{
const { key, setting } = FT, wait = ms => new Promise(r => setTimeout(r, ms));
let tts = null, turn = 0, endClip = null;
const el = new Audio(), packs = {}, where = {};
// VOX lists each pack as [key, bytes] pairs in file order, so offsets are running sums.
for (const p in VOX) { let o = 0; for (const [k, n] of VOX[p]) { if (!where[k]) where[k] = [p, o, n]; o += n; } }
const pack = p => packs[p] ||= fetch('voice/' + p + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });
const has = (t, v) => !!where[(v === 2 ? '2|' : '') + key(t)] || !!where[key(t)];
const clip = async k => { const w = where[k]; if (!w) return null; try { const b = await pack(w[0]); return new Blob([b.slice(w[1], w[1] + w[2])], { type: 'audio/mpeg' }); } catch { return null; } };
const file = (blob, rate) => new Promise(r => {
  endClip?.(false); const url = URL.createObjectURL(blob);
  const fin = ok => { if (endClip !== fin) return; endClip = null; el.onended = el.onerror = null; URL.revokeObjectURL(url); r(ok); };
  endClip = fin; el.onended = () => fin(true); el.onerror = () => fin(false);
  el.src = url; el.defaultPlaybackRate = el.playbackRate = rate; el.preservesPitch = true; el.play().catch(() => fin(false));
});
const synth = (t, l, rate) => new Promise(r => {
  if (!window.speechSynthesis) return r(false);
  const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(x => x.lang.replace('_', '-').toLowerCase().startsWith(l));
  u.lang = l === 'fr' ? 'fr-FR' : 'en-US'; const best = v.find(x => /natural|enhanced|premium/i.test(x.name)) || v.find(x => x.localService) || v[0]; if (best) u.voice = best; u.rate = rate;
  const z = setTimeout(() => r(false), 5000 + t.length * 220); window.__u = u;
  u.onend = () => { clearTimeout(z); r(true); }; u.onerror = () => { clearTimeout(z); r(false); }; speechSynthesis.speak(u);
});
const claude = async (t, l, v, rate) => {
  if (!tts) return null;
  try { await tts.speak(t.slice(0, 1900), { language: l, rate: Math.min(1.5, Math.max(.7, rate)), voice: v === 2 ? 'rounded' : 'airy' }); return true; }
  catch (e) { if (/stop|replac|abort/.test(e?.code || '')) return false; if (e?.code === 'not_granted') tts = null; return null; }
};
const speed = () => +setting('speed', 1);
const one = async (t, o = {}) => {
  const l = o.l || 'fr', rate = (o.rate || 1) * (l === 'fr' ? speed() : 1), mode = setting('voice', 'auto'), me = turn;
  if (mode === 'claude' && !o.rec) { const r = await claude(t, l, o.v, rate); if (r !== null) return r; }
  if (mode === 'phone' && !o.rec) return synth(t, l, rate);
  if (l === 'fr') { const b = await clip((o.v === 2 ? '2|' : '') + key(t)) || (o.v === 2 ? await clip(key(t)) : null); if (me !== turn) return false; if (b) return file(b, rate); }
  const r = await claude(t, l, o.v, rate); if (r !== null) return r;
  return me === turn ? synth(t, l, rate) : false;
};
const stop = () => { turn++; el.pause(); endClip?.(false); try { tts?.stop()?.catch?.(() => {}); } catch {} window.speechSynthesis?.cancel(); document.querySelectorAll('.playing').forEach(x => x.classList.remove('playing')); };
const say = (t, o) => { stop(); FT.track?.pause(); return one(t, o); };
// items: [text, options, pause after in ms]
const list = async (items, on) => {
  stop(); const me = turn; let ok = true;
  for (let i = 0; i < items.length; i++) { if (me !== turn) return false; const [t, o, gap] = items[i]; on?.(i); ok = await one(t, o) && ok; if (me !== turn) return false; await wait(gap ?? 350); }
  if (me === turn) on?.(-1); return ok;
};
const spell = w => { const it = [...w.normalize('NFC')].filter(c => where['L|' + c.toLowerCase()]).map(c => ['L|' + c.toLowerCase(), {}, 90]); const me0 = w; stop(); const me = turn; (async () => { for (const [k] of it) { if (me !== turn) return; const b = await clip(k); if (b && me === turn) await file(b, 1); } if (me === turn) one(me0, {}); })(); };
const number = (n, rate) => { stop(); const me = turn; return clip('n|' + n).then(b => me !== turn ? false : b ? file(b, rate || speed()) : synth(String(n), 'fr', 1)); };
let ac; const ding = ok => { if (setting('fx', 1) === 0) return; try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.connect(g); g.connect(ac.destination); o.type = 'triangle'; o.frequency.setValueAtTime(ok ? 620 : 210, t); if (ok) o.frequency.setValueAtTime(930, t + .09); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); o.start(t); o.stop(t + .33); } catch {} };
FT.add({ say, stop, playList: list, spell, sayNumber: number, ding, hasClip: has, warm: p => { if (VOX[p]) pack(p).catch(() => {}); }, wait, playBlob: file, setTts: x => { tts = x; }, get tts() { return tts; } });

/* ---------- long tracks: audio lessons and the learner's own textbook audio ---------- */
const track = new Audio(); track.preload = 'none';
const T = { q: [], i: -1, url: null, on: null };
const load = async (i, go) => {
  const x = T.q[i]; if (!x) return; T.i = i; if (T.url) { URL.revokeObjectURL(T.url); T.url = null; }
  let src = x.src; if (!src) { const b = await x.blob(); if (!b) { x.bad = 1; T.on?.(); return; } src = T.url = URL.createObjectURL(b); }
  if (T.i !== i) return; track.src = src; track.playbackRate = speed(); if (go) { stop(); track.play().catch(() => {}); }
  if ('mediaSession' in navigator) try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: x.title, artist: 'French trainer', album: x.sub || '' });
    const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} };
    h('play', () => track.play()); h('pause', () => track.pause()); h('nexttrack', () => load(T.i + 1, 1)); h('previoustrack', () => load(T.i - 1, 1));
    h('seekbackward', () => { track.currentTime = Math.max(0, track.currentTime - 10); }); h('seekforward', () => { track.currentTime += 10; });
  } catch {}
  T.on?.();
};
let heard = 0, last = 0;
track.addEventListener('timeupdate', () => { const n = track.currentTime, d = n - last; last = n; if (d > 0 && d < 2) heard += d; if (heard >= 60) { heard -= 60; FT.xp('L', 3); FT.touch({ m: (FT.day().m || 0) + 1 }); } T.on?.(1); });
['play', 'pause', 'loadedmetadata', 'error'].forEach(e => track.addEventListener(e, () => T.on?.()));
track.addEventListener('ended', () => { const x = T.q[T.i]; if (x?.fin) FT.finish?.(x.fin); if (setting('twice', 0) && !T.again) { T.again = 1; track.currentTime = 0; track.play().catch(() => {}); return; } T.again = 0; load(T.i + 1, 1); });
FT.add({ track, T, loadTrack: load, queue: (q, i = 0, go) => { T.q = q; return load(i, go); } });

/* ---------- textbook audio, kept in this browser only and never uploaded ---------- */
const box = (() => { let p; const open = () => p ||= new Promise((r, j) => { try { const q = indexedDB.open('frbook', 1); q.onupgradeneeded = () => q.result.createObjectStore('t'); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); } catch (e) { j(e); } });
  const tx = async (m, f) => { const d = await open(); return new Promise((r, j) => { const t = d.transaction('t', m), q = f(t.objectStore('t')); t.oncomplete = () => r(q?.result); t.onerror = t.onabort = () => j(t.error); }); };
  return { put: (k, v) => tx('readwrite', s => s.put(v, k)), get: k => tx('readonly', s => s.get(k)), keys: () => tx('readonly', s => s.getAllKeys()), clear: () => tx('readwrite', s => s.clear()) }; })();
const B = { names: [], mem: {}, msg: '' };
const info = n => { let m = /(\d+)_Edito/i.exec(n); if (m) return { g: 0, i: +m[1], t: 'Book, track ' + (+m[1]) }; m = /piste_?(\d+)/i.exec(n); if (m) return { g: 1, i: +m[1], t: 'Workbook, track ' + (+m[1]) }; return { g: 2, i: 0, t: n.replace(/\.\w+$/, '') }; };
const sort = a => [...new Set(a)].sort((x, y) => { const p = info(x), q = info(y); return p.g - q.g || p.i - q.i || x.localeCompare(y); });
const bookQueue = () => B.names.map(n => ({ title: info(n).t, sub: 'Édito A1', name: n, blob: async () => B.mem[n] || box.get(n).catch(() => null) }));
const addBook = async (files, tell) => {
  const a = [...files].filter(f => /\.(mp3|m4a|wav|ogg)$/i.test(f.name)); if (!a.length) { B.msg = 'Those are not audio files. Choose the MP3 files from the Édito folder.'; return; }
  let n = 0, mem = 0; for (const f of a) { tell(`Saving ${++n} of ${a.length}`); try { await box.put(f.name, f); } catch { B.mem[f.name] = f; mem++; } B.names.push(f.name); }
  B.names = sort(B.names); B.msg = mem ? `${a.length} tracks added for this visit only, because this browser cannot store them.` : `${a.length} tracks saved on this device.`;
};
box.keys().then(k => { B.names = sort([...B.names, ...(k || [])]); FT.refresh?.('listen'); }).catch(() => {});
FT.add({ book: B, bookQueue, addBook, clearBook: async () => { track.pause(); T.q = []; T.i = -1; try { await box.clear(); } catch {} B.names = []; B.mem = {}; B.msg = 'Textbook audio removed from this device.'; }, bookTrack: n => B.names.find(x => { const i = info(x); return i.g === 0 && i.i === n; }) });
}
