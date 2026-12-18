import json,subprocess,re,sys,os,base64,unicodedata
import numpy as np,sherpa_onnx as so,soundfile as sf
T='/home/claude/tts/';os.makedirs(T+'out',exist_ok=True)
D=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');eval(fs.readFileSync('lessons.js','utf8').replace('const LESSONS','globalThis.LESSONS'));eval(fs.readFileSync('sounds.js','utf8').replace('const SOUNDS','globalThis.SOUNDS').replace('const PAIRS','globalThis.PAIRS'));console.log(JSON.stringify([LESSONS,SOUNDS,PAIRS]))"]))
L,S,P=D
import glob,parselmouth as pm
from parselmouth.praat import call
import warnings;warnings.filterwarnings('ignore')
def tts(d):
    o=glob.glob(d+'/*.onnx')[0]
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=o,tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data'),num_threads=2)))
F=tts(T+'siwis');ud=glob.glob(T+'x-fr_FR-upmc-medium/*')[0];M=tts(ud);sid=json.load(open(glob.glob(ud+'/*.onnx.json')[0]))['speaker_id_map'];print(sid);PI=sid['pierre']
EN=tts(glob.glob(T+'x-en_US-ljspeech-medium/*')[0])
R=22050
norm=lambda t:re.sub(r'\s+',' ',re.sub(r'[.!?,;:«»"()…]','',t.lower().replace('’',"'"))).strip()
def trim(a):
    a=np.array(a,dtype=np.float32);e=np.abs(a)>.006*max(.1,np.abs(a).max())*2
    if not e.any():return a
    i=np.argmax(e);j=len(a)-np.argmax(e[::-1]);a=a[max(0,i-2000):j+2600]
    return a/max(.01,np.abs(a).max())*.85
def synth(v,t,sp=.88):
    m,s=(F,0) if v==1 else (M,PI) if v==2 else (EN,0)
    a=m.generate(t.replace('’',"'"),sid=s,speed=sp).samples
    assert len(a)>2000,(t,len(a))
    return trim(a)
male={'Karim','Paul','Sami','Ali','Client','Reza','Candidat'}
J={} # key -> (voice,text,isword)
def add(t,v=1,w=False,k=None):
    k=k or norm(t)
    if k and k not in J:J[k]=(v,t.replace('’',"'"),w)
money=lambda t:t.replace('$','dollars')
for l in L:
    for d in l['dlg']:add(d[1],2 if d[0] in male else 1)
    for x in l['gram']['ex']+l['speak']['say']+l['speak']['ask']:add(x[0])
    for x in l['vocab']:add(re.sub(r'\s*\(.*?\)','',x[0]),k=norm(x[0]))
    for x in l['drill']:add(re.sub('_+',x[1].split('|')[0],re.sub(r'\s*\([^)]*\)','',x[0])).replace(' .','.'))
    add(money(l['read']['fr']).replace('\n','. ' if 'Menu' in l['read']['t'] else ' '),k=norm(l['read']['fr']))
    add(l['write']['model'].replace('\n',' '),k=norm(l['write']['model']))
    for m in l['speak']['model'].split('\n'):add(m)
for s in S:
    for x in s['w']:
        add(x[0],1,' ' not in x[0]);add(x[0],2,False,'2|'+norm(x[0]))
for g in P:
    for a in g['p']:
        for x in a:add(x,1,True);add(x,2,True,'2|'+x)
words=set()
def tok(t):
    for w in re.split(r'\s+',t):
        w=norm(w).strip("'-/")
        if w and not re.search(r'[\d$@_]',w) and re.search('[a-zà-ÿœ]',w):words.add(w)
for l in L:
    for t in [d[1] for d in l['dlg']]+[x[0] for x in l['gram']['ex']+l['speak']['say']+l['speak']['ask']]+[re.sub(r'\(.*?\)','',x[0]) for x in l['vocab']]+[l['read']['fr'],l['write']['model'],l['speak']['model']]:tok(t)
for s in S:
    for x in s['w']:tok(x[0])
