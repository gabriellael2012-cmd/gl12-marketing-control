import sys,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); import mix
from mix import pick,dec,SR,usados,uf
ROOT='/tmp/claude-0/s/167829805459/scratchpad/'; V=ROOT+'ad3/voz/'; O=ROOT+'ad3/out/'
N=int(32.0*SR)
def music(path,t0,gain):
    m=dec(path)[int(t0*SR):int(t0*SR)+N+SR][:N].copy()
    fo=int(1.6*SR); m[-fo:]*=np.linspace(1,0,fo)**1.4; fi=int(0.12*SR); m[:fi]*=np.linspace(0,1,fi)
    return m/np.sqrt((m**2).mean()+1e-12)*gain
def voice(lines,key):
    v=np.zeros(N)
    for t,name in lines:
        x=dec(V+name+'.wav') if False else None
        y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V+name+'.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
        y=y/np.sqrt((y**2).mean()+1e-12)*0.13; y[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR)); y[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))
        a=int(t*SR); b=min(N,a+len(y)); v[a:b]+=y[:b-a]
    return v
def build(key,marca,events,mpath,t0,gain,vlines):
    for k in [k for k,v in list(usados.items()) if v==key]: del usados[k]
    fx=np.zeros((2,N))
    for n,(t,tipo,g,*o) in enumerate(events):
        opt=o[0] if o else {}
        s=pick(marca,tipo,key,dmax=opt.get('dmax',2.2),seed=n).copy()
        if opt.get('cut'): s=s[:int(opt['cut']*SR)]
        s[-int(.015*SR):]*=np.linspace(1,0,int(.015*SR)); s=s/(np.max(np.abs(s))+1e-9)*10**(g/20)
        a=max(0,int(t*SR)); b=min(N,a+len(s))
        if a<N: fx[:,a:b]+=s[:b-a]
    m=music(mpath,t0,gain); vo=voice(vlines,key); vs=np.vstack([vo,vo])
    for name,mm in (('musica',m),('sem_musica',m*0)):
        mx=np.vstack([mm,mm])+fx*0.8+vs*1.0; mx=np.tanh(mx/np.max(np.abs(mx))*1.05)*0.9; sf.write(O+f'{key}_{name}.wav',mx.T,SR,subtype='FLOAT')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',O+f'{key}_{name}.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000',O+f'{key}_{name}_n.wav'],check=True)
    json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1); print(key,'ok',len(events),'efeitos')
def trans(A,wh=-16,im=-20,idx=None):
    ev=[]
    for i in (idx or range(1,len(A)-1)): ev+=[(A[i]-0.34,'whoosh',wh,{'dmax':1.6}),(A[i]+0.08,'impacto',im,{'dmax':1.4})]
    return ev
def typing(a,b,n,g=-31): return [(a+(b-a)*i/max(1,n-1),'digitacao',g,{'cut':0.06}) for i in range(n)]

# ---- Malibu (SurgiLar) ----
A=[0,3.5,9,16,23,27.5,32]
ev=trans(A,-17,-21,[1,2,3,4,5])+[(1.4,'brilho',-19,{'dmax':2.0})]
a=A[1]; ev+=[(a+2.0,'notificacao',-16,{'dmax':1.2}),(a+2.35,'whoosh',-22,{'dmax':1.2})]+[(a+3.0+i*0.15,'digitacao',-32,{'cut':0.05}) for i in range(4)]
a=A[2]; ev+=typing(a+0.3,a+1.6,9)+[(a+1.2+i*0.35,'notificacao',-23,{'dmax':0.8}) for i in range(4)]
a=A[3]; ev+=[(a+0.6+i*0.4,'papel',-26,{'cut':0.2}) for i in range(5)]+[(a+0.65+i*0.4,'impacto',-24,{'dmax':0.7}) for i in range(5)]
a=A[4]; ev+=[(a+0.1,'impacto',-14,{'dmax':2.0})]+[(a+0.8+i*0.5,'brilho',-19,{'dmax':1.6}) for i in range(3)]
a=A[5]; ev+=typing(a+0.45,a+2.2,14,-30)+[(a+2.3,'impacto',-14,{'dmax':0.5}),(a+2.9,'impacto',-15,{'dmax':1.6}),(a+2.95,'brilho',-17,{'dmax':2.0})]
vl=[(0.35,'malibu_0'),(3.9,'malibu_1'),(9.5,'malibu_2'),(16.5,'malibu_3'),(23.5,'malibu_4'),(29.4,'malibu_5')]
build('ad_malibu','surgilar',ev,ROOT+'ad/music/24.mp3',0.79,0.085,vl)

