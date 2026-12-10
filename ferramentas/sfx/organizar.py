import json,os,re,subprocess,glob,unicodedata
import numpy as np, soundfile as sf, librosa
SR=48000
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(r.stdout,np.float32)
def slug(t):
    t=unicodedata.normalize('NFKD',t).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',t).strip('-')[:40]
TIPOS=[('whoosh',r'whoosh|swoosh|woosh|swish|swipe|transition|pass|fly'),('impacto',r'impact|hit|boom|punch|slam|thud|knock|metal|heavy|explosion|drum|kick'),
('digitacao',r'typ|keyboard|key'),('camera',r'camera|shutter|photo'),('papel',r'paper|page|book|card'),('dinheiro',r'money|coin|cash|chips'),
('notificacao',r'notif|bell|ding|chime|alert|message|ring'),('tensao',r'riser|rise|tension|suspense|cinematic|drone|trailer|dramatic'),
('digital',r'glitch|digital|laser|sci|computer|tech|robot|zap|phaser|power|computer|data|beep|futur|space|engine|force'),
('clique',r'click|button|select|switch|toggle|tap|interface|ui|confirm|back|open|close|drop|maximize|minimize|scroll|tick'),
('pop',r'pop|bubble|plop'),('brilho',r'magic|shimmer|sparkle|twinkle|fairy|spell|harp|glitter'),('sucesso',r'applause|success|achievement|win|crowd|cheer|level'),
('coracao',r'heart'),('porta',r'door'),('ambiente',r'rain|storm|thunder|wind|water')]
def tipo(txt):
    for t,rx in TIPOS:
        if re.search(rx,txt): return t
    return 'outros'
items=[]
for f in glob.glob('kenney/*/**/*.ogg',recursive=True):
    pack=f.split('/')[1]; nome=os.path.splitext(os.path.basename(f))[0]
    items.append(dict(arquivo=f,origem='kenney',licenca='CC0',pacote=pack,nome=nome,txt=(pack+' '+nome).lower().replace('_',' ')))
mk=json.load(open('mixkit/catalogo.json'))
for i,v in mk.items():
    items.append(dict(arquivo=f'mixkit/{i}.mp3',origem='mixkit',licenca='Mixkit Sound Effects Free License',id=i,nome=v['titulo'],categorias=v['categorias'],txt=(v['titulo']+' '+' '.join(v['categorias'])).lower()))
out=[]
for it in items:
    y=load(it['arquivo'])
    if len(y)<200: continue
    yt,idx=librosa.effects.trim(y,top_db=45)
    if len(yt)<200: continue
    dur=len(yt)/SR; peak=float(np.max(np.abs(yt)))
    cen=float(np.mean(librosa.feature.spectral_centroid(y=yt[:SR*4],sr=SR)))
    env=np.abs(yt); att=float(np.argmax(env)/SR)
    t=tipo(it['txt'])
    if 'casino' in it.get('pacote','') and t=='outros': t='dinheiro'
    it.update(tipo=t,duracao=round(dur,2),centroide=round(cen),ataque=round(att,3))
    m=set()
    bright=cen>2600; soft=att>0.03 or cen<2200
    if t in('digital','clique','digitacao','pop') or (t in('whoosh','notificacao') and bright): m.add('gl12_studios_tecnologico')
    if t in('tensao','camera','papel','coracao','dinheiro','digitacao') or (t in('impacto','whoosh') and cen<2800): m.add('gl12_consulting_serio')
    if t in('brilho','papel','ambiente','porta') or (t=='whoosh' and soft) or (t=='notificacao' and not bright) or (t=='impacto' and cen<1800 and att>0.005): m.add('surgilar_elegante')
    if t in('sucesso','outros','impacto','whoosh') and not m: m.add('geral')
    it['marcas']=sorted(m)
    if dur>12 and t!='ambiente': it['marcas']=['geral']
    g=yt/peak*10**(-3/20) if peak>0 else yt
    nm=f"{it['origem']}_{it.get('id',slug(it.get('pacote','')))}_{slug(it['nome'])}.wav"
    it['biblioteca']=[]
    for mm in it['marcas']:
        d=f'biblioteca/{mm}/{t}'; os.makedirs(d,exist_ok=True); p=f'{d}/{nm}'
        sf.write(p,g,SR,subtype='PCM_16'); it['biblioteca'].append(p)
    del it['txt']; out.append(it)
json.dump(out,open('catalogo_sfx.json','w'),ensure_ascii=False,indent=1)
from collections import Counter
c=Counter((m,i['tipo']) for i in out for m in i['marcas'])
for m in sorted(set(k[0] for k in c)):
    print(m, sum(v for k,v in c.items() if k[0]==m), dict(sorted(((k[1],v) for k,v in c.items() if k[0]==m),key=lambda x:-x[1])))
print('total',len(out))
