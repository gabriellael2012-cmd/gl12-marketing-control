"""Gera a narração (ElevenLabs, voz Paulo) com o tempo de cada palavra -> voz/voz.wav + public/fala.json
A chave é injetada pelo proxy do ambiente; nunca aparece aqui. ONLY=2,3 regera só essas falas."""
import json,base64,os,sys,urllib.request,numpy as np,wave
SR=24000; VID='Qrdut83w0Cr152Yb4Xn3'; MODEL=os.environ.get('MODEL','eleven_v3')
# (texto falado, pausa depois em s). Palavras da legenda saem do próprio texto.
FALAS=[
 ("Seu cliente clicou no seu site... e ficou olhando pra isso.",.12),
 ("Um segundo. Dois. Três... Foi embora.",.22),
 ("Site lento é loja com a porta emperrada.",.12),
 ("O cliente nem bate: ele vai no vizinho.",.30),
 ("Aí você fala: ah, mas o meu é bonito!",.15),
 ("Caixa de presente também é. Agora abre... Tá vazia.",.32),
 ("Site que vende tem três coisas dentro.",.14),
 ("Abre na hora.",.22),
 ("Diz o que você vende em uma frase.",.20),
 ("E tem um botão que ninguém erra.",.30),
 ("Porque é aí que o clique vira conversa... e a conversa vira venda.",.28),
 ("É isso que a gente faz na GL Doze Studios.",.22),
 ("Comenta SITE aqui embaixo, que eu te chamo no direct.",0),
]
V=os.environ.get('VIDEO','')   # VIDEO=consulting|surgilar|edicao usa roteiros.py; vazio = vídeo "site"
if V:
    from roteiros import R as _R; VID,FALAS=_R[V]
DV='voz/'+(V+'/' if V else ''); DP='public/'+(V+'/' if V else '')
def fala(txt):
    r=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}/with-timestamps?output_format=pcm_24000',
      data=json.dumps({'text':txt,'model_id':MODEL,'language_code':'pt','voice_settings':{'stability':0.5} if MODEL=='eleven_v3' else {'stability':.42,'similarity_boost':.78,'style':.25}}).encode(),
      headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    j=json.load(urllib.request.urlopen(r,timeout=120)); x=np.frombuffer(base64.b64decode(j['audio_base64']),'<i2').astype(np.float32)/32768
    a=j['alignment']; W=[];cur=None
    for c,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if c.isspace(): cur=None
        elif cur is None: cur=[c,s,e]; W.append(cur)
        else: cur[0]+=c; cur[2]=e
    return x,W
os.makedirs(DV,exist_ok=True); os.makedirs(DP,exist_ok=True)
only={int(n) for n in os.environ.get('ONLY','').split(',') if n}
t=.10; out=[]; pcs=[]
from concurrent.futures import ThreadPoolExecutor
def get(i):
    p=f'{DV}f{i:02d}'
    if only and i not in only or (not only and os.path.exists(p+'.npz') and not os.environ.get('FORCE')):
        d=np.load(p+'.npz',allow_pickle=True); return d['x'],json.loads(str(d['w']))
    x,W=fala(FALAS[i][0]); np.savez(p+'.npz',x=x,w=json.dumps(W)); return x,W
with ThreadPoolExecutor(3) as ex: R=list(ex.map(get,range(len(FALAS))))
for i,(x,W) in enumerate(R):
    nz=np.where(np.abs(x)>.012)[0]; a=max(0,nz[0]-int(.02*SR)); b=min(len(x),nz[-1]+int(.09*SR)); y=x[a:b].copy(); y[-600:]*=np.linspace(1,0,600)
    y=y/np.sqrt((y**2).mean())*.12; o=a/SR
    ws=[{'w':w,'s':round(t+max(0,s-o),3),'e':round(t+max(0,e-o),3)} for w,s,e in W]
    out.append({'i':i,'s':round(t,3),'e':round(t+len(y)/SR,3),'words':ws}); pcs.append((t,y)); t+=len(y)/SR+FALAS[i][1]
    print(i,out[-1]['s'],out[-1]['e'],' '.join(f"{w['w']}[{w['s']:.2f}]" for w in ws))
T=t; m=np.zeros(int((T+.1)*SR),np.float32)
for s,y in pcs: k=int(s*SR); m[k:k+len(y)]+=y
m*=.9/np.abs(m).max(); w=wave.open(DV+'voz.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype('<i2').tobytes()); w.close()
json.dump({'fim':round(T,3),'linhas':out},open(DP+'fala.json','w'),ensure_ascii=False); print('TOTAL',round(T,2))