for w in sorted(words):add(w,1,True)
A=dict(zip('abcdefghijklmnopqrstuvwxyz','a bé cé dé e effe gé ache i ji ka elle emme enne o pé ku erre esse té u vé,double vé,ixe,i grec,zède'.replace(' ',',',21).split(',')))
A.update({'é':'e accent aigu','è':'e accent grave','ê':'e accent circonflexe','ç':'c cédille','à':'a accent grave','ù':'u accent grave','ô':'o accent circonflexe','î':'i accent circonflexe','â':'a accent circonflexe','œ':'e dans l\'o',"'":'apostrophe','-':"trait d'union",'ê':'e accent circonflexe'})
assert A['z']=='zède' and A['y']=='i grec' and A['w']=='double vé',A
for k,t in A.items():add(t,1,False,'L|'+k)
# --- recogniser check for single words
W=T+'sherpa-onnx-whisper-small/small-'
rec=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='fr',task='transcribe',num_threads=2,tail_paddings=300)
def hear(a):
    s=rec.create_stream();s.accept_waveform(R,np.concatenate([np.zeros(R//3,'f'),a,np.zeros(R//2,'f')]));rec.decode_stream(s);return s.result.text.strip()
def ph(t):
    x=subprocess.run(['espeak-ng','-v','fr','--ipa','-q',norm(t) or ' '],capture_output=True,text=True).stdout
    return re.sub(r"[ˈˌ\s\-ː‿]|\(.*?\)",'',x)
eq=lambda x:x.replace('œ̃','ɛ̃').replace('ə','œ').replace('ø','œ').replace('ɔ̃','O').replace('ɔ','o').replace('ɑ̃','A').replace('ɛ̃','I').replace('ɛ','e').replace('ɑ','a').replace('œ','')
TG={'y':(255,2400),'u':(320,820),'i':(270,2650),'ø':(410,1720),'ə':(430,1750),'œ':(560,1600),'e':(430,2450),'ɛ':(620,2200),'a':(850,1600),'ɑ':(850,1600),'o':(420,900),'ɔ':(560,1050),'Õ':(560,1000),'Ã':(800,1280),'Ẽ':(930,1600)}
def vow(t):
    x=ph(t).replace('œ̃','Ẽ').replace('ɛ̃','Ẽ').replace('ɔ̃','Õ').replace('ɑ̃','Ã');return [c for c in x if c in TG]
def fm(a):
    s=pm.Sound(a.astype(float),R);f=s.to_formant_burg(max_number_of_formants=5,maximum_formant=5500);p=s.to_pitch();i=s.to_intensity()
    T=[x for x in p.xs() if p.get_value_at_time(x)>0]
    if not T:return (1,1)
    m=max(i.get_value(x) or 0 for x in T);T=[x for x in T if (i.get_value(x) or 0)>m-8];T=T[len(T)//3:] or T
    return [float(np.nan_to_num(np.nanmedian([f.get_value_at_time(n,x) for x in T]),nan=1)) for n in(1,2)]
def dist(a,v):
    f=fm(a);g=TG[v];return abs(np.log(max(f[0],1)/g[0]))*.6+abs(np.log(max(f[1],1)/g[1]))*1.5
def low(a):
    x=pm.Sound(a.astype(float),R);y=call(x,'Change gender',75,500,.85,125,.9,1);return trim(y.values[0])
def hear3(a):
    g=np.zeros(R//3,'f');return hear(np.concatenate([a,g,a,g,a]))
ipa={};bad=[];out={};wav={}
for n,(k,(v,t,w)) in enumerate(J.items()):
    if v==2 and k.startswith('2|'):continue
    if not w:out[k]=low(synth(1,t)) if v==2 else synth(v,t);continue
    tgt=ph(t);ipa.setdefault(norm(t),tgt);V=vow(t);best=None
    cand=[(x,sp) for sp in(.8,.72,.88) for x in(t+'.',t[0].upper()+t[1:]+' !',t+',',t)]
    if len(V)==1:
        c=[synth(v,x,sp) for x,sp in cand];d=[dist(a,V[0])+(.25 if len(a)<R*.3 else 0) for a in c];o=np.argsort(d);out[k]=c[o[0]]
        if d[o[0]]>.4:bad.append((k,tgt,'dist %.2f'%d[o[0]],fm(c[o[0]])))
    else:
        for x,sp in cand:
            a=synth(v,x,sp);h=hear3(a);hs=[eq(ph(q)) for q in re.split(r'[,.!?]',h)]+[eq(ph(h))]
            if best is None:best=a
            if eq(tgt) in hs or eq(ph(h)).count(eq(tgt))>=2:best=a;break
        else:bad.append((k,tgt,h,''))
        out[k]=best
for k,(v,t,w) in J.items():
    if k.startswith('2|'):
        q=k[2:]
        if q not in out:out[q]=synth(1,t)
        out[k]=low(out[q])
for k in [k for k,(v,t,w) in J.items() if v==2 and not k.startswith('2|')]:
    print('MALE',k,'=>',hear(out[k]))
for k in A:print('LET',k,A[k],'=>',hear3(out['L|'+k]))
for k in J:
    q=norm(k)
    if len(q)<26 and '|' not in k:ipa.setdefault(q,ph(J[k][1]))
print('bad',len(bad));[print(*b,sep='\t') for b in bad]
def mp3(a,f,br='40k'):
    sf.write(T+'t.wav',a,R);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'t.wav','-ac','1','-b:a',br,f],check=True)
B={}
for k,a in out.items():
    mp3(a,T+'t.mp3','32k');B[k]=base64.b64encode(open(T+'t.mp3','rb').read()).decode()
open('audio.js','w').write('// French speech, key: text in lower case without punctuation. "2|" is the second voice, "L|" a letter name.\n// Voice: SIWIS French Speech Synthesis Database, University of Edinburgh (CC BY 4.0), through Piper. Voice 2 is SIWIS lowered in pitch.\nconst AUDIO={\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':"'+b+'"' for k,b in B.items())+'};\nconst IPA='+json.dumps(ipa,ensure_ascii=False)+';\n')
os.makedirs('bus',exist_ok=True)
z=lambda s:np.zeros(int(R*s),'f')
def clean(e):return re.sub(r'\(.*?\)','',e)
for i,l in enumerate(L):
    o=[synth(3,'Lesson %d.'%(i+1),1),z(.5),synth(1,l['title']),z(1)]
    for f,e in [(out[norm(x[0])],x[1]) for x in l['vocab']]+[(out[norm(d[1])],d[2]) for d in l['dlg']]:
        s=len(f)/R;o+=[f,z(.8),synth(3,clean(e),1),z(.6),f,z(s*1.2+.8)]
    o+=[synth(3,'Now the whole conversation.',1),z(.8)]
    for d in l['dlg']:o+=[out[norm(d[1])],z(.6)]
    mp3(np.concatenate(o),f'bus/{l["id"]}.mp3')
o=[synth(3,'French sounds. Listen, then repeat in the pause.',1),z(1)]
for s in S:
    for x in s['w']:
        a=out[norm(x[0])];b=out['2|'+norm(x[0])];o+=[a,z(len(a)/R+.8),b,z(len(b)/R+.9)]
    o.append(z(.7))
mp3(np.concatenate(o),'bus/sounds.mp3')
