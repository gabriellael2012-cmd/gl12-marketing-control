"""Caixa de sons dos vídeos 3D: sintetizadores, biblioteca, mistura com a voz. VIDEO=<nome> escolhe public/<nome>/ e voz/<nome>/."""
import os,sys,json,glob,subprocess,re,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
SR=48000;LIB='/home/user/sfx/biblioteca';V=os.environ.get('VIDEO','');PUB=f'public/{V}/' if V else 'public/';T=json.load(open(PUB+'tempos.json'));F=json.load(open(PUB+'fala.json'))
def ler(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy();return x
usados=set()
def lib(n,tom=1.0):
    h=sorted(glob.glob(f'{LIB}/**/kenney_{n}.wav',recursive=True))
    if not h: raise SystemExit('não achei '+n)
    usados.add(n);x=ler(h[0]);x=x/(np.abs(x).max()+1e-9)
    return x if tom==1 else np.interp(np.arange(0,len(x)-1,tom),np.arange(len(x)),x).astype(np.float32)
nrm=lambda y:(y/(np.abs(y).max()+1e-9)).astype(np.float32)
tt=lambda d:np.arange(int(d*SR))/SR
def ruido(d,s): return np.random.default_rng(s).normal(0,1,int(d*SR))
def banda(x,a,b): return sosfilt(butter(2,[a,b],'bandpass',fs=SR,output='sos'),x)
def varre(d,f0,f1,s,pico=.5,larg=.9):  # vento que abre e fecha
    t=tt(d);x=ruido(d,s);u=t/d;env=np.where(u<pico,(u/pico)**2,((1-u)/(1-pico))**1.6);y=np.zeros_like(x);bs=np.geomspace(f0,f1,9)
    pos=np.where(u<pico,u/pico,1-(u-pico)/(1-pico)*.6)*8
    for i,f in enumerate(bs): y+=banda(x,f*.72,min(f*1.38,22000))*np.exp(-((pos-i)/larg)**2)
    return nrm(y*env)
def sino(f,d,part=((1,1,5),(2.01,.5,7),(2.76,.45,9),(5.4,.25,14),(8.9,.12,22))):
    t=tt(d);return nrm(sum(a*np.sin(6.2832*f*r*t+i)*np.exp(-k*t) for i,(r,a,k) in enumerate(part))*np.minimum(1,t/.002))
def brilho(f,d,s=0,n=7,passo=.05): 
    t=tt(d);r=np.random.default_rng(s);esc=[1,1.122,1.26,1.498,1.682,2,2.245,2.52,2.997]
    return nrm(sum(np.sin(6.2832*f*esc[k%9]*np.maximum(0,t-k*passo))*np.exp(-9*np.maximum(0,t-k*passo))*(t>=k*passo)*(.9**k) for k in range(n)))
def pop(f=520,d=.16,q=.5): t=tt(d);return nrm(np.sin(6.2832*np.cumsum(f*(1+q*np.exp(-t*40)*-1+q*t/d))/SR)*np.exp(-t*26)*np.minimum(1,t/.002))
def boing(f,d=.42): t=tt(d);return nrm(np.sin(6.2832*np.cumsum(f*(1+.35*np.sin(6.2832*(16-14*t)*t)*np.exp(-6*t)))/SR)*np.exp(-8*t))
def grave(f0=110,f1=42,d=.55,k=6): t=tt(d);return nrm(np.sin(6.2832*np.cumsum(f1+(f0-f1)*np.exp(-t*16))/SR)*np.exp(-k*t)*np.minimum(1,t/.003))
def sobe(d,s): t=tt(d);u=t/d;x=ruido(d,s);y=sum(banda(x,f*.8,f*1.25)*np.exp(-((u*7-i)/1.2)**2) for i,f in enumerate(np.geomspace(250,9000,8)));y=y/np.abs(y).max()+.25*np.sin(6.2832*np.cumsum(160+700*u**2)/SR);return nrm(y*u**2*np.minimum(1,(1-u)*40))
def asas(d,s): t=tt(d);return nrm(banda(ruido(d,s),700,4200)*np.maximum(0,np.sin(6.2832*17*t))**2*np.sin(np.pi*t/d))
def suga(d,s): return varre(d,300,5200,s,.86)
def arrasta(d,s,a=900,b=5000): t=tt(d);return nrm(banda(ruido(d,s),a,b)*np.sin(np.pi*t/d)**.7*(1+.5*np.sin(6.2832*31*t)))
def pulinho(i): return pop(330+60*(i%4),.13,.8)
E=[]
def add(t,x,db,pan=0.,rev=.12,ant=0.): E.append((max(0,t-ant),x,db,pan,rev))
def fechar():
    N=int((T['FIM'])*SR);dry=np.zeros((N,2));wet=np.zeros((N,2))
    for t,x,db,pan,rev in E:
        i=int(t*SR);x=np.asarray(x[:max(0,N-i)],float)*10**(db/20);a=(pan+1)*np.pi/4;st=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.3;dry[i:i+len(x)]+=st;wet[i:i+len(x)]+=st*rev
    r=np.random.default_rng(1);ti=tt(1.1);ir=np.stack([banda(r.normal(0,1,len(ti)),300,7000)*np.exp(-ti*6.5) for _ in 'LR'],1);ir/=np.sqrt((ir**2).sum(0))
    sfx=dry+np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in (0,1)],1)*1.6
    vz=ler(f'voz/{V}/voz.wav' if V else 'voz/voz.wav');vz=sosfilt(butter(2,75,'highpass',fs=SR,output='sos'),vz);v=np.zeros(N);v[:min(N,len(vz))]=vz[:N]
    def env(x,at=.012,re=.14):  # segue o volume da voz
        e=np.abs(x);h=int(.005*SR);m=e[:len(e)//h*h].reshape(-1,h).max(1);o=np.zeros_like(m);c=0.
        for i,q in enumerate(m): c+=(q-c)*(1-np.exp(-.005/(at if q>c else re)));o[i]=c
        return np.interp(np.arange(len(x)),np.arange(len(m))*h,o)
    ev=env(v);g=1/(1+ (ev/.12)**2*0.0+0);comp=np.where(ev>.18,(ev/.18)**-.35,1.);v=v*comp;v*=.21/np.sqrt((v[np.abs(v)>.01]**2).mean())
    duck=1-.42*np.clip(env(v)/.18,0,1);mixd=v[:,None]*.92+sfx*duck[:,None]*.95
    for nm,x in (('mix',mixd),('sfx',sfx*duck[:,None]*.95),('v',np.repeat(v[:,None]*.92,2,1))): x.astype(np.float32).tofile(f'saida/{nm}{V}.f32')
    RAW=['-f','f32le','-ar',str(SR),'-ac','2','-i',f'saida/mix{V}.f32']
    m=subprocess.run(['ffmpeg','-hide_banner',*RAW,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',m)[-1]);ga=-14-I+.4
    subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],*RAW,'-map','0:v','-map','1:a','-af',f'volume={ga}dB,aresample=192000,alimiter=limit={os.environ.get('LIM','0.84')}:attack=2:release=60:level=false,aresample=48000','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',sys.argv[2]],check=True)
    json.dump(sorted(usados),open(f'saida/usados{V}.json','w'));print(len(E),'efeitos |',len(usados),'sons da biblioteca | ganho',round(ga,1))
    def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
    S=(sfx*duck[:,None]*.95);R_=[]
    for ln in F['linhas']:
        for w in ln['words']:
            a,b=int(w['s']*SR),int(w['e']*SR);R_.append((round(db(v[a:b])*1.0-db(S[a:b]),1),w['w'],w['s']))
    print('voz menos efeito (dB), piores palavras:',sorted(R_)[:12])
