// The session player: one thing per screen, instant feedback, wrong answers come back once, and it can be resumed after an interruption.
{
const { E, icon, X, SK } = FT, $ = s => document.querySelector(s), PKEY = 'frtrainer-session';
let P = null;
// Every session that was left in the middle keeps its place, under the same name as its task: "stop:d1-learn", "words", "num".
const name = p => p.kind === 'num' || !p.arg ? p.kind : p.kind + ':' + p.arg, DAY = 864e5;
const slots = () => { try { let o = JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; if (Array.isArray(o.list)) o = { [name(o)]: o }; return Object.fromEntries(Object.entries(o).filter(([, p]) => p && Array.isArray(p.list) && p.i < p.list.length && Date.now() - p.t1 < 3 * DAY && p.list.every(x => X[x.t])).sort((a, b) => b[1].t1 - a[1].t1).slice(0, 6)); } catch { return {}; } };
const put = (k, p) => { const o = slots(); delete o[k]; if (p) o[k] = p; try { localStorage.setItem(PKEY, JSON.stringify(o)); } catch {} };
const keep = () => { if (P && !P.over) put(name(P), P); };
// The place in one task, or the one left last.
const saved = v => { const o = slots(), p = v ? o[v] : Object.values(o).find(x => x.i > 0); return p && (p.i > 0 || p.res) ? p : null; };
const quiet = () => FT.setting('auto', 1) === 0;
// kind: stop, base, rules, verbs, words, last, num, ear, sound, sounds, fix, test
const start = (kind, arg, list, o = {}) => {
  if (!list.length) return false;
  FT.stop(); FT.track.pause(); P = { kind, arg, list, i: 0, st: {}, res: null, sk: {}, bad: [], words: {}, xp: 0, n: 0, t0: Date.now(), t1: Date.now(), used: 0, title: '', k: 'R', ...o };
  warm(); keep(); show(1); return true;
};
const warm = () => { if (P.kind === 'base' || P.kind === 'rules' || P.kind === 'verbs') FT.warm('x2-rules'); if (P.kind === 'rules' || P.kind === 'verbs') FT.warm('x3-verbs'); if (P.kind !== 'stop') return; const l = P.arg.split('-')[0]; FT.warm(l); if (P.arg.endsWith('-learn')) FT.warm('x1-' + l); };
// Back to the saved place. After a long break the last three new words come first.
const resume = (v, id) => {
  const p = saved(v); if (!p) return false; FT.stop(); FT.track.pause(); P = p; if (id) P.id = id;
  if (Date.now() - P.t1 > DAY / 3) P.list.splice(P.i + (P.res ? 1 : 0), 0, ...P.list.slice(0, P.i).filter(x => x.t === 'word' && !x.again).slice(-3).map(x => ({ ...x, again: 1 })));
  P.back = 1; P.t1 = Date.now(); warm(); keep(); show(1); return true;
};
const clock = () => { const n = Date.now(); P.used += Math.min(90e3, n - P.t1); P.t1 = n; };
const show = top => {
  const box = $('#player'); if (!P) { box.hidden = true; document.body.classList.remove('busy'); return; }
  if (P.over) return over();
  const ex = P.list[P.i], x = X[ex.t], r = P.res, give = typeof x.give === 'function' ? x.give(ex) : x.give, ready = r || (x.free && !x.ready) || x.ready?.(P.st, ex), k = ex.k || P.k;
  document.body.classList.add('busy'); box.hidden = false; box.dataset.k = k;
  const y = $('#pbody')?.scrollTop || 0;
  box.innerHTML = `<div class="ptop"><button class="round ghost" data-a="quit" aria-label="Leave this session">${icon('x')}</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${P.list.length}" aria-valuenow="${P.i}" aria-label="Progress"><i style="width:${(P.i + (r ? 1 : 0)) / P.list.length * 100}%"></i></div><span class="chip">${icon(k)}${SK[k]}</span></div>
<div id="pbody">${P.back ? `<p class="back"><span>You are back where you stopped.</span><button class="link" data-a="again" data-v="${E(name(P))}">Start again</button></p>` : ''}<div class="ex ex-${ex.t}">${ex.again ? '<p class="again">Once more</p>' : ''}${x.html(ex, P.st, r)}</div></div>
<div class="pfoot ${r && !r.quiet ? (r.ok ? 'yes' : 'no') : ''}" ${r ? 'role="status"' : ''}>${r && !r.quiet ? feedback(ex, r) : ''}<div class="fbtn">${!r && (x.skip || ex.t === 'say') ? `<button class="btn soft" data-a="skip">${ex.t === 'say' ? (FT.canHear && !P.st.err ? 'Can’t speak now' : 'I said it') : 'Skip'}</button>` : ''}${!r && give ? `<button class="btn soft" data-a="give">${give}</button>` : ''}${ex.t === 'say' && !r ? '' : `<button class="btn main" data-a="next" id="go" ${ready ? '' : 'disabled'}>${r ? 'Continue' : x.free ? (typeof x.go === 'function' ? x.go(P.st) : x.go) : 'Check'}</button>`}${r && !r.ok && ex.t === 'say' ? '<button class="btn soft" data-a="retry">Try again</button>' : ''}</div></div>`;
  const b = $('#pbody'); b.scrollTop = top ? 0 : y;
  if (top) { x.after?.(ex); const a = x.auto?.(ex); if (a && !quiet()) setTimeout(() => P && P.list[P.i] === ex && !P.res && FT.say(a[0], { v: a[1] }), 260); if (ex.t === 'num' && !quiet()) setTimeout(() => P && P.list[P.i] === ex && FT.sayNumber(ex.n), 260); if (/^(gap|type|dict|num)$/.test(ex.t) && !ex.o && matchMedia('(pointer:fine)').matches) $('#ans')?.focus(); }
  if (ex.t === 'sound' && !top) { const s = SOUNDS.find(q => q.id === ex.id); if (s.m) FT.mouth(s.m); }
};
const GOOD = ['Très bien !', 'Exactement !', 'Bravo !', 'Parfait !', 'C’est ça !'];
// The right French, with a button: every word in it can be tapped too.
const heard = t => `<span class="again1"><b lang="fr">${FT.fr(t)}</b><button class="round sm" data-a="say" data-v="${E(t)}" aria-label="Play the answer">${icon('sound')}</button></span>`;
const feedback = (ex, r) => {
  if (r.spoken) return `<p class="fh">${r.pc >= 90 ? 'Very clear' : r.ok ? 'Clear enough' : 'Not clear yet'}</p><p>${r.ok ? (r.pc < 100 ? 'Words in red were not understood.' : 'Every word was understood.') : 'Listen to the red words slowly, then try again.'}</p>`;
  const french = ex.t === 'num' ? '' : ex.t === 'type' ? ex.w[0] : ex.t === 'pick' ? ex.full || '' : r.full || r.answer, other = ex.t === 'num' ? r.answer : ex.t === 'pick' && !(ex.of && ex.full) ? r.answer : '';
  if (r.ok) return `<p class="fh">${r.near ? 'Nearly right' : GOOD[P.i % GOOD.length]}</p>${r.near ? `<p>${r.note || 'Watch the accents.'}</p>` : ''}${french ? heard(french) : ''}`;
  const why = ex.ru && BASICS.find(b => b.id === ex.ru).sum;
  return `<p class="fh">Not quite</p>${french ? heard(french) : ''}${r.mix ? `<p>${E(r.mix)}</p>` : ''}${other || (r.en && !ex.err) ? `<p>${E(other || r.en)}</p>` : ''}${ex.t === 'word' || !ex.wk ? '' : FT.hintBox(ex.w)}${why ? `<p class="note"><b>The rule.</b> ${E(why)}</p>` : ''}`;
};
const check = () => {
  if (!P || P.res) return; const ex = P.list[P.i], x = X[ex.t]; if (!x.check) return;
  const r = x.check(ex, P.st); clock(); P.res = r;
  const k = ex.k || P.k, first = !ex.again;
  if (ex.t === 'pairs') { gain(k, 3); return next(); }
  FT.ding(r.ok);
  if (first) { const a = P.sk[k] ||= [0, 0]; a[1] += 1; a[0] += r.spoken ? r.pc / 100 : r.ok ? 1 : 0; P.n++; }
  const wk = ex.wk || (typeof ex.w === 'string' ? ex.w : null); if (wk) P.words[wk] = P.words[wk] === 0 || !r.ok ? 0 : r.near || r.help ? 2 : P.words[wk] === 2 ? 2 : 1;
  if (ex.sn && first) { const a = (P.sn ||= {})[ex.sn] ||= [0, 0]; a[1]++; if (r.ok) a[0]++; }
  if (ex.ru && first) { const a = (P.ru ||= {})[ex.ru] ||= [0, 0]; a[1]++; if (r.ok) a[0]++; }
  if (r.ok) { gain(k, first ? 2 : 1); if (ex.err && FT.S.err[ex.err]) FT.put('err', ex.err, { ...FT.S.err[ex.err], ok: 1 }); }
  else {
    const line = r.full || r.answer; P.bad = [...P.bad.filter(b => b[0] !== line), [line, r.got || '', ex.t]].slice(-8);
    if (ex.t === 'gap' && !ex.err && !P.st.give) FT.addErr(r.wrongFull, r.full, 'Missing word'); if (ex.t === 'dict') FT.addErr(r.got, r.answer, 'Dictation'); if (ex.t === 'tiles' && !ex.err && !ex.say) FT.addErr(r.got, r.answer, 'Word order or choice');
    if (P.kind !== 'test' && first && ex.t !== 'say') P.list.splice(ex.t === 'type' ? P.i + 5 : P.list.length, 0, { ...ex, again: 1 }); // a forgotten word comes back after a few cards
  }
  if (ex.t === 'ear') FT.put('ear', ex.g, { h: (String(FT.S.ear[ex.g]?.h || '') + (r.ok ? 1 : 0)).slice(-20) });
  if (r.spoken) FT.put('pron', FT.key(ex.fr).slice(0, 60), { s: r.pc });
  keep(); show();
  if (!quiet() && !r.spoken && ex.t !== 'num') { const t = ex.t === 'gap' ? r.full : ex.t === 'type' ? ex.w[0] : ex.t === 'pick' ? (ex.full && !ex.say ? ex.full : null) : ex.t === 'tiles' && !ex.say ? ex.fr : null; if (t) setTimeout(() => P?.res === r && FT.say(t), 380); }
};
const gain = (k, n) => { P.xp += n; FT.xp(k, n); };
const next = () => {
  if (!P) return; if (P.over) return leave();
  const ex = P.list[P.i], x = X[ex.t];
  if (!P.res && x.check) return x.ready?.(P.st, ex) ? check() : undefined;
  if (!P.res && x.ready && !x.ready(P.st, ex)) return;
  // Written and spoken answers take two steps: first the model answer next to yours, then on. Rating yourself is optional.
  if (ex.t === 'open' && !x.done(P.st)) { FT.hush(); P.st.model = P.st.seen = 1; keep(); show(); $('.model')?.scrollIntoView({ block: 'center' }); return; }
  if (ex.t === 'open') { const p = P.st.fix ? P.st.fix.score : P.st.self; if (p !== undefined) { const a = P.sk[ex.k] ||= [0, 0]; a[1] += 3; a[0] += 3 * p / 100; P.n++; } gain(ex.k, 5); }
  if (ex.t === 'dlg') gain('L', 2); if (ex.t === 'passage') gain('R', 2);
  step();
};
const step = () => { X[P.list[P.i].t].leave?.(P.list[P.i], P.st); clock(); FT.stop(); FT.hush(); P.i++; P.back = 0; P.st = {}; P.res = null; if (P.i >= P.list.length) return end(); keep(); show(1); };
const skip = () => { if (!P || P.res) return; const ex = P.list[P.i]; if (ex.t === 'say' && (!FT.canHear || P.st.err)) gain('S', 1); P.skipped = (P.skipped || 0) + 1; step(); };
const end = () => {
  const [a, n] = Object.values(P.sk).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]); P.pc = n ? Math.round(a / n * 100) : null;
  if (P.kind !== 'last') for (const k in P.words) FT.review(k, P.words[k] === 0 ? 1 : P.words[k] === 2 ? 2 : 3);
  // Said aloud but not measured still counts as a review.
  if (P.kind === 'sounds') for (const x of P.list) if (x.sn && !P.sn?.[x.sn]) (P.sn ||= {})[x.sn] = [1, 1];
  for (const k in P.sn) { const x = P.sn[k][0] / P.sn[k][1]; FT.review('snd:' + k, x === 1 ? 3 : x >= .5 ? 2 : 1); }
  for (const k in P.ru) { const x = P.ru[k][0] / P.ru[k][1]; FT.review('r_' + k, x === 1 ? 3 : x >= .6 ? 2 : 1); }
  if (P.kind === 'base') { if (!FT.S.done['base-' + P.arg]?.v) gain('R', 5); FT.put('done', 'base-' + P.arg, { v: 1, p: P.pc ?? 50 }); }
  if (P.part) { gain(P.k, 5); FT.put('done', P.arg + '.' + P.part, { v: 1, p: P.pc ?? 50 }); }
  else if (P.kind === 'stop') { const was = FT.S.done[P.arg]; if (!was?.v) gain(P.k, 10); FT.put('done', P.arg, { v: 1, p: Math.max(P.pc ?? 50, was?.p ?? 0) }); }
  if (P.kind === 'sound') { if (!FT.S.done['snd-' + P.arg]?.v) gain('S', 5); FT.put('done', 'snd-' + P.arg, { v: 1 }); FT.review('snd:' + P.arg, 3); }
  if (P.kind === 'num' && P.pc >= 80) { const lv = +FT.setting('nums', 1); if (lv === P.arg && lv < 3) FT.put('set', 'nums', { v: lv + 1 }); }
  if (P.kind === 'test') FT.put('tests', 't' + Date.now(), { p: P.pc ?? 0, sk: Object.fromEntries(Object.entries(P.sk).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])) });
  FT.touch({ m: (FT.day().m || 0) + Math.max(1, Math.round(P.used / 6e4)) }); if (P.id) FT.finish(P.id);
  put(name(P)); P.over = 1; FT.ding(true); show(1); FT.sync?.now();
};
const over = () => {
  const box = $('#player'), t = Math.max(1, Math.round(P.used / 6e4)), nx = P.id ? FT.nextTask() : null, test = P.kind === 'test';
  document.body.classList.add('busy'); box.hidden = false; box.dataset.k = P.k;
  box.innerHTML = `<div id="pbody"><div class="done">${FT.beaver('happy')}<h2>${test ? (P.pc >= 80 ? 'Ready to move on' : P.pc >= 60 ? 'A good base' : 'Repeat before you go on') : P.pc === null || P.pc >= 85 ? 'Très bien !' : P.pc >= 60 ? 'Good work' : 'That was a hard one'}</h2><p class="sub">${E(P.title)}</p><div class="facts">${P.pc === null ? '' : `<div><b>${P.pc}%</b>right first time</div>`}<div><b>+${P.xp}</b>points</div><div><b>${t}</b>minute${t === 1 ? '' : 's'}</div></div>${test ? Object.entries(P.sk).map(([k, v]) => `<div class="meter" data-k="${k}"><span>${icon(k)}${SK[k]}</span><div class="bar"><i style="width:${v[0] / v[1] * 100}%"></i></div><b>${Math.round(v[0] / v[1] * 100)}%</b></div>`).join('') + `<p class="sub">${P.pc >= 80 ? 'Go on to the next lessons.' : 'Do the weakest skill again, then take a new checkpoint.'}</p>` : ''}${P.bad.length ? `<h3>Look at these again tomorrow</h3>${P.bad.slice(-3).map(b => `<div class="row1"><div><b lang="fr">${E(b[0])}</b>${b[1] ? `<span class="en">You answered: ${E(b[1])}</span>` : ''}</div>${/^\d+$/.test(b[0]) ? '' : `<button class="round sm" data-a="say" data-v="${E(b[0])}" aria-label="Play">${icon('sound')}</button>`}</div>`).join('')}` : ''}</div></div><div class="pfoot"><div class="fbtn">${nx ? `<button class="btn soft" data-a="leave">Stop here</button><button class="btn main" data-a="task" data-v="${E(nx.id)}">Next: ${E(nx.t)}</button>` : '<button class="btn main" data-a="leave">Finish</button>'}</div></div>`;
};
const leave = () => { FT.stop(); FT.hush(); if (P && !P.over) { clock(); FT.touch({ m: (FT.day().m || 0) + Math.round(P.used / 6e4) }); P.used = 0; keep(); FT.sync?.now(); } P = null; show(); FT.draw(1); };
FT.add({ leave, start, resume, savedSession: saved, sessionName: name, player: { get p() { return P; }, set p(v) { P = v; }, show, check, next, skip, leave, keep, quiet } });
}
