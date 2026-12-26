"""Adds recordings as one new pack, and leaves every pack that phones have already saved as it is.
Usage: python tools/add-pack.py <folder with wav/, list.json, old.json, choice.json> <pack name, such as x2-rules> <texts.json>
texts.json is a list of French texts. wav names are md5(key)[:16] + .x, as in pack-audio.py. Use a new pack name for later additions: phones never fetch a saved file again."""
import json, os, subprocess, sys
from importlib.machinery import SourceFileLoader
here = os.path.dirname(os.path.abspath(__file__)); pa = SourceFileLoader('pa', here + '/pack-audio.py').load_module()
name, texts = sys.argv[2], json.load(open(sys.argv[3])); f = pa.ROOT + 'js/data/voice-index.js'
vox = json.loads(subprocess.check_output(['node', '-e', "const fs=require('fs');console.log(JSON.stringify(new Function(fs.readFileSync(process.argv[1],'utf8')+';return VOX')()))", f]))
have = {k for p, v in vox.items() if p != name for k, _ in v}
keys = [k for k in dict.fromkeys(pa.key(t) for t in texts) if k not in have]
clips = [pa.mp3(pa.load(pa.h(k) + '.x')) for k in keys]
open(f'{pa.ROOT}voice/{name}.mp3', 'wb').write(b''.join(clips)); vox[name] = [[k, len(c)] for k, c in zip(keys, clips)]
open(f, 'w').write('// Where each recording sits in voice/<pack>.mp3: [text, bytes], in file order. Built by tools/pack-audio.py, tools/add-audio.py and tools/add-pack.py.\nconst VOX = {\n' + ',\n'.join(json.dumps(p) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for p, v in vox.items()) + '\n};\n')
print(name, len(keys), 'clips')
