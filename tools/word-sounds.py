"""Writes js/data/say.js: how every vocabulary item sounds as a whole, with its liaisons (un ami = œ̃ nami).
Needs: pip install phonemizer espeakng-loader. Run: python tools/word-sounds.py"""
import json, os, re, subprocess
from phonemizer.backend import EspeakBackend
from phonemizer.backend.espeak.wrapper import EspeakWrapper
import espeakng_loader
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/data/')
JS = "const fs=require('fs');const g=new Function(['lessons-1','lessons-2','sounds','edito'].map(f=>fs.readFileSync(process.argv[1]+f+'.js','utf8')).join('\\n')+';return{LESSONS,EDW,SOUNDS}')();console.log(JSON.stringify([...g.LESSONS.flatMap(l=>l.vocab),...Object.values(g.EDW).flat(),...g.SOUNDS.flatMap(s=>s.w)].map(v=>v[0])))"
words = list(dict.fromkeys(re.sub(r'\s*\([^)]*\)', '', w) for w in json.loads(subprocess.check_output(['node', '-e', JS, D]))))
parts = list(dict.fromkeys(p.strip(' ?!….') for w in words for p in w.split(',')))
clean = lambda s: re.sub(r'\([a-z-]+\)|[ːˈˌ‿-]', '', s).replace('r', 'ʁ').strip()
raw = EspeakBackend('fr-fr', with_stress=False).phonemize([p.replace('’', "'") for p in parts], strip=True)
ipa = dict(zip(parts, map(clean, raw)))
ipa = {k: re.sub(r'y(?=[iɛeɑaœ])', 'ɥ', v) for k, v in ipa.items()}
# eSpeak slips, corrected by hand.
FIX = {'le dos': 'lə do', 'jeune': 'ʒœn', 'le déjeuner': 'lə deʒœne', 'le petit déjeuner': 'lə pəti deʒœne', 'descendre': 'desɑ̃dʁ', 'un dessert': 'œ̃ desɛʁ', 'un médecin': 'œ̃ medsɛ̃', 'le pays': 'lə pei', 'l’adresse mail': 'ladʁɛs mɛl', 'une expérience': 'yn ɛkspeʁjɑ̃s'}
ipa.update(FIX)
open(D + 'say.js', 'w').write('// How each vocabulary item sounds, in the phonetic alphabet, liaisons included. Built by tools/word-sounds.py.\nwindow.SAY = ' + json.dumps(ipa, ensure_ascii=False, indent=0) + ';\n')
print(len(ipa))
