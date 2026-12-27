// Speaking: turn speech into text (Claude's dictation online, Chrome's recogniser in the phone app), compare it, record it.
{
const { bare } = FT;
const inClaude = !!window.claude?.use, Rec = !inClaude && (window.SpeechRecognition || window.webkitSpeechRecognition);
let dic = null, job = null;
const finish = why => { const j = job; if (!j) return; job = null; clearTimeout(j.z); j.end(j.text.trim(), why, j.alts); };
const setDictation = d => {
  dic = d; if (!d) return;
  d.onFinal(({ text }) => { if (job) { job.text += ' ' + text; job.live?.(job.text.trim()); } });
  d.onPartial(({ text }) => job?.live?.((job.text + ' ' + text).trim()));
  d.onState(({ state, reason }) => { if (state !== 'listening' && job?.on) finish(reason); else if (state === 'listening' && job) job.on = 1; });
};
// Android gives the same words again and again, each time a little longer: keep the longest, not all of them.
const join = (a, b) => { a = a.trim(); b = b.trim(); const x = bare(a), y = bare(b); return !x || y.startsWith(x) ? b || a : !y || x.endsWith(y) || x.startsWith(y) ? a : a + ' ' + b; };
// How the microphone did, for the report: words heard, silence, no internet, not allowed.
const tally = (text, why) => { const v = String(FT.setting('mic', '0 0 0 0')).split(' ').map(n => +n || 0); v[text ? 0 : why === 'offline' ? 2 : why === 'denied' ? 3 : 1]++; FT.put('set', 'mic', { v: v.join(' ') }); };
// listen({live, end, max}): end gets (text, why, other ways to hear it). Calling hush() ends early.
const listen = o => {
  if (job) { hush(); return; }
  FT.stop(); FT.track.pause(); const j = job = { text: '', ...o };
  j.z = setTimeout(hush, o.max || 12000);
  if (dic) { dic.start().then(() => { j.on = 1; }).catch(e => finish(e?.code === 'not_granted' ? 'denied' : 'error')); return; }
  if (!Rec) return finish('none');
  j.end = (t, w, a) => { tally(t, w); o.end(t, w, a); };
  const go = () => {
    const r = j.r = new Rec(), from = j.text; let part = ''; r.lang = 'fr-FR'; r.interimResults = true; r.continuous = !!o.long; r.maxAlternatives = 5; j.err = '';
    // Words that are not final yet count too: Android sometimes stops before it calls them final.
    r.onresult = e => { if (job !== j) return; const all = [...e.results]; part = all.reduce((a, x) => join(a, x[0].transcript), ''); j.text = (from + ' ' + part).trim(); j.alts = all.length === 1 && !from ? [...all[0]].map(y => y.transcript.trim()).filter(Boolean) : []; o.live?.(j.text); };
    r.onerror = e => { j.err = /not-allowed|service/.test(e.error) ? 'denied' : e.error === 'network' ? 'offline' : /language/.test(e.error) ? 'lang' : e.error; };
    r.onend = () => {
      if (job !== j) return; const fatal = /denied|offline|lang|audio-capture/.test(j.err);
      // It gives up after a short silence. Listen once more, or go on after a pause in a long answer.
      if (!j.stop && !fatal && (part ? o.long : !j.text && !j.again)) { if (!part) j.again = 1; return setTimeout(() => { if (job === j && !j.stop) go(); else if (job === j) finish('stopped'); }, 150); }
      finish(j.err || 'stopped');
    };
    try { r.start(); } catch { finish('error'); }
  };
  go();
};
const hush = () => { const j = job; if (!j) return; j.stop = 1; clearTimeout(j.z); if (j.r) { try { j.r.stop(); } catch {} setTimeout(() => job === j && finish('stopped'), 1500); } else if (dic) dic.stop().catch(() => {}).then(() => setTimeout(() => job === j && finish('stopped'), 300)); else finish('stopped'); };
// The heard version that fits the sentence best.
const nearest = (target, heard, alts) => [heard, ...(alts || [])].reduce((a, b) => compare(target, b).pc > compare(target, a).pc ? b : a);
// How loud the microphone is, 0 to 100, for a few seconds. No sound is kept.
const loud = async (ms, on) => {
  FT.stop(); FT.track.pause(); let st, ac;
  try {
    st = await navigator.mediaDevices.getUserMedia({ audio: true }); ac = new AudioContext(); await ac.resume(); const an = ac.createAnalyser(), b = new Float32Array(an.fftSize = 2048); ac.createMediaStreamSource(st).connect(an);
    let top = 0; for (const t = Date.now(); Date.now() - t < ms;) { await new Promise(r => setTimeout(r, 60)); an.getFloatTimeDomainData(b); const v = Math.min(100, Math.round(Math.sqrt(b.reduce((a, x) => a + x * x, 0) / b.length) * 500)); top = Math.max(top, v); on(v); }
    return top;
  } catch { return -1; } finally { st?.getTracks().forEach(x => x.stop()); ac?.close().catch(() => {}); }
};

// Two spellings that sound alike in French count as the same word: parle / parles / parlent.
const SMALL = { est: 'e', es: 'e', et: 'e', ai: 'e', ont: 'on', sont: 'son', vont: 'von', font: 'fon' };
const sound = w => {
  w = bare(w).replace(/[^a-z0-9]/g, ''); if (SMALL[w]) return SMALL[w]; if (w.length < 3) return w;
  return w.replace(/ent$/, m => w.length > 5 ? '' : m).replace(/(ez|er|ee?s?|et|ais|ait|ai)$/, m => /^(e|es)$/.test(m) ? '' : 'e').replace(/eau|au/g, 'o').replace(/ai|ei/g, 'e').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/y/g, 'i').replace(/h/g, '').replace(/(.)\1/g, '$1').replace(/[sxtdpz]+$/, '');
};
const DIG = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30 };
const parts = t => bare(t).split(/[\s'’-]+/).filter(x => /[a-z0-9]/.test(x)).map(x => DIG[x] !== undefined ? String(DIG[x]) : x);
const compare = (target, heard) => {
  const pool = parts(heard).map(sound), words = target.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w));
  const res = words.map(w => { const ps = parts(w).map(sound); let ok = true; for (const p of ps) { const i = pool.indexOf(p); if (i < 0) ok = false; else pool.splice(i, 1); } return [w, ok]; });
  return { res, pc: Math.round(res.filter(r => r[1]).length / Math.max(1, res.length) * 100) };
};

// Record and play back, side by side with the model. Works in the phone app.
let mr = null;
const canRecord = !inClaude && !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;
const record = async (on, end) => {
  if (mr) { mr.stop(); return; }
  FT.stop(); FT.track.pause();
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true }), c = []; mr = new MediaRecorder(st);
    mr.ondataavailable = e => c.push(e.data);
    mr.onstop = () => { const t = mr.mimeType; mr = null; st.getTracks().forEach(x => x.stop()); end(new Blob(c, { type: t })); };
    mr.start(); on(); setTimeout(() => mr?.state === 'recording' && mr.stop(), 12000);
  } catch { mr = null; end(null); }
};
FT.add({ setDictation, listen, hush, compare, nearest, loud, record, canRecord, inClaude, get canHear() { return !!(dic || Rec); }, get listening() { return !!job; }, get recording() { return !!mr; } });
}
