import sys,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); import mix
from mix import pick,dec,SR,usados,uf
D='/tmp/claude-0/s/167829805459/scratchpad/ui/'
N=int(30.0*SR)
def music(path,t0,gain=0.11):
    m=dec(path)[int(t0*SR):int(t0*SR)+N+SR][:N].copy()
    fo=int(1.6*SR); m[-fo:]*=np.linspace(1,0,fo)**1.4; fi=int(0.12*SR); m[:fi]*=np.linspace(0,1,fi)
    return m/np.sqrt((m**2).mean()+1e-12)*gain
def build(key,marca,events,mpath,t0,gain):
    for k in [k for k,v in list(usados.items()) if v==key]: del usados[k]
    fx=np.zeros((2,N))
    for n,(t,tipo,g,*o) in enumerate(events):
        opt=o[0] if o else {}
        s=pick(marca,tipo,key,dmax=opt.get('dmax',2.2),seed=n).copy()
        if opt.get('cut'): s=s[:int(opt['cut']*SR)]
        s[-int(.015*SR):]*=np.linspace(1,0,int(.015*SR)); s=s/(np.max(np.abs(s))+1e-9)*10**(g/20)
        a=max(0,int(t*SR)); b=min(N,a+len(s)); 
        if a<N: fx[:,a:b]+=s[:b-a]
    m=music(mpath,t0,gain)
    for name,mm in (('musica',m),('sem_musica',m*0)):
        mx=np.vstack([mm,mm])+fx; mx=np.tanh(mx/np.max(np.abs(mx))*1.05)*0.9; sf.write(D+f'{key}_{name}.wav',mx.T,SR,subtype='FLOAT')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+f'{key}_{name}.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000',D+f'{key}_{name}_n.wav'],check=True)
    json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1); print(key,'ok',len(events),'efeitos')

# ---------- SurgiLar (112,3 BPM) ----------
BP=60/112.3; SL=8*BP; S=lambda i:i*SL
ev=[]
for i in range(1,7): ev+=[(S(i)-0.34,'whoosh',-15,{'dmax':1.6}),(S(i)+0.08,'impacto',-21,{'dmax':1.4})]
ev+=[(0.3+i*0.115,'digitacao',-34,{'cut':0.06}) for i in range(20)]+[(3.15,'brilho',-19,{'dmax':2.4})]
a=S(1); ev+=[(a+3.35,'notificacao',-15,{'dmax':1.6})]+[(a+0.3+i*0.09,'papel',-30,{'cut':0.15}) for i in range(6)]
a=S(2); ev+=[(a+0.55+i*0.78,'brilho',-19,{'dmax':1.6}) for i in range(5)]+[(a+0.55+i*0.78+0.1,'notificacao',-24,{'dmax':0.8}) for i in range(1,5)]
a=S(3); ev+=[(a+0.4+i*0.15,'notificacao',-24,{'dmax':0.8}) for i in range(5)]+[(a+0.7+i*0.06,'digitacao',-33,{'cut':0.05}) for i in range(22)]+[(a+2.3,'brilho',-20,{'dmax':2.0})]
a=S(4); ev+=[(a+0.9+i*0.22,'notificacao',-20,{'dmax':1.0}) for i in range(4)]
a=S(5); ev+=[(a+0.1,'impacto',-13,{'dmax':2.0}),(a+0.15,'brilho',-17,{'dmax':2.4}),(a+0.9,'impacto',-17,{'dmax':1.6})]
a=S(6); ev+=[(a+0.5+i*0.07,'digitacao',-31,{'cut':0.06}) for i in range(8)]+[(a+8*BP-0.2,'notificacao',-12,{'dmax':1.6}),(a+6*BP+0.4,'impacto',-17,{'dmax':1.6}),(a+6*BP+0.55,'brilho',-17,{'dmax':2.2})]
build('ui_surgilar','surgilar',ev,'/tmp/claude-0/s/167829805459/scratchpad/ad/music/639.mp3',2.25,0.11)

# ---------- GL12 Studios (129,2 BPM) ----------
BP=60/129.2; SL=8*BP; S=lambda i:i*SL
ev=[]
for i in range(1,8): ev+=[(S(i)-0.34,'whoosh',-15,{'dmax':1.6}),(S(i)+0.08,'impacto',-20,{'dmax':1.4})]
ev+=[(0.25+i*0.11,'clique',-32,{'cut':0.05}) for i in range(25)]+[(2.6,'digital',-15,{'cut':0.7}),(3.05,'impacto',-13,{'dmax':1.6})]
a=S(1); ev+=[(a+0.2+i*0.16,'pop',-20,{'dmax':0.6}) for i in range(8)]+[(a+2.0,'digital',-17,{'cut':0.8}),(a+3.0,'notificacao',-17,{'dmax':1.0})]
a=S(2); ev+=[(a+0.3+i*0.22,'clique',-19,{'dmax':0.5}) for i in range(5)]+[(a+1.0+i*0.5,'notificacao',-22,{'dmax':0.8}) for i in range(4)]+[(a+0.9+i*0.36,'digitacao',-30,{'cut':0.06}) for i in range(5)]
a=S(3); ev+=[(a+0.3+i*0.1,'pop',-23,{'dmax':0.5}) for i in range(7)]+[(a+1.0+i*0.1,'clique',-26,{'dmax':0.4}) for i in range(12)]
a=S(4); ev+=[(a+0.6,'clique',-14,{'dmax':0.5}),(a+1.2,'digital',-17,{'cut':0.6}),(a+1.7,'notificacao',-14,{'dmax':1.2})]
a=S(5); ev+=[(a+0.3+i*0.2,'clique',-26,{'cut':0.05}) for i in range(6)]+[(a+0.9+i*0.15,'pop',-19,{'dmax':0.5}) for i in range(4)]+[(a+1.3,'impacto',-17,{'dmax':1.4})]
a=S(6); ev+=[(a+0.1,'impacto',-12,{'dmax':2.0}),(a+0.15,'digital',-16,{'cut':0.9}),(a+0.8,'impacto',-16,{'dmax':1.4})]
a=S(7); ev+=[(a+0.5+i*0.07,'digitacao',-30,{'cut':0.06}) for i in range(10)]+[(a+4*BP*1.5-0.1,'clique',-11,{'dmax':0.6}),(a+4*BP*1.5+0.5,'impacto',-15,{'dmax':1.6}),(a+4*BP*1.5+0.6,'digital',-17,{'cut':0.8})]
build('ui_studios','studios',ev,'/tmp/claude-0/s/167829805459/scratchpad/ad/music/175.mp3',0.19,0.10)
