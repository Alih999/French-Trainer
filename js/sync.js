// Phone app only: keeps a copy of the progress in the owner's private journal on GitHub, with a key that the owner makes and that stays on this phone.
{
const REPO = 'Alih999/French-Journal', FILE = 'progress/app.json', KEY = 'frtrainer-key', LAST = 'frtrainer-synced', API = 'https://api.github.com';
const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
const link = 'https://github.com/settings/personal-access-tokens/new?name=French+trainer+phone&description=Saves+my+progress+to+French-Journal&target_name=' + REPO.split('/')[0] + '&expires_in=366&contents=write';
const call = (path, o = {}, key = get(KEY)) => fetch(API + path, { cache: 'no-store', ...o, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + key } });
const enc = t => { const u = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const dec = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
// The same content gives the same text, whatever the order of the keys, so nothing is saved twice.
const flat = x => Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, flat(x[k])])) : x;
const mine = () => { const { chat, ...o } = FT.S; return JSON.stringify(flat(o)); };
let busy = null, again = false, timer = 0, state = '', bad = '', tell = () => {};
const text = () => state || (+get(LAST) ? 'Last saved ' + new Date(+get(LAST)).toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) + '.' : 'Not saved yet.');
const note = t => { state = t; const x = document.querySelector('#syn'); if (x && get(KEY)) x.textContent = text(); };
class Stop extends Error {}
const check = r => { if (r.status === 401) throw new Stop('The GitHub key does not work any more. Make a new one.'); if (r.status === 403 && r.headers.get('x-ratelimit-remaining') !== '0' && !r.headers.get('retry-after')) throw new Stop('The GitHub key may not write to French-Journal. Make a new one.'); if (!r.ok) throw Error(r.status); return r; };
// Read the online copy, join both, and write only if the online copy lacks something.
const round = async () => {
  for (let i = 0; i < 4; i++) {
    FT.merge(FT.S, JSON.parse(JSON.stringify({ days: FT.S.days }))); // joined days get a fixed shape, so give them that shape before comparing
    let sha, there = '';
    const r = await call(`/repos/${REPO}/contents/${FILE}`), was = mine();
    if (r.status !== 404) { const j = await check(r).json(); sha = j.sha; const b = j.content ? j.content : (await check(await call(`/repos/${REPO}/git/blobs/${sha}`)).json()).content; const o = JSON.parse(dec(b)); there = JSON.stringify(flat(o.data)); FT.merge(FT.S, o.data); }
    const now = mine(), ch = now !== was; if (ch) FT.save();
    if (now === there) return ch;
    const w = await call(`/repos/${REPO}/contents/${FILE}`, { method: 'PUT', body: JSON.stringify({ message: 'Progress from the phone app', ...(sha ? { sha } : {}), content: enc(JSON.stringify({ saved: new Date().toISOString(), report: FT.report().split('\n'), data: JSON.parse(now) }, null, 1)) }) });
    if (w.status === 409 || w.status === 422) continue; // someone else wrote in between: read again
    if (w.status === 404) throw new Stop('The GitHub key cannot open French-Journal. Make a new one.');
    check(w); return ch;
  }
  throw Error('busy');
};
const now = () => {
  if (!get(KEY)) return Promise.resolve(); clearTimeout(timer); timer = 0;
  if (busy) { again = true; return busy; }
  if (!navigator.onLine) { note('No internet now. It saves when you are back online.'); return Promise.resolve(); }
  note('Saving');
  return busy = round().then(ch => { set(LAST, String(Date.now())); bad = ''; note(''); tell(ch); }, e => { if (e instanceof Stop) { bad = e.message; note(bad); tell(false); } else note('It could not save just now. It tries again by itself.'); }).finally(() => { busy = null; if (again) { again = false; later(); } });
};
const later = () => { if (get(KEY) && !timer) timer = setTimeout(now, 60e3); };
// A key that opens other private repositories is refused: this app must not hold more than it needs.
const connect = async k => {
  k = k.trim(); if (!/^github_pat_\w{20,}$/.test(k)) return 'That is not the right kind of key. It starts with github_pat_.';
  try {
    const l = await call('/user/repos?visibility=private&per_page=100', {}, k); if (l.status === 401) return 'GitHub does not know this key. Copy it again, all of it.'; if (!l.ok) return 'GitHub did not answer well. Try again in a minute.';
    const more = (await l.json()).map(x => x.full_name).filter(x => x.toLowerCase() !== REPO.toLowerCase()).slice(0, 5);
    if ((await call(`/repos/${REPO}`, {}, k)).status !== 200) return 'This key does not open French-Journal. In step 2, choose French-Journal, then make the key again.';
    for (const x of more) if ((await call(`/repos/${x}/contents/`, {}, k)).ok) return 'This key opens too much. In step 2, choose only French-Journal, then make the key again.';
  } catch { return 'No connection to GitHub. Check your internet and try again.'; }
  set(KEY, k); bad = ''; await now(); if (bad) { const b = bad; forget(); return b; } return '';
};
const forget = () => { set(KEY, ''); set(LAST, ''); clearTimeout(timer); timer = 0; state = bad = ''; };
const start = f => { tell = f; FT.onSave(later); addEventListener('online', now); document.addEventListener('visibilitychange', () => { if (document.hidden ? timer : Date.now() - +get(LAST) > 3e5) now(); }); now(); };
FT.add({ sync: { link, text, connect, forget, start, now, get on() { return !!get(KEY); }, get bad() { return bad; } } });
}
