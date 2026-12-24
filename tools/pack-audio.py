"""Joins the single recordings into one MP3 per lesson, writes js/data/voice-index.js, and builds the bus tracks.
Usage: python tools/pack-audio.py <folder with list.json, wav/, old.json and choice.json>
wav names are md5(key)[:16] + .k (Kokoro), .p (Piper) or .e (English). See KIT.md."""
import base64, concurrent.futures as cf, hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
T = sys.argv[1].rstrip('/') + '/'; R = 24000; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
D = json.load(open(T + 'list.json')); OLD = json.load(open(T + 'old.json')); CH = json.load(open(T + 'choice.json'))
h = lambda s: hashlib.md5(s.encode()).hexdigest()[:16]
key = lambda t: re.sub(r'\s+', ' ', re.sub(r'[.!?,;:«»"()…]', '', t.lower().replace('’', "'").replace('‘', "'"))).strip()

def load(name):
    a, sr = sf.read(T + 'wav/' + name + '.wav', dtype='float32')
    if sr != R: n = int(len(a) * R / sr); a = np.interp(np.arange(n) * sr / R, np.arange(len(a)), a).astype('float32')
    e = np.abs(a) > .012 * np.abs(a).max(); i = max(0, np.argmax(e) - 900); j = len(a) - max(0, np.argmax(e[::-1]) - 2200)
    a = a[i:j]; loud = np.sqrt(np.mean(a[np.abs(a) > .02 * np.abs(a).max()] ** 2)); a = a * min(.1 / loud, .95 / np.abs(a).max())
    n = 240; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a
def mp3(a, rate='48k'):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=a.astype('<f4').tobytes(), capture_output=True, check=True); return p.stdout
def old(k):  # earlier clips: re-encoded so that every clip in a pack has the same format and loudness
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], input=base64.b64decode(OLD[k].split(',')[-1]), capture_output=True, check=True)
    a = np.frombuffer(p.stdout, '<f4').copy(); return a * min(1.6, .9 / max(.01, np.abs(a).max()))

jobs = []  # pack, key, source
for c in D['clips']:
    k = c['k']; src = 'old' if c['kind'] == 'w' and k in OLD and CH.get(k) != 'k' else CH.get(k) or ('p' if c['v'] == 2 else 'k')
    jobs.append((c['pack'], k, src))
have = {j[1] for j in jobs}
jobs += [('snd', k, 'old') for k in OLD if k not in have and (k.startswith('L|') or k in set(D['snd']))]
wavof = {k: s for _, k, s in jobs}
clip = lambda k: old(k) if wavof[k] == 'old' else load(h(k) + '.' + wavof[k])

if __name__ == '__main__':
    os.makedirs(ROOT + 'voice', exist_ok=True)
    with cf.ThreadPoolExecutor(4) as ex: data = list(ex.map(lambda j: mp3(clip(j[1])), jobs))
    packs, idx = {}, {}
    for (p, k, _), b in zip(jobs, data): packs.setdefault(p, []).append(b); idx.setdefault(p, []).append([k, len(b)])
    for p, bs in packs.items(): open(f'{ROOT}voice/{p}.mp3', 'wb').write(b''.join(bs))
    open(ROOT + 'js/data/voice-index.js', 'w').write('// Where each recording sits in voice/<pack>.mp3: [text, bytes], in file order. Built by tools/pack-audio.py.\nconst VOX = {\n' + ',\n'.join(json.dumps(p) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for p, v in idx.items()) + '\n};\n')
    print({p: round(sum(map(len, b)) / 1e6, 2) for p, b in packs.items()})
    if '--bus' not in sys.argv: sys.exit()
    sil = lambda s: np.zeros(int(R * s), 'float32'); en = lambda t: load(h('EN|' + t) + '.e')
    MALE = set(D['male']); fr = lambda t, m=0: clip(('2|' if m else '') + key(t)) if (('2|' if m else '') + key(t)) in wavof else clip(key(t))
    def track(n, l):
        o = [en(f'Lesson {n}.'), sil(.3), en(l['en']), sil(1)]; add = lambda *a: o.extend(a)
        add(en('Words. Listen, then repeat.'), sil(.8))
        for w in l['vocab']: a = fr(w[0]); add(a, sil(.6), en(w[1]), sil(.6), a, sil(max(1.4, len(a) / R * 1.5)))
        add(en('Sentences. Listen, then repeat.'), sil(.8))
        for x in l['ex']: a = fr(x[0]); add(a, sil(.6), en(x[1]), sil(.6), a, sil(max(1.8, len(a) / R * 1.5)))
        talk = [fr(d[1], d[0] in MALE) for d in l['dlg']]
        add(en('The conversation. Just listen.'), sil(.8)); [add(a, sil(.5)) for a in talk]
        add(sil(.6), en('Now line by line.'), sil(.8))
        for a, d in zip(talk, l['dlg']): add(a, sil(.5), en(d[2]), sil(.5), a, sil(max(1.8, len(a) / R * 1.4)))
        add(en('Once more, the whole conversation.'), sil(.8)); [add(a, sil(.5)) for a in talk]
        add(sil(.6), en('Well done.'), sil(1)); a = np.concatenate(o); open(f"{ROOT}bus/{l['id']}.mp3", 'wb').write(mp3(a, '40k')); return round(len(a) / R / 60, 1)
    with cf.ThreadPoolExecutor(4) as ex: print(list(ex.map(lambda x: track(*x), enumerate(D['lessons'], 1))))
