import os,shutil
s=open('index.html').read();l=open('lessons.js').read()
os.makedirs('pwa',exist_ok=True)
p=s.replace('</title>','</title>\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#1b3fae">',1)
p=p.replace('</body>',"<script>if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js')</script></body>")
p=p.replace('Open the online version of this app in Claude and it appears here.','It runs in the online version of this app in Claude. Use the progress code to bring your mistakes there.')
open('pwa/index.html','w').write(p);[shutil.copy(x,'pwa') for x in('lessons.js','sounds.js','audio.js','pics.js','edito.js')];shutil.copytree('bus','pwa/bus',dirs_exist_ok=True)
open('pwa/manifest.webmanifest','w').write('{"name":"French trainer","short_name":"French","start_url":"./","scope":"./","display":"standalone","background_color":"#1b3fae","theme_color":"#1b3fae","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}')
open('pwa/sw.js','w').write("""// Network first, so updates arrive when online; saved copy when offline. Change C when you change files.
const C='fr-v7',B=['d1','d2','d3','d4','d5','d6','d7','sounds'].map(x=>'bus/'+x+'.mp3');
const F=['./','index.html','lessons.js','sounds.js','audio.js','pics.js','edito.js','manifest.webmanifest','icon-192.png','icon-512.png',...B];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Audio players ask for byte ranges, so cut them out of the saved file.
const audio=async q=>{const r=await caches.match(q.url);if(!r)return fetch(q);const m=/bytes=(\\d+)-(\\d*)/.exec(q.headers.get('range')||'');if(!m)return r;const b=await r.blob(),a=+m[1],z=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':z-a+1,'Accept-Ranges':'bytes'}})};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(q.url.endsWith('.mp3')){e.respondWith(audio(q));return}
if(q.url.endsWith('/audio.js')){e.respondWith(caches.match(q).then(r=>r||fetch(q)));return}
e.respondWith(fetch(q).then(r=>{if(r.status===200){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(q,c)))}return r}).catch(()=>caches.match(q,{ignoreSearch:true})))});
""")
open('pwa/README.md','w').write("""# French trainer

An installable, offline French course (A1, week 1). Lessons live in `lessons.js`.

## Put it on your phone

1. Create a GitHub repository and upload all the files in this folder.
2. In the repository, open Settings, then Pages. Choose "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Open the Pages address in Chrome on your phone, then choose "Add to Home screen" or "Install app" from the menu.
4. Open it once while online. After that it works offline.

The site and code are public on a free GitHub account. Your progress is not: it stays in your phone's browser. Do not upload your textbook PDF.

## Voice credit

French audio was generated with Piper from the SIWIS French Speech Synthesis Database, University of Edinburgh, CC BY 4.0: https://datashare.ed.ac.uk/handle/10283/2353. Voice two is the same voice lowered in pitch. English audio: LJ Speech, public domain.

## Add lessons

Add an object to the list in `lessons.js`, in the same shape as the others, with a new `id`. New text without recorded audio uses the phone's own French voice.
""")
from PIL import Image,ImageDraw,ImageFont
for n in(192,512):
    i=Image.new('RGB',(n,n),'#1b3fae');d=ImageDraw.Draw(i);m=n*.17
    d.rounded_rectangle([m,m,n-m,n-m],n*.08,outline='white',width=max(4,n//36))
    try:f=ImageFont.truetype('DejaVuSans-Bold.ttf',int(n*.3))
    except OSError:f=ImageFont.load_default(int(n*.3))
    d.text((n/2,n/2),'Fr',font=f,fill='white',anchor='mm');i.save(f'pwa/icon-{n}.png')

h=s.replace('<script src="audio.js" async></script>','<script>window.SINGLE=1</script>')
for f in('lessons.js','sounds.js','pics.js','edito.js','audio.js'):
    c=open(f).read()
    if f=='audio.js':h=h.replace('<script>window.SINGLE=1</script>','<script>window.SINGLE=1;\n'+c+'</script>')
    else:h=h.replace(f'<script src="{f}"></script>','<script>\n'+c+'</script>')
open('French trainer.html','w').write(h)
