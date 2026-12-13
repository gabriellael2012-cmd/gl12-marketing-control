import sys,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/tmp/claude-0/s/815608901319/scratchpad/story'); import mix
from mix import pick,dec,SR,usados,uf
D='/tmp/claude-0/s/815608901319/scratchpad/ui/'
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


BP=60/112.3; SL=8*BP; S=lambda i:i*SL
ev=[]
for i in range(1,7): ev+=[(S(i)-0.34,'whoosh',-16,{'dmax':1.6}),(S(i)+0.08,'impacto',-20,{'dmax':1.4})]
ev+=[(0.05,'tensao',-23,{'dmax':2.0})]+[(0.4+i*0.13,'papel',-31,{'cut':0.12}) for i in range(6)]
ev+=[(1.5+i*0.16+0.05,'impacto',-23,{'dmax':0.5,'cut':0.3}) for i in range(1,5)]+[(3.1,'impacto',-14,{'dmax':1.8})]
a=S(1); ev+=[(a+0.6+i*0.1,'digitacao',-31,{'cut':0.06}) for i in range(12)]+[(a+0.7+i*0.35,'papel',-27,{'cut':0.15}) for i in range(4)]+[(a+2.4,'dinheiro',-17,{'dmax':1.6}),(a+2.4,'impacto',-19,{'dmax':1.4})]
a=S(2); ev+=[(a+1.7,'papel',-22,{'cut':0.35}),(a+2.3,'papel',-22,{'cut':0.35}),(a+2.7,'papel',-22,{'cut':0.35}),(a+2.2,'impacto',-23,{'dmax':0.6}),(a+2.8,'impacto',-21,{'dmax':0.6}),(a+3.2,'impacto',-17,{'dmax':1.2}),(a+3.2,'tensao',-23,{'dmax':1.2})]
a=S(3); ev+=[(a+0.5,'dinheiro',-20,{'dmax':1.6})]+[(a+0.9+i*0.1,'digitacao',-30,{'cut':0.05}) for i in range(7)]+[(a+3.0,'tensao',-17,{'dmax':1.4}),(a+3.05,'impacto',-18,{'dmax':1.0})]
a=S(4); ev+=[(a+0.6+i*0.55,'impacto',-21,{'dmax':0.7}) for i in range(4)]+[(a+0.55+i*0.55,'papel',-27,{'cut':0.2}) for i in range(4)]
a=S(5); ev+=[(a+0.1,'impacto',-12,{'dmax':2.0}),(a+0.15,'tensao',-19,{'dmax':2.0}),(a+0.9,'impacto',-17,{'dmax':1.6})]
a=S(6); ev+=[(a+0.45+i*0.14,'digitacao',-30,{'cut':0.06}) for i in range(16)]+[(a+3-0.1,'impacto',-14,{'dmax':0.5}),(a+3+0.7,'impacto',-15,{'dmax':1.6}),(a+3+0.75,'dinheiro',-20,{'dmax':1.2})]
build('ui_consult','consulting',ev,'/tmp/claude-0/s/815608901319/scratchpad/ad/music/652.mp3',5.83,0.10)
