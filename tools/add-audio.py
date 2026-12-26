"""Adds the recordings of the example sentences (js/data/tricks.js) as new packs, without touching the packs that phones have already saved.
Usage: python tools/add-audio.py <folder with wav/, list.json, old.json, choice.json> [x1]
The last argument is the prefix of the pack names. A phone never fetches a saved file again, so if a sentence changes, use a new prefix (x2) here and in build-pwa.js.
wav names are md5(key)[:16] + .x (the best take of a sentence) or .p (a single word, Piper), as in pack-audio.py."""
import json, os, re, subprocess, sys
from importlib.machinery import SourceFileLoader
here = os.path.dirname(os.path.abspath(__file__)); pa = SourceFileLoader('pa', here + '/pack-audio.py').load_module()
P = (sys.argv[2] if len(sys.argv) > 2 else 'x1') + '-'; D = pa.ROOT + 'js/data/'
JS = "const fs=require('fs');const g=new Function(['lessons-1','lessons-2','edito','tricks','voice-index'].map(f=>fs.readFileSync(process.argv[1]+f+'.js','utf8')).join('\\n')+';return{LESSONS,EDW,TRICKS,VOX}')();console.log(JSON.stringify({groups:[...g.LESSONS.map(l=>[l.id,l.vocab.map(v=>v[0])]),['book',Object.values(g.EDW).flat().map(v=>v[0])]],tricks:g.TRICKS,vox:g.VOX}))"
d = json.loads(subprocess.check_output(['node', '-e', JS, D])); vox = {p: v for p, v in d['vox'].items() if not re.match(r'x\d+-', p)}
have = {k for v in vox.values() for k, _ in v}; single = []
for f in os.listdir(pa.ROOT + 'voice'):
    if re.match(r'x\d+-', f): os.remove(pa.ROOT + 'voice/' + f)
def write(p, items):
    b = [pa.mp3(pa.load(pa.h(k) + s)) for k, s in items]
    if b: open(f'{pa.ROOT}voice/{P}{p}.mp3', 'wb').write(b''.join(b)); vox[P + p] = [[k, len(x)] for (k, _), x in zip(items, b)]
for g, words in d['groups']:
    items = []
    for w in words:
        s = d['tricks'][w][1]; k = pa.key(s); single += k.split()
        if k and k not in have: have.add(k); items.append((k, '.x'))
    write(g, items)
write('words', [(k, '.p') for k in dict.fromkeys(single) if k not in have and re.search('[a-zà-ÿœ]', k)])
open(D + 'voice-index.js', 'w').write('// Where each recording sits in voice/<pack>.mp3: [text, bytes], in file order. Built by tools/pack-audio.py and tools/add-audio.py.\nconst VOX = {\n' + ',\n'.join(json.dumps(p) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for p, v in vox.items()) + '\n};\n')
