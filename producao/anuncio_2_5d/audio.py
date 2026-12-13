import sys,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/tmp/claude-0/s/815608901319/scratchpad/story'); import mix
from mix import pick,dec,SR,usados,uf
B0,BP=0.79,0.744
beat=lambda k:B0+BP*k
KEY='adsurgi'
for k in [k for k,v in list(usados.items()) if v==KEY]: del usados[k]
N=int(30.0*SR)
music=dec('/tmp/claude-0/s/815608901319/scratchpad/ad/music/24.mp3')[:N+SR]
music=music[:N].copy(); fo=int(2.2*SR); music[-fo:]*=np.linspace(1,0,fo)**1.5; fi=int(0.6*SR); music[:fi]*=np.linspace(0,1,fi)
music=music/np.sqrt((music**2).mean()+1e-12)*0.085
ev=[(0.55,'whoosh',-20,{'dmax':2.4}),(beat(3),'impacto',-22,{'dmax':2.0}),(beat(3)+0.1,'brilho',-24,{'dmax':2.6}),
    (3.0,'whoosh',-22,{'dmax':2.4})]
for i,tw in enumerate([6.74,8.23,9.72,11.21,12.69,14.18]):
    ev+=[(tw-0.15,'whoosh',-23,{'dmax':1.6}),(tw+0.35,'brilho',-22,{'dmax':2.6})]
ev+=[(14.2,'whoosh',-20,{'dmax':2.4})]
for k in (20,22,24): ev+=[(beat(k)-0.05,'notificacao',-19,{'dmax':2.0}),(beat(k)+0.1,'digitacao',-30,{'dmax':0.4})]
ev+=[(20.4,'whoosh',-21,{'dmax':2.4}),(beat(27),'brilho',-20,{'dmax':2.6}),(beat(27),'impacto',-22,{'dmax':2.0})]
cta=beat(32); press=beat(36)
ev+=[(cta-0.1,'whoosh',-20,{'dmax':2.4})]+[(cta+0.8+i*(press-0.15-cta-0.8)/9,'digitacao',-30,{'cut':0.1}) for i in range(9)]
ev+=[(press,'notificacao',-15,{'dmax':2.0}),(beat(37),'impacto',-20,{'dmax':2.0}),(beat(37)+0.15,'brilho',-19,{'dmax':2.6})]
fx=np.zeros((2,N))
for n,(t,tipo,g,*o) in enumerate(ev):
    opt=o[0] if o else {}
    s=pick('surgilar',tipo,KEY,dmax=opt.get('dmax',2.5),seed=n)
    if opt.get('cut'): s=s[:int(opt['cut']*SR)]
    s=s.copy(); s[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); s=s/(np.max(np.abs(s))+1e-9)*10**(g/20)
    a=max(0,int(t*SR)); b=min(N,a+len(s)); fx[:,a:b]+=s[:b-a]
json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1)
D='/tmp/claude-0/s/815608901319/scratchpad/ad/'
def out(name,m):
    mx=np.vstack([m,m])+fx; mx=np.tanh(mx/np.max(np.abs(mx))*1.05)*0.9; sf.write(D+name+'.wav',mx.T,SR,subtype='FLOAT')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+name+'.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000',D+name+'_n.wav'],check=True)
out('audio_musica',music); out('audio_sem_musica',music*0)
print('audio ok',len(ev),'efeitos')