# ---- Studios ----
A=[0,3.2,8,11,15,19.5,23.5,27.5,32]
ev=trans(A,-15,-20,range(1,8))+typing(0.3,1.2,8,-32)+[(1.5,'digital',-18,{'cut':0.6})]
a=A[1]; ev+=[(a+0.5+i*0.6,'clique',-19,{'dmax':0.5}) for i in range(3)]
a=A[2]; ev+=[(a+1.2,'whoosh',-20,{'dmax':1.2}),(a+2.0,'digital',-17,{'cut':0.7}),(a+2.1,'impacto',-18,{'dmax':1.0})]
a=A[3]; ev+=[(a+0.5+i*0.22,'pop',-23,{'dmax':0.5}) for i in range(7)]+[(a+0.9+i*0.22,'clique',-25,{'dmax':0.4}) for i in range(7)]
a=A[4]; ev+=[(a+0.8,'clique',-14,{'dmax':0.5}),(a+1.3,'digital',-18,{'cut':0.6})]+[(a+1.2+i*0.25,'clique',-24,{'dmax':0.4}) for i in range(5)]+[(a+1.4+i*0.17,'pop',-27,{'dmax':0.3}) for i in range(8)]
a=A[5]; ev+=[(a+0.5+i*0.18,'pop',-23,{'dmax':0.4}) for i in range(12)]+[(a+1.0+i*0.5,'notificacao',-21,{'dmax':0.8}) for i in range(3)]+[(a+2.7,'digital',-17,{'cut':0.7})]
a=A[6]; ev+=[(a+0.1,'whoosh',-21,{'dmax':1.0}),(a+0.8,'impacto',-17,{'dmax':1.2}),(a+1.5,'digital',-19,{'cut':0.6})]
a=A[7]; ev+=typing(a+0.45,a+2.1,16,-30)+[(a+2.3,'clique',-11,{'dmax':0.6}),(a+2.9,'impacto',-15,{'dmax':1.6}),(a+2.95,'digital',-17,{'cut':0.8})]
vl=[(0.3,'studios_0'),(3.6,'studios_1'),(5.5,'studios_2'),(8.45,'studios_3'),(11.5,'studios_4'),(15.5,'studios_5'),(19.9,'studios_6'),(23.9,'studios_7'),(29.3,'studios_8')]
build('ad_studios','studios',ev,ROOT+'ad/music/570.mp3',9.47,0.08,vl)

# ---- Consulting ----
A=[0,3.4,8,11,15,19,23,27.5,32]
ev=trans(A,-16,-20,range(1,8))+[(0.4+i*0.22,'papel',-28,{'cut':0.15}) for i in range(6)]+[(1.35+i*0.12,'impacto',-27,{'dmax':0.3}) for i in range(6)]+[(2.0,'tensao',-22,{'dmax':1.4})]
a=A[1]; ev+=[(a+0.3+i*0.3,'papel',-22,{'cut':0.3}) for i in range(4)]+[(a+3.0,'whoosh',-19,{'dmax':1.2}),(a+3.3,'impacto',-20,{'dmax':1.0})]
a=A[2]; ev+=[(a+0.1,'whoosh',-19,{'dmax':1.2}),(a+1.4,'impacto',-16,{'dmax':1.6}),(a+1.5,'tensao',-22,{'dmax':1.6})]
a=A[3]; ev+=typing(a+0.6,a+2.8,24,-31)+[(a+2.9,'dinheiro',-18,{'dmax':1.6}),(a+2.9,'impacto',-19,{'dmax':1.2})]
a=A[4]; ev+=[(a+t_+0.05,'papel',-22,{'cut':0.3}) for t_ in (1.2,1.9,2.6,1.6,2.3,2.0)]+[(a+3.1,'dinheiro',-17,{'dmax':1.4})]
a=A[5]; ev+=[(a+0.7+i*0.7,'impacto',-20,{'dmax':0.8}) for i in range(3)]+[(a+0.7,'tensao',-22,{'dmax':1.2})]
a=A[6]; ev+=[(a+0.4+i*0.25,'papel',-27,{'cut':0.2}) for i in range(4)]+typing(a+1.5,a+2.5,5,-31)
a=A[7]; ev+=typing(a+0.45,a+2.1,16,-30)+[(a+2.3,'impacto',-14,{'dmax':0.5}),(a+2.9,'impacto',-15,{'dmax':1.6}),(a+2.95,'dinheiro',-19,{'dmax':1.2})]
vl=[(0.3,'consult_0'),(3.8,'consult_1'),(8.0,'consult_2'),(12.0,'consult_3'),(15.5,'consult_4'),(19.4,'consult_5'),(23.4,'consult_6'),(29.0,'consult_7')]
build('ad_consult','consulting',ev,ROOT+'ad/music/770.mp3',0.14,0.075,vl)
