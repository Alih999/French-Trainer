// The controls: where you are, what every button does, and keeping copies of your progress in step.
{
const { E, V, icon, setting, put } = FT, $ = s => document.querySelector(s), root = document.documentElement;
const HOME = 'https://alih999.github.io/French-Trainer/';
const U = FT.U = { v: 'today', arg: '', place: '', plans: {}, mode: '', scene: '', chat: [], busy: 0, live: '', err: '', draft: '', find: '', exam: 0 };
const TABS = [['today', 'Today'], ['learn', 'Learn'], ['practise', 'Practise'], ['tutor', 'Tutor'], ['me', 'Me']];
const PARENT = { lesson: 'learn', book: 'learn', sounds: 'practise', words: 'practise', listen: 'practise', exam: 'practise', rules: 'learn', memory: 'learn' };

/* ---------- drawing ---------- */
const draw = top => {
  const tab = PARENT[U.v] || U.v, y = scrollY;
  $('#nav').innerHTML = `<b class="logo">French trainer</b>${TABS.map(([k, t]) => `<button data-a="go" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${t}</span></button>`).join('')}`;
  $('#v').innerHTML = V[U.v](U.arg); document.body.dataset.v = U.v;
  if (top) scrollTo(0, 0); else scrollTo(0, y);
  mini(); if (U.v === 'listen') tick(); if (U.v === 'tutor' && U.chat.length) toEnd();
};
const refresh = v => { if (U.v === v && $('#player').hidden) draw(); };
const go = (v, back) => { const [a, ...b] = v.split(':'); if (!V[a]) return; if (a === 'tutor' && U.v === 'tutor') { U.mode === 'role' && U.scene ? U.scene = '' : U.mode = ''; U.chat = []; U.err = ''; } else if (U.v === 'tutor' && a !== 'tutor') FT.hush(); U.v = a; U.arg = b.join(':'); if (!back && !FT.inClaude) try { history.pushState({ v }, ''); } catch {} draw(1); };
// The phone's back button leaves a session first, then goes back a screen.
addEventListener('popstate', e => { $('#pop').hidden = true; if (!$('#player').hidden) return FT.leave(); go(e.state?.v || 'today', 1); });
const toast = t => { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(toast.z); toast.z = setTimeout(() => { x.hidden = true; }, 3500); };
const theme = () => { const t = setting('theme', 'auto'); if (t === 'auto') { if (theme.set) { theme.was ? root.dataset.theme = theme.was : delete root.dataset.theme; theme.set = 0; } } else { if (!theme.set) theme.was = root.dataset.theme; root.dataset.theme = t; theme.set = 1; } };

/* ---------- starting work ---------- */
// So that the phone's back button leaves the session, not the app.
const trail = () => { if (!FT.inClaude) try { history.pushState({ v: U.v + (U.arg ? ':' + U.arg : '') }, ''); } catch {} };
// A task that was left in the middle goes on from there, unless a fresh start is asked for.
const run = (v, fresh) => {
  const [a, ...r] = v.split(':'), arg = r.join(':'), p = FT.plan().find(t => t.id === v), id = p ? v : '';
  if (a === 'track') { playTrack(arg, v); return go('listen'); }
  if (a === 'mode') { openMode(arg); return go('tutor'); }
  const o = { id }, open = !$('#player').hidden; let ok = !fresh && !(a === 'last' && FT.dayNo(new Date(FT.savedSession(v)?.t1 || 0)) !== FT.dayNo()) && FT.resume(v, id);
  if (ok) { if (!open) trail(); return; }
  if (a === 'stop') { const i = arg.lastIndexOf('-'), l = FT.lesson(arg.slice(0, i)), s = FT.STEPS.find(x => x[0] === arg.slice(i + 1)); if (l && s) {
      const of = FT.parts(l), n = s[0] === 'learn' && !FT.done(l, 'learn') ? FT.part(l) : 0;
      ok = FT.start('stop', arg, n ? FT.BUILD.learn(l, n) : FT.BUILD[s[0] === 'learn' ? 'again' : s[0]](l), { ...o, title: s[1] + ': ' + l.title + (n && of > 1 ? `, part ${n} of ${of}` : ''), k: s[2], ...(n && n < of ? { part: n } : {}) });
    } }
  if (a === 'base') { const b = BASICS.find(x => x.id === arg); if (b) ok = FT.start('base', arg, FT.base(arg), { ...o, title: b.t, k: 'R' }); }
  if (a === 'rules') ok = FT.start('rules', '', FT.rulesFor(), { ...o, title: 'Rule review', k: 'R' });
  if (a === 'verbs') ok = FT.start('verbs', '', FT.verbsFor(), { ...o, title: 'Verbs from memory', k: 'W' });
  if (a === 'sounds') ok = FT.start('sounds', '', FT.soundsFor(), { ...o, title: 'Sound review', k: 'S' });
  if (a === 'last') ok = FT.start('last', '', FT.lastLook(), { id: 'last', title: 'Today’s words, one last look', k: 'W' });
  if (a === 'words') ok = FT.start('words', '', FT.wordsFor(), { ...o, title: 'Word review', k: 'R' });
  // A tired day: the most useful five minutes, whatever is waiting.
  if (a === 'low') { if (FT.due().length) ok = FT.start('words', '', FT.wordsFor(6), { ...o, title: 'Word review', k: 'R' }); else { const b = FT.nextBase(); return run(FT.rulesDue().length ? 'rules' : b ? 'base:' + b.id : 'ear', fresh); } }
  if (a === 'num') { const n = +setting('nums', 1); ok = FT.start('num', n, FT.numbers(n), { ...o, title: 'Numbers by ear', k: 'L' }); }
  if (a === 'ear') ok = FT.start('ear', arg, FT.ear(arg, 10), { ...o, title: 'Ear training', k: 'L' });
  if (a === 'sound') { const x = SOUNDS.find(s => s.id === arg); if (x) ok = FT.start('sound', arg, FT.sound(arg), { ...o, title: 'Sound: ' + x.sp, k: 'S' }); }
  if (a === 'fix') ok = FT.start('fix', '', FT.fixes(), { ...o, title: 'My mistakes', k: 'W' });
  if (a === 'test') ok = FT.start('test', '', FT.checkpoint(), { ...o, title: 'Checkpoint', k: 'R' });
  if (ok && !open) trail();
  if (!ok) toast('Nothing to practise here yet.');
};
const tracks = fin => [{ id: 'sounds', title: 'The French sounds', sub: 'Sounds', src: 'bus/sounds.mp3' }, ...LESSONS.map((l, i) => ({ id: l.id, title: l.title, sub: 'Lesson ' + (i + 1), src: `bus/${l.id}.mp3` }))].map(x => ({ ...x, fin: 'track:' + x.id === fin ? fin : '' }));
const playTrack = (id, fin) => { const q = tracks(fin || 'track:' + id); FT.queue(q, Math.max(0, q.findIndex(x => x.id === id)), 1); };

/* ---------- the audio player ---------- */
const mmss = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '';
const tick = () => { const t = FT.track, a = $('#tm'); if (!a) return; a.textContent = mmss(t.currentTime || 0); $('#tl').textContent = mmss(t.duration); const s = $('#seek'); if (document.activeElement !== s || !s.matches(':active')) s.value = t.duration ? t.currentTime / t.duration * 1000 : 0; };
const mini = () => { const x = FT.T.q[FT.T.i], m = $('#mini'); m.hidden = !x || FT.track.paused || U.v === 'listen'; document.body.classList.toggle('withmini', !m.hidden); if (!m.hidden) m.innerHTML = `<button data-a="go" data-v="listen" class="mt">${icon('L')}<span lang="fr">${E(x.title)}</span></button><button class="round sm" data-a="tplay" aria-label="Pause">${icon('pause')}</button>`; };
FT.T.on = t => { if (t) return tick(); mini(); if (U.v === 'listen' && $('#player').hidden && document.activeElement?.tagName !== 'SELECT') draw(); };

/* ---------- tutor ---------- */
const chatKey = () => U.mode + (U.scene ? '-' + U.scene : '');
const openMode = m => { if (!FT.MODES[m]) return; U.mode = m; U.scene = ''; U.err = ''; U.draft = ''; const c = FT.S.chat[m]; U.chat = c && Date.now() - c.t < 2 * 864e5 && Array.isArray(c.c) ? c.c.filter(x => x && typeof x.content === 'string') : []; };
const toEnd = () => { const x = $('#msgs')?.lastElementChild; x?.scrollIntoView({ block: 'end' }); };
const send = async (t, hide) => {
  t = t.trim(); if (!t || U.busy || !FT.ai) return;
  const c = U.chat, mode = U.mode, k = chatKey(), s = FT.MODES[mode][1]; c.push({ role: 'user', content: t, hide }); Object.assign(U, { draft: '', busy: 1, live: '', err: '' }); draw();
  try {
    const r = await FT.chat(mode, U.scene, c, x => { U.live = FT.parseReply(x).fr; const l = $('#lv'); if (l) l.textContent = U.live; });
    c.push({ role: 'assistant', content: r }); const p = FT.parseReply(r); p.fixes.forEach(f => FT.addErr(f.wrong, f.right, f.rule));
    if (!hide) { FT.xp(s, 3); FT.touch({ m: (FT.day().m || 0) + 1 }); if (mode === 'talk' && c.filter(x => x.role === 'user' && !x.hide).length === 3) FT.finish('mode:talk'); }
    put('chat', k, { c: c.slice(-20) });
    if (s === 'S' && U.chat === c && U.v === 'tutor') FT.say(p.fr.slice(0, 1800));
  } catch (e) { c.pop(); if (U.chat === c) { if (!hide) U.draft = t; U.err = FT.oops(e); } }
  U.busy = 0; U.live = ''; if (U.v === 'tutor') draw();
};
const why = w => w === 'denied' ? 'The microphone is blocked. Allow it for this page, then try again.' : w === 'offline' ? 'The phone could not reach Google, which turns speech into text. Check the internet or the VPN.' : w === 'lang' ? 'This phone has no French for speech. Add French in the settings of the Google app, under Voice.' : w === 'audio-capture' ? 'The phone gives no sound from the microphone. Another app may be using it.' : w === 'none' ? 'This browser cannot turn speech into text. Use Chrome.' : 'No words arrived. Tap, wait for the beep, then speak close to the phone. If it happens often, open Me and check the microphone.';

/* ---------- moving progress between the online and the phone version ---------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const through = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
const pack = async () => { const o = { ...FT.S }; delete o.draft; delete o.chat; const u = new TextEncoder().encode(JSON.stringify(o)); return window.CompressionStream ? 'z.' + b64(await through(u, new CompressionStream('gzip'))) : b64(u); };
const unpack = async c => { c = c.trim().replace(/^.*#sync=/, ''); const u = c.startsWith('z.') ? await through(unb(c.slice(2)), new DecompressionStream('gzip')) : unb(c), o = JSON.parse(new TextDecoder().decode(u)); if (!o || typeof o !== 'object' || !FT.GROUPS.some(g => o[g])) throw 0; return o; };
const copyText = async (t, note, fall) => { try { await navigator.clipboard.writeText(t); note.textContent = 'Copied.'; } catch { const x = $('#code') || Object.assign(document.createElement('textarea'), { className: 'field' }); if (!x.isConnected) note.after(x); x.value = t; x.focus(); x.select(); note.textContent = fall || 'Select the text in the box and copy it.'; } };
const take = async c => { FT.merge(FT.S, await unpack(c)); FT.save(); FT.flush(); theme(); };

/* ---------- saving audio for use with no signal (phone app) ---------- */
const files = [...Object.keys(VOX).map(p => 'voice/' + p + '.mp3'), ...['sounds', ...LESSONS.map(l => l.id)].map(x => 'bus/' + x + '.mp3')];
const O = FT.offline = { text: '', mb: Math.round((window.AUDIO_MB || 40)), busy: 0 };
const offText = t => { O.text = t; const x = $('#offm'); if (x) x.textContent = t; };
const saveAudio = async list => {
  if (O.busy || FT.inClaude || !('caches' in window) || location.protocol === 'file:') return; O.busy = 1;
  try {
    const c = await caches.open(window.AUDIO_CACHE || 'fr-audio'); let bad = 0;
    for (const f of list) { if (await c.match(f)) continue; offText(`Saving ${files.indexOf(f) + 1} of ${files.length}`); try { const r = await fetch(f); if (r.status !== 200) throw 0; await c.put(f, r); } catch { bad++; if (!navigator.onLine) break; } }
    const have = (await c.keys()).length;
    offText(have >= files.length ? 'All audio is saved on this phone. Everything here works with no signal.' : `${have} of ${files.length} audio files are saved.${bad ? ' Some did not download. Try again with a better connection.' : ' Tap to save the rest before a long ride.'}`);
  } catch { offText('This browser cannot save the audio.'); }
  O.busy = 0;
};
const fill = () => { const i = Math.max(0, LESSONS.findIndex(l => l.id === FT.current().id)), near = LESSONS.slice(i, i + 3).map(l => l.id), first = ['snd', 'num', 'words', 'x1-words', 'x2-rules', 'x3-verbs', ...near, ...near.map(x => 'x1-' + x)].map(x => 'voice/' + x + '.mp3').concat(['sounds', ...near].map(x => 'bus/' + x + '.mp3')), wifi = navigator.connection?.type === 'wifi' && !navigator.connection.saveData; saveAudio((wifi ? [...first, ...files.filter(f => !first.includes(f))] : first).filter(f => files.includes(f))); };

/* ---------- the word card: tap any French word ---------- */
const meaning = w => GLOSS[w] || GLOSS[w.replace(/^(?:qu|[ldjnsmtc])'/, '')] || '';
const word = (w, x) => {
  const p = $('#pop'), v = FT.vocabAll().find(q => FT.key(FT.plain(q[0])).split(/,\s*|\s+/).filter(s => !/^(un|une|le|la|les|des|du|de)$/.test(s)).join(' ') === w || FT.key(q[0]) === w), ipa = window.IPA?.[w];
  FT.say(w); p.hidden = false; p.innerHTML = `<div><b lang="fr">${E(w)}</b>${ipa ? `<span class="spelt">${E(FT.spellIpa(ipa))}</span> <span class="ipa">/${E(ipa)}/</span>` : ''}<p id="pm">${E(meaning(w) || v?.[1] || '')}</p></div><button class="round sm" data-a="say" data-v="${E(w)}" aria-label="Play">${icon('sound')}</button><button class="pill" data-a="spell" data-v="${E(w)}">Spell</button>${!v && !meaning(w) && FT.ai ? `<button class="pill" data-a="mean" data-v="${E(w)}">Meaning</button>` : ''}<button class="round sm ghost" data-a="popx" aria-label="Close">${icon('x')}</button>`;
  document.querySelectorAll('.w.on').forEach(q => q.classList.remove('on')); x?.classList.add('on');
};

/* ---------- every button ---------- */
const P = () => FT.player.p, ex = () => P()?.list[P().i], st = () => P().st, show = () => FT.player.show();
const vo = b => ({ v: b.dataset.m === '2' ? 2 : 1 });
const dlg = rate => { const e = ex(), L = e?.lines || FT.lesson(String(P()?.arg).replace(/-[a-z]+$/, ''))?.dlg; if (!L) return; FT.playList(L.map(l => [l[1], { v: MALE.has(l[0]) ? 2 : 1, rate }, 450]), i => { document.querySelectorAll('.line').forEach(x => x.classList.toggle('playing', +x.dataset.line === i)); if (i >= 0) $(`.line[data-line="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); };
const set = (k, v) => { put('set', k, { v }); theme(); draw(); };
const A = {
  go, task: v => run(v), again: v => run(v, 1), resume: v => run(v), place: v => { U.place = v; draw(); }, more: () => { FT.morePlan(); draw(1); },
  say: (v, b) => FT.say(v, vo(b)), slow: (v, b) => FT.say(v, { ...vo(b), rate: .72 }), rec1: (v, b) => FT.say(v, { ...vo(b), rec: 1 }), word: (v, b) => word(v, b), spell: v => FT.spell(v), popx: () => { $('#pop').hidden = true; },
  mean: async (v, b) => { b.disabled = true; const m = $('#pm'); m.textContent = 'Asking Claude'; try { const r = await FT.ai.json(`Give the English meaning of the French word "${v}" for a beginner, in at most 8 words. If it is a verb form, name the infinitive. Return JSON only: {"en":""}`); m.textContent = String(r?.en || '').slice(0, 120); } catch (e) { m.textContent = FT.oops(e); } },
  // in a session
  acc: v => { const a = $('#ans'); if (!a || a.disabled) return; const s = a.selectionStart ?? a.value.length; a.setRangeText(v, s, a.selectionEnd ?? s, 'end'); a.focus(); a.dispatchEvent(new Event('input', { bubbles: true })); },
  del: () => { const a = $('#ans'); if (!a || a.disabled) return; const e = a.selectionEnd ?? a.value.length, s = a.selectionStart ?? e; a.setRangeText('', s === e ? Math.max(0, s - 1) : s, e, 'end'); a.focus(); a.dispatchEvent(new Event('input', { bubbles: true })); },
  kb: () => { put('set', 'kb', { v: +setting('kb', 0) ? 0 : 1 }); document.activeElement?.blur(); show(); $('#ans')?.focus(); },
  // First the sound itself, then the words: so it is clear which of the two fails.
  miccheck: async (v, b) => {
    const m = $('#mck'), say = t => { if (m.isConnected) m.innerHTML = t; }; b.disabled = true;
    say('<p><b>1 of 2. Speak now:</b> <span lang="fr">Bonjour, ça va ?</span></p><div class="level"><i style="width:0"></i></div>'); const top = await FT.loud(4000, x => { const i = m.querySelector('.level i'); if (i) i.style.width = x + '%'; });
    if (top < 3) { say(`<p class="note bad">${top < 0 ? why('denied') : 'No sound arrives. Is a headset connected, or is another app using the microphone? Take it off or close it, then check again.'}</p>`); b.disabled = false; return; }
    say('<p><b>2 of 2. Say it again:</b> <span lang="fr">Bonjour, ça va ?</span></p><p class="live" id="mcl"></p>');
    FT.listen({ live: t => { const l = $('#mcl'); if (l) l.textContent = t; }, end: (t, w) => { b.disabled = false; say(t ? `<p class="note"><b>It works.</b> The phone heard: <span lang="fr">${E(t)}</span>${top < 12 ? ' The sound is quiet. Hold the phone closer.' : ''}</p>` : `<p class="note bad"><b>The microphone works, but the phone does not turn the sound into words.</b> ${w === 'offline' ? 'Chrome sends the sound to Google for that, and it could not reach it. Check the internet or the VPN.' : why(w)} Until then, use “Record me and compare”, or speak with Claude in the project chat.</p>`); } });
  },
  pick: v => { if (P().res) return; const e = ex(); st().pick = +v; if (e.t === 'ear') return FT.player.check(); show(); const f = (e.of || e.t === 'gap') && !e.say && FT.choice(e, +v); if (f) FT.say(f); },
  tile: v => { (st().used ||= []).push(+v); if (!ex().say) { const w = ex().bank[v]; if (FT.hasClip(w)) FT.say(w); } show(); }, untile: v => { st().used.splice(+v, 1); show(); },
  pl: v => pair('l', +v), pr: v => pair('r', +v), num: (v, b) => FT.sayNumber(+v, +b.dataset.r || 0), both: () => { const e = ex(); FT.playList(e.p.map(w => [w, { v: e.v }, 500])); },
  dlg: () => dlg(1), dlgslow: () => dlg(.75),
  hint: async () => { const e = ex(), s = st(); if (s.busy) return; s.busy = 1; show(); try { const h = await FT.hint(e.w); if (h) put('mem', FT.wkey(e.w), { v: h }); } catch (x) { toast(FT.oops(x)); } s.busy = 0; if (ex() === e) show(); },
  own: () => { st().own = 1; st().val = FT.S.mem[FT.wkey(ex().w)]?.v || ''; show(); $('#ans')?.focus(); },
  help: () => { const s = st(); s.h = (s.h ?? (ex().help || 0)) + 1; show(); }, give: () => { st().give = 1; FT.hush(); FT.player.check(); },
  saymic: () => { if (FT.listening) return FT.hush(); const e = ex(), s = st(); s.err = ''; FT.listen({ live: t => { const a = $('#ans'); if (a && ex() === e) a.value = t; }, end: (t, w, alts) => { if (ex() !== e || P().res) return; if (t) s.val = s.heard = (alts || []).find(a => FT.judge(e.w, a, a, e.v).ok) || t; else s.err = why(w); show(); } }); if (ex() === e) show(); },
  mic: () => { if (FT.listening) return FT.hush(); const e = ex(), s = st(); s.err = ''; FT.listen({ live: t => { const l = $('#live'); if (l) l.textContent = t; }, end: (t, w, alts) => { if (ex() !== e || P().res) return; if (t) { s.heard = t; s.alts = alts; FT.player.check(); } else { s.err = why(w); show(); } } }); if (ex() === e && !P().res) show(); },
  talk: () => { if (FT.listening) return FT.hush(); const e = ex(), s = st(), was = s.val && !FT.echo(e, s.val) ? s.val + ' ' : ''; s.err = ''; FT.listen({ long: 1, max: 60000, live: t => { const a = $('#ans'); if (a) a.value = was + t; }, end: (t, w) => { if (ex() !== e) return; if (t) s.val = was + t; else s.err = why(w); FT.player.keep(); show(); } }); if (ex() === e) show(); },
  rec: () => { const e = ex(); FT.record(show, async b => { if (ex() !== e) return; if (!b) { st().err = why('denied'); toast(st().err); return show(); } show(); await FT.say(e.fr); if (ex() === e) FT.playBlob(b, 1); }); },
  correct: async () => { const e = ex(), s = st(); if (!s.val?.trim()) { s.err = 'Write or say something first.'; return show(); } s.busy = 1; s.err = ''; show(); try { s.fix = await FT.correct(e.kind, (e.q ? e.q + ' ' : '') + e.task, s.val); } catch (x) { s.err = FT.oops(x); } s.busy = 0; if (ex() === e) { FT.player.keep(); show(); } },
  model: () => { const s = st(); s.model = !s.model; s.seen = 1; show(); if (s.model) $('.model')?.scrollIntoView({ block: 'center' }); }, self: v => { st().self = +v; show(); }, mv: v => { const x = SOUNDS.find(s => s.id === ex().id); FT.mouth(x.from?.m || {}); setTimeout(() => FT.moveMouth(x.m, v === 'slow' ? 2800 : 900), 250); },
  skip: () => FT.player.skip(), retry: () => { P().res = null; P().st = {}; ex().again = 1; show(); }, next: () => FT.player.next(), quit: () => FT.leave(), leave: () => FT.leave(),
  // audio
  track: v => { playTrack(v); draw(1); }, tplay: () => { const t = FT.track; if (FT.T.i < 0) return playTrack(FT.current().own ? 'd1' : FT.current().id); FT.stop(); t.paused ? t.play().catch(() => {}) : t.pause(); }, tstep: v => FT.loadTrack(FT.T.i + +v, 1), tseek: v => { FT.track.currentTime = Math.max(0, FT.track.currentTime + +v); },
  speed: () => { const v = +setting('speed', 1) < 1 ? 1 : .75; FT.track.playbackRate = v; set('speed', v); }, twice: () => set('twice', setting('twice', 0) ? 0 : 1),
  bk: v => { const n = FT.bookTrack(+v); if (!n) return; const q = FT.bookQueue(); FT.queue(q, q.findIndex(x => x.name === n), 1); }, bookplay: () => FT.queue(FT.bookQueue(), +$('#bks').value, 1), bookclear: async (v, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to remove them'; return; } await FT.clearBook(); draw(); }, offline: () => saveAudio(files),
  // book
  unit: v => { put('set', 'unit', { v: +v }); draw(1); }, unitdone: () => { const u = FT.unit(); put('done', 'ed-' + u.n, { v: 1 }); const i = EDITO.indexOf(u); if (EDITO[i + 1]) put('set', 'unit', { v: EDITO[i + 1].n }); draw(1); }, edw: v => { put('done', 'edw-' + v, { v: 1 }); draw(); },
  // tutor
  mode: v => { openMode(v); if (U.v === 'tutor') { U.v = 'tutor'; draw(1); } else { U.v = 'tutor'; draw(1); } }, scene: v => { U.scene = v; const c = FT.S.chat['role-' + v]; U.chat = c && Date.now() - c.t < 2 * 864e5 && Array.isArray(c.c) ? c.c : []; draw(1); },
  begin: () => send(U.mode === 'ask' ? 'Bonjour' : 'Start, please.', 1), quick: (v, b) => send(b.textContent), send: () => send($('#msg').value), fresh: () => { U.chat = []; U.err = ''; put('chat', chatKey(), { c: [] }); draw(1); },
  vtalk: () => { if (FT.listening) return FT.hush(); const c = U.chat; U.err = ''; FT.listen({ long: 1, max: 45000, live: t => { const a = $('#msg'); if (a) a.value = t; }, end: (t, w) => { if (U.chat !== c || U.v !== 'tutor') return; if (t) send(t); else { U.err = why(w); draw(); } } }); draw(); },
  newlesson: async () => { U.busy = 1; U.err = ''; draw(); try { const id = await FT.newLesson(); U.busy = 0; go('lesson:' + id); } catch (e) { U.busy = 0; U.err = FT.oops(e); draw(); } },
  examtab: v => { U.exam = +v; draw(); },
  // me
  report: () => copyText(FT.report(), $('#rpm')), copy: async () => copyText(await pack(), $('#cm')), bridge: async () => copyText(await pack(), $('#brm')),
  syncon: async (v, b) => { const x = $('#ghk'); b.disabled = true; $('#syn').textContent = 'Checking the key'; const e = await FT.sync.connect(x.value); if (e) { $('#syn').textContent = e; b.disabled = false; } else { draw(); toast('Connected. Your progress now saves online.'); } },
  syncoff: () => { FT.sync.forget(); draw(); }, syncnow: () => FT.sync.now(1),
  link: async () => { const u = HOME + '#sync=' + await pack(); $('#lnk').innerHTML = `<p class="sub">Tap it on the phone that has the app. If you are on a computer, copy the code instead.</p><div class="rowb"><a class="btn main" target="_blank" rel="noopener" href="${E(u)}">Open the phone app with my progress</a></div>`; },
  paste: async () => { try { await take($('#code').value); draw(); $('#cm').textContent = 'Progress added.'; } catch { $('#cm').textContent = 'That code is not complete. Copy it again from the other version.'; } },
  months: v => set('months', +v), other: v => { FT.touch({ m: (FT.day().m || 0) + +v }); toast(v + ' minutes added to this week.'); draw(); }, spd: v => set('speed', +v), auto: v => set('auto', +v), fx: v => set('fx', +v), voice: v => { set('voice', v); FT.say(LESSONS[0].dlg[0][1]); }, theme: v => set('theme', v)
};
const pair = (side, v) => {
  const s = st(), e = ex(); s.bad = null; s[side] = s[side] === v ? undefined : v; if (side === 'l' && s.l !== undefined) FT.say(e.p[v][0]);
  if (s.l !== undefined && s.r !== undefined) { if (e.p[s.l][1] === e.p[s.r][1]) (s.ok ||= []).push(s.l), FT.ding(true); else { s.bad = [s.l, s.r]; FT.ding(false); } s.l = s.r = undefined; }
  if ((s.ok || []).length === e.p.length) return FT.player.check(); show();
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) { if (!e.target.closest('#pop')) $('#pop').hidden = true; return; } if (b.disabled) return; if (!b.closest('#pop') && b.dataset.a !== 'word') $('#pop').hidden = true; A[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'ans') { const p = P(); if (!p) return; p.st.val = t.value; const x = FT.X[ex().t], g = $('#go'); if (g && !p.res) g.disabled = !((x.free && !x.ready) || x.ready?.(p.st, ex())); const w = $('#wc'); if (w) w.textContent = FT.wordsOf(t.value).length; clearTimeout(P.z); P.z = setTimeout(FT.player.keep, 400); }
  if (t.id === 'find') { U.find = t.value; $('#wl').innerHTML = FT.wordList(); } if (t.id === 'msg') U.draft = t.value;
  if (t.id === 'seek' && FT.track.duration) FT.track.currentTime = t.value / 1000 * FT.track.duration;
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset.c === 'showen') { st().en = t.checked; show(); }
  if (t.id === 'bkf') { await FT.addBook(t.files, m => { $('#bkm').textContent = m; }); draw(); }
});
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox';
  if (e.key === 'Enter' && e.target.id === 'msg' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); return A.send(); }
  if ($('#player').hidden) return;
  if (e.key === 'Escape') return FT.leave();
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && (typing || !e.target.closest('button,a'))) { e.preventDefault(); const g = $('#go'); if (g ? !g.disabled : P()?.over) FT.player.next(); }
  if (!typing && /^[1-4]$/.test(e.key)) $('#player').querySelectorAll('[data-a=pick]')[e.key - 1]?.click();
});

// The session fills only what the phone keyboard leaves free, so that the main button is never under it.
const fit = () => { const w = window.visualViewport; if (!w || w.scale > 1.05) return; root.style.setProperty('--vh', Math.round(w.height) + 'px'); root.style.setProperty('--vt', Math.round(w.offsetTop) + 'px'); };
window.visualViewport?.addEventListener('resize', () => { fit(); const a = document.activeElement; if (a?.id === 'ans') a.scrollIntoView({ block: 'center' }); }); window.visualViewport?.addEventListener('scroll', fit); fit();
FT.add({ draw, refresh });
theme();
const boot = d => { if (d?.v && V[d.v]) { const { typed, ...r } = d; Object.assign(U, r, { busy: 0 }); } draw(1); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ ...U })); hot?.ready ? hot.ready(boot) : boot(hot?.data);

// A link from the online version carries progress after #sync=.
if (location.hash.startsWith('#sync=')) { const c = location.hash; try { history.replaceState({ v: 'today' }, '', location.pathname); } catch {} take(c).then(() => { draw(1); toast('Your progress is here now.'); }, () => toast('That link was not complete. Make a new one.')); }

if (FT.inClaude) {
  const soft = () => { if ($('#player').hidden) { if (!(U.v === 'tutor' && document.activeElement?.id === 'msg')) draw(); } else if (P() && !P().over && ex().t !== 'open') show(); };
  claude.use('sample').then(x => { FT.setAi(x); if (x) soft(); }).catch(() => {});
  claude.use('tts').then(x => FT.setTts(x)).catch(() => {});
  claude.use('dictation').then(x => { FT.setDictation(x); if (x) soft(); }).catch(() => {});
  claude.use('db').then(db => {
    if (!db) return; const doc = db.doc('progress/main'); let ready = false, last = '';
    const push = () => { const j = JSON.stringify(FT.S); if (!ready || j === last) return; last = j; doc.set(JSON.parse(j)).catch(() => { last = ''; }); };
    doc.onSnapshot(s => { const was = JSON.stringify(FT.S); if (s.exists) FT.merge(FT.S, JSON.parse(JSON.stringify(s.data()))); if (!s.metadata?.fromCache) ready = true; const now = JSON.stringify(FT.S); if (s.exists && !s.metadata?.fromCache) last = JSON.stringify(s.data()); if (now !== was) { FT.save(); theme(); if ($('#player').hidden && !U.busy) soft(); } else if (ready && !s.exists) push(); }, () => {});
    FT.onSave(push); addEventListener('pagehide', push);
  }).catch(() => {});
} else if (location.protocol.startsWith('http')) {
  FT.sync.start(ch => { theme(); if (ch && $('#player').hidden && !document.activeElement?.matches('input,textarea,select')) draw(); });
  if ('serviceWorker' in navigator && window.PWA) navigator.serviceWorker.register('sw.js').then(() => setTimeout(fill, 4000)).catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
}
