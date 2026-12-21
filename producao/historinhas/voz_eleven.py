# Gera as falas de uma historinha com ElevenLabs (endpoint with-timestamps, que já devolve
# o tempo de cada letra — não precisa de Whisper) e escreve timeline.json no mesmo formato
# do voz3.py. Uso: python3 voz_eleven.py hclara hpaulo
# Vozes: mapa VOZES abaixo. Falas de personagem sem voz pt-BR na conta ficam no Kokoro.
import sys,os,json,base64,re,urllib.request,numpy as np,soundfile as sf
SP='/tmp/claude-0/s/167829805459/scratchpad/'; sys.path.insert(0,SP+'story')
import defs3
from scipy.signal import butter,sosfilt

PAULO='Qrdut83w0Cr152Yb4Xn3'; MARCOS='vg59CKS3V0y1IGGzYVgn'
# (chave, voz kokoro do defs3) -> ('eleven', id) | ('kokoro', voz, filtro_celular)
VOZES={
 'hclara':{'pm_alex':('eleven',PAULO),'pf_dora':('kokoro','pf_dora',True)},
 'hpaulo':{'pf_dora':('eleven',MARCOS),'pm_alex':('eleven',PAULO)},
 'msite':{'pm_alex':('eleven',PAULO)},
 'medicao':{'pm_alex':('eleven',PAULO)},
 'adcons':{'pm_alex':('eleven',MARCOS)},
 'adstud':{'pm_alex':('eleven',PAULO)},
 'adsurg':{'pm_alex':('eleven',PAULO)},
 'sabcons':{'pm_alex':('eleven',MARCOS)},
 'sabstud':{'pm_alex':('eleven',PAULO)},
 'mcpreco':{'pm_alex':('eleven',MARCOS)},
 'mcnum':{'pm_alex':('eleven',MARCOS)},
 'mssite':{'pm_alex':('eleven',PAULO)},
 'msagenda':{'pm_alex':('eleven',PAULO)},
 'mglow':{'pm_alex':('eleven',PAULO)},
 'mgmao':{'pm_alex':('eleven',PAULO)},
 'hfiado':{'pm_alex':('eleven',MARCOS),'pf_dora':('eleven',PAULO)},
 'hleo':{'pm_alex':('eleven',PAULO),'pf_dora':('eleven',MARCOS)},
 'hantonio':{'pm_alex':('eleven',PAULO),'pf_dora':('eleven',MARCOS)},
 'hze':{'pm_alex':('eleven',MARCOS),'pf_dora':('eleven',PAULO)},
 'hbeto':{'pm_alex':('eleven',PAULO),'pf_dora':('eleven',MARCOS)},
 'hdomingo':{'pm_alex':('eleven',PAULO),'pf_dora':('eleven',MARCOS)},
}
SR=24000

def eleven(texto,vid,model='eleven_multilingual_v2'):
    req=urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=pcm_24000',
        data=json.dumps({'text':texto,'model_id':model,'language_code':'pt',
          'voice_settings':({'stability':0.5} if model=='eleven_v3' else {'stability':0.5,'similarity_boost':0.75})}).encode(),
        headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})  # chave real vem do proxy
    with urllib.request.urlopen(req,timeout=90) as r: j=json.load(r)
    x=np.frombuffer(base64.b64decode(j['audio_base64']),'<i2').astype(np.float32)/32768
    a=j['alignment']; ch,st,en=a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']
    words=[];cur=None
    for c,s,e in zip(ch,st,en):
        if c in ' \n\t':
            if cur: words.append(cur); cur=None
        else:
            cur=[s,e] if cur is None else [cur[0],e]
    if cur: words.append(cur)
    return x,words

_k=None
def kokoro(texto,voz,speed):
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        M=SP+'kokoro_model/'; _k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
    x,sr=_k.create(texto,voice=voz,speed=speed,lang='pt-br'); return np.asarray(x,np.float32)

def prop(words,dur):
    L=np.array([len(re.sub(r'\W','',w))+(3 if re.search(r'[.,?!:…]$',w) else 0) for w in words],float)
    c=np.cumsum(L)/L.sum(); s0=np.concatenate([[0],c[:-1]])*dur; return [(a,b-.03) for a,b in zip(s0,c*dur)]

for KEY in sys.argv[1:]:
    D=defs3.S3[KEY]; d=SP+f'story/{KEY}_eleven'; os.makedirs(d+'/aud',exist_ok=True)
    t=0.25; out=[]
    # ONLY=3,4 regera só essas falas e reaproveita o áudio já aprovado das outras
    only={int(n) for n in os.environ.get('ONLY','').split(',') if n}
    old=json.load(open(d+'/timeline.json'))['lines'] if only and os.path.exists(d+'/timeline.json') else None
    for i,(txt,spoken,v) in enumerate(D['lines']):
        if old and i not in only:
            x,_=sf.read(f'{d}/aud/s{i:02d}.wav',dtype='float32'); dur=len(x)/SR
            out.append({**old[i],'start':round(t,3)}); print(KEY,i,'reaproveitada',txt,flush=True)
            t+=dur+D.get('gaps',{}).get(i,D['gap']); continue
        sp=(spoken or txt).replace('GL Doze','GL Doze'); disp=txt.split(); eng=VOZES[KEY][v]
        if eng[0]=='eleven':
            x,ws=eleven(sp,eng[1],D.get('model','eleven_multilingual_v2')); tm=[(a,b) for a,b in ws] if len(ws)==len(disp) else None
        else:
            x=kokoro(sp,eng[1],D['speed']); tm=None
            if eng[2]: x=sosfilt(butter(4,[250,5000],'bandpass',fs=SR,output='sos'),x).astype(np.float32)*1.4
        nz=np.where(np.abs(x)>.01)[0]; a0=max(0,nz[0]-int(.02*SR)); x=x[a0:nz[-1]+int(.08*SR)]; off=a0/SR
        dur=len(x)/SR
        tm=[(a-off,b-off) for a,b in tm] if tm else prop(disp,dur)
        tm=[(max(0,a),min(dur,max(b,a+.05))) for a,b in tm]
        sf.write(f'{d}/aud/s{i:02d}.wav',x,SR)
        out.append({'start':round(t,3),'dur':round(dur,3),'words':[{'w':w,'s':round(a,3),'e':round(b,3)} for w,(a,b) in zip(disp,tm)]})
        print(KEY,i,eng[0],f'{dur:.2f}s','ok' if eng[0]=='eleven' and len(ws)==len(disp) else 'prop',txt,flush=True)
        t+=dur+D.get('gaps',{}).get(i,D['gap'])
    json.dump({'total':round(t+3.2,3),'lines':out},open(d+'/timeline.json','w'),ensure_ascii=False)
    print(KEY,'TOTAL',round(t+3.2,2))
