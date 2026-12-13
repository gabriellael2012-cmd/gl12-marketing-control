"""Mixa voz Kokoro + trilha própria + efeitos da biblioteca (sem repetir entre vídeos)."""
import sys,os,json,subprocess,random,numpy as np,soundfile as sf
SP='/tmp/claude-0/s/167829805459/scratchpad/'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import trilha as syn
SR=48000; LIB=SP+'sfxlib/'
MK={'studios':'gl12_studios_tecnologico','consulting':'gl12_consulting_serio','surgilar':'surgilar_elegante'}
cat=json.load(open(LIB+'catalogo_sfx.json')); uf=LIB+'usados.json'; usados=json.load(open(uf)) if os.path.exists(uf) else {}
def dec(p):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def pick(marca,tipo,video,dmax=2.5,dmin=0.05,seed=0):
    mk=MK[marca]
    def cands(m,tp,dx): return [i for i in cat if m in i['marcas'] and i['tipo']==tp and dmin<=i['duracao']<=dx]
    tries=[(mk,tipo,dmax),(mk,tipo,8),('geral',tipo,dmax),('geral',tipo,8)]
    c=[]
    for m,tp,dx in tries:
        c=cands(m,tp,dx)
        if c: break
    if not c:
        if tipo in syn.SYNTH: return syn.synth(tipo,seed=hash((video,tipo,seed))%10**6)
        for tp in sorted({i['tipo'] for i in cat if mk in i['marcas']}):
            c=cands(mk,tp,dmax); m=mk
            if c: break
    path=lambda i:[b for b in i['biblioteca'] if f'/{m}/' in b][0]
    livres=[i for i in c if path(i) not in usados] or c
    random.Random(hash((video,tipo,seed))%10**9).shuffle(livres); p=path(livres[0]); usados[p]=video
    x=dec(LIB+p); return x[:int(dmax*SR)] if len(x)>dmax*SR else x
def run(KEY,marca,events,bpm=96,music_db=-24,voice_rms=0.11):
    for k in [k for k,v in usados.items() if v==KEY]: del usados[k]
    d=SP+f'story/{KEY}'; tl=json.load(open(d+'/timeline.json')); total=tl['total']; L=int((total+0.5)*SR)
    voice=np.zeros(L)
    for i,l in enumerate(tl['lines']):
        x=dec(d+f'/aud/s{i:02d}.wav'); x=x/np.sqrt((x**2).mean()+1e-12)*voice_rms; fo=int(.03*SR); x[-fo:]*=np.linspace(1,0,fo); a=int(l['start']*SR); voice[a:a+len(x)]+=x[:L-a]
    w_=int(.05*SR); env=np.sqrt(np.convolve(voice**2,np.ones(w_)/w_,'same')); env=np.convolve(env,np.ones(int(.3*SR))/int(.3*SR),'same'); env=np.clip(env/0.05,0,1)
    sem=os.environ.get('SEM_MUSICA')=='1'
    m=np.zeros((2,L)) if sem else syn.music(L,total,bpm)*(1-0.55*env)[None,:]*10**((music_db+18)/20)
    fx=np.zeros((2,L))
    for n,(t,tipo,g,*o) in enumerate(events):
        opt=o[0] if o else {}
        s=pick(marca,tipo,KEY,dmax=opt.get('dmax',2.5),seed=n)
        if opt.get('cut'): s=s[:int(opt['cut']*SR)]; s[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))
        s=s/ (np.max(np.abs(s))+1e-9)*10**(g/20); a=max(0,int(t*SR)); b=min(L,a+len(s)); pan=opt.get('pan',0)
        fx[0,a:b]+=s[:b-a]*(1-max(0,pan)); fx[1,a:b]+=s[:b-a]*(1+min(0,pan))
    mix=np.vstack([voice,voice])+m+fx; n=int(total*SR); mix=mix[:,:n]; fo=int(.4*SR); mix[:,-fo:]*=np.linspace(1,0,fo)
    mix=np.tanh(mix/np.max(np.abs(mix))*1.1)*.9
    sf.write(d+'/mix.wav',mix.T,SR,subtype='FLOAT')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',d+'/mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',d+('/sound_sem_musica.wav' if sem else '/sound.wav')],check=True)
    json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1); print(KEY,'som ok',len(events),'efeitos')
def T(KEY):
    tl=json.load(open(SP+f'story/{KEY}/timeline.json'))
    Lf=lambda i:tl['lines'][i]['start']; LE=lambda i:tl['lines'][i]['start']+tl['lines'][i]['dur']
    def W(i,k):
        l=tl['lines'][i]; w=[x for x in l['words'] if k in x['w'].lower()]; return l['start']+(w[0]['s'] if w else 0)
    return Lf,LE,W,tl
