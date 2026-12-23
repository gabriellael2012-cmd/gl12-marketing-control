"""Efeitos dos vídeos da ProDiet (v1, v2): cada som preso a um movimento. Sem música. VIDEO=v1 som.py saida.wav"""
import sys,json,re,subprocess;sys.path.insert(0,'/home/user/gl12-marketing-control/producao/estudio3d')
from sons import *
import sons
I=json.load(open(f'{V}/info.json'));F0={'v1':38.55,'v2':39.72}[V];FIM=F0+6.75;C=[(s[0]-1)/30 for s in I['seg'][1:]]
S5=[0,2,4,7,9,12,14,16]
def serifa(t,n,db=-19,a=0,snd=None):  # palavra grande chegando letra por letra
    add(t-.06,varre(.34,300,2100,int(t*10),.6),db-3,-.15,.2);add(t+.02,grave(92+a,46,.4,8),db+2)
    if snd:add(t+.04,lib(*snd),db-1,.05,.25)
    for k in range(n):add(t+.03+k*.04,pop(330*2**(S5[k%8]/12),.09,.3),db-10,-.3+.08*k,.2)
def pena(t,d,s,db=-26):  # letra cursiva se escrevendo
    add(t,arrasta(d,s,2300,7000+s*40),db,.1,.12);add(t+d*.8,sino(880*2**(S5[s%8]/12),.8),db-4,.15,.5)
def chicote(t,k):
    a,b=((500,5200),(4200,420),(350,3400),(5200,700))[k%4];add(t-.17,varre(.36,a,b,40+k,.5),-13,(-.35,0,.35,0)[k%4],.18);add(t,lib(('impact-sounds_impactsoft-heavy-001','rpg-audio_cloth3','impact-sounds_impactsoft-heavy-003','rpg-audio_cloth4')[k%4],.9),-17,0,.15)
for k,t in enumerate(C):chicote(t,k+(V=='v2')*1)
if V=='v1':
    pena(.12,.55,3,-24);serifa(1.32,7,-17,0,('impact-sounds_impactwood-heavy-002',.8))
    for k in range(4):add(.35+k*.52,lib('rpg-audio_footstep0%d'%(5+k),1.1),-27,(-.1,.1)[k%2],.2)       # ela vem andando
    add(3.92,grave(120,40,.8,5),-10,0,.25);add(3.92,lib('impact-sounds_impactglass-heavy-003',.65),-21,0,.4);add(3.95,sino(784,1.4),-22,.1,.5);pena(4.44,.45,5)
    for k in range(6):add(4.70+k*.075,lib('impact-sounds_footstep-carpet-00%d'%(k%5),.7+.05*k),-24,-.4+.16*k,.2)       # puffs um a um na virada
    add(8.75,varre(.5,250,2600,7,.7),-22);add(8.78,lib('rpg-audio_bookplace3',.9),-19)
    for k in range(4):add(9.51+k*.24,pop(392*2**((0,4,7,12)[k]/12),.14,.45),-22+k,-.2+.13*k,.25)            # cada vez mais: sobe
    add(11.47,lib('impact-sounds_impactwood-light-002',.8),-23);pena(14.11,.34,9);serifa(14.43,8,-20,8)
    serifa(17.12,7,-17,6,('impact-sounds_impactbell-heavy-004',1.6));pena(17.68,.46,11);add(18.96,varre(.32,1700,400,12,.4),-25)
    serifa(19.32,4,-16,12,('impact-sounds_footstep-snow-004',.62));pena(19.66,.42,2)
    for k in range(8):add(20.32+k*.028,pop(392*2**(S5[k]/12),.10,.3),-27,-.3+.09*k,.25)
    serifa(22.04,6,-18,4,('rpg-audio_handlesmallleather',.85));add(22.1,arrasta(.5,20,250,1900),-22,-.1,.1);pena(22.77,.38,6)          # corano: couro
    for k in range(11):add(24.93+k*.082,lib('impact-sounds_impactgeneric-light-00%d'%(k%5),1.7+.05*(k%5)),-19,(-.2,.2)[k%2],.08);add(24.96+k*.082,arrasta(.05,40+k,2500,8000),-25,(-.2,.2)[k%2],.05)   # máquina de costura
    add(25.95,pop(494,.13,.4),-24);add(27.17,lib('rpg-audio_metallatch',.9),-22,.1,.2);pena(27.59,.38,4)
    q=np.random.default_rng(5);y=np.zeros(int(1.0*SR));e=np.exp(-tt(.03)*190)
    for _ in range(260):i=int(q.random()**.8*.95*SR);z=np.sin(6.2832*q.uniform(2500,9000)*tt(.03))*e*q.uniform(.2,1);n=min(len(z),len(y)-i);y[i:i+n]+=z[:n]
    add(30.03,nrm(y),-20,0,.15);add(31.19,lib('impact-sounds_footstep-snow-002',.6),-19);pena(31.19,.34,7)    # flocos e espuma
    serifa(32.27,9,-17,10,('impact-sounds_impacttin-medium-001',1.2));pena(33.37,.5,10);add(34.15,varre(.32,1700,380,14,.4),-25);pena(34.71,.36,1)
    add(37.81,pop(440,.12,.4),-23);add(38.15,lib('interface-sounds_click-004',.9),-15,0,.12);add(38.17,sino(988,.9),-22,.1,.4)
else:
    pena(.08,.55,3,-22);serifa(1.24,12,-17,0,('impact-sounds_impactwood-heavy-003',.8));add(2.6,varre(.32,1700,380,14,.4),-24)
    for k in range(3):add(.7+k*.6,lib('rpg-audio_footstep0%d'%(7+k),1.1),-27,(-.1,.1)[k%2],.2)
    add(4.60,lib('rpg-audio_bookplace3',1.05),-20);add(4.60,varre(.4,400,2400,6,.6),-24);add(5.22,sino(1046,1.1),-23,.1,.5);add(5.22,pop(523,.15,.4),-22)
    serifa(7.10,4,-16,12,('impact-sounds_footstep-snow-004',.62));pena(7.48,.42,2);add(8.42,varre(.3,1700,400,13,.4),-26)
    for k in range(8):add(8.44+k*.028,pop(392*2**(S5[k]/12),.10,.3),-27,-.3+.09*k,.25)
    serifa(10.19,5,-17,6,('impact-sounds_impactwood-medium-002',.8));add(10.27,lib('impact-sounds_impactwood-medium-004',1.0),-19,.2,.25);pena(10.95,.55,11);add(12.15,varre(.32,1700,400,12,.4),-25)
    add(12.41,varre(.16,1600,500,21,.8),-22,.3);add(12.55,lib('impact-sounds_impactplate-light-002',1.1),-20,.3,.3);add(12.55,pop(494,.15,.45),-19,.3,.2)
    add(13.59,varre(.16,1500,420,22,.8),-22,-.3);add(13.73,lib('impact-sounds_impactplate-light-004',.85),-20,-.3,.3);add(13.73,pop(370,.16,.45),-18,-.3,.2)
    add(15.21,lib('rpg-audio_handlesmallleather2',.85),-19,-.1,.15);pena(15.89,.38,4);add(17.73,pop(587,.13,.35),-24);pena(19.31,.44,8)
    serifa(20.21,8,-18,4,('impact-sounds_footstep-carpet-003',.6));pena(21.12,.5,6);add(22.3,varre(.32,1500,380,15,.4),-26)
    add(24.55,varre(.6,350,3400,27,.5),-17,-.1,.25)
    for a,n in((.0,392),(.24,494),(.34,587),(.52,784)):add(24.55+a,sino(n,1.4),-19,-.1+.4*a,.5)
    for k in range(8):add(24.71+k*.04,lib('interface-sounds_drop-00%d'%(1+k%4),.95+.05*k),-23,-.35+.1*k,.25)
    serifa(26.77,9,-17,10,('impact-sounds_impacttin-medium-004',1.15));pena(27.77,.5,10);add(28.88,lib('impact-sounds_impactwood-light-003',.85),-20);add(28.72,varre(.32,1700,380,16,.4),-25)
    add(32.52,varre(.16,1800,500,7,.8),-19,-.2);add(32.68,lib('impact-sounds_impacttin-medium-002',1.25),-19,-.15,.25);pena(33.97,.38,5)
    add(35.39,pop(440,.12,.4),-23);add(35.97,lib('interface-sounds_click-004',.9),-15,0,.12);add(36.0,sino(988,.9),-22,.1,.4)
    add(37.49,varre(.36,300,2200,18,.6),-22);add(37.50,grave(96,46,.4,8),-17);pena(37.99,.38,9);add(38.35,brilho(1318,.8,12,5,.06),-28,.2,.5)
f=F0  # final novo, igual ao padrão da marca
def fa(a,x,db,pan=0,rev=.12):add(f+a,x,db+3,pan,rev)
fa(-.02,varre(.78,220,2600,20,.52),-11,-.2,.25);fa(.06,varre(.72,500,4800,21,.5),-17,.2,.25);fa(.10,asas(.5,22),-27,.2,.2)
fa(.42,arrasta(.36,23,700,3800),-19,-.1,.25);fa(.80,arrasta(.16,24,500,2600),-21,0,.25);fa(.90,arrasta(.42,25,600,3400),-19,.1,.25)
for a,n in((.44,392),(.80,494),(.92,587)):fa(a,sino(n,1.5),-21,0,.5)
fa(1.28,varre(.58,2600,500,26,.45),-19,0,.2);fa(1.72,lib('impact-sounds_impactsoft-medium-001',.8),-17)
for k in range(8):fa(1.60+k*.068,lib('interface-sounds_drop-00%d'%(1+k%4),.9+.05*k),-24,-.35+.1*k,.25);fa(1.62+k*.068,pop(330*2**(S5[k]/12),.13,.3),-25,-.35+.1*k,.3)
for k in range(6):fa(2.14+k*.06,lib('interface-sounds_tick-00%d'%((1,2,4)[k%3]),1.1+.04*k),-28,-.25+.1*k,.2)
fa(2.35,varre(.6,2600,6800,27,.6),-28,.1,.4);fa(2.40,brilho(1175,1.4,28,8,.055),-23,.1,.55);fa(2.36,grave(74,38,.9,5),-15);fa(3.05,varre(.5,400,1500,29,.6),-25);fa(3.32,lib('interface-sounds_open-002',.9),-25)
for k in range(9):fa(3.72+k*.066,lib('ui-audio_click%d'%(1+k%5),.95+.05*(k%3)),-24,-.15+.03*k,.08)
fa(4.68,lib('interface-sounds_click-003',.9),-15,.2,.1);fa(4.76,lib('interface-sounds_confirmation-003',1.0),-19,.2,.3);fa(5.02,varre(.4,400,2400,30,.6),-23)
for k in range(6):fa(5.14+k*.04,pop(392*2**([0,4,7,12,16,19][k]/12),.14,.35),-25,-.2+.08*k,.3)
fa(5.36,asas(.4,31),-26,.3,.2);fa(5.40,varre(.5,900,4200,32,.6),-22,.3,.3);fa(5.62,sino(784,1.1),-20,.1,.5);fa(5.64,sino(1175,1.1),-23,.1,.5);fa(5.62,grave(82,40,.6,6),-14)
N=int(FIM*SR);dry=np.zeros((N,2));wet=np.zeros((N,2))
for t,x,db,pan,rev in sons.E:
    db+=5 if t>F0-.1 else 3;i=int(t*SR);x=np.asarray(x[:max(0,N-i)],float)*10**(db/20);a=(pan+1)*np.pi/4;s=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.3;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rev
r=np.random.default_rng(1);ti=tt(1.1);ir=np.stack([banda(r.normal(0,1,len(ti)),300,7000)*np.exp(-ti*6.5) for _ in'LR'],1);ir/=np.sqrt((ir**2).sum(0))
sfx=dry+np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in(0,1)],1)*1.6
v0=ler(f'{V}/voz.wav');v=np.zeros(N);n=min(N,len(v0));v[:n]=v0[:n];W=[w for w in I['w'] if w['e']-w['s']>.03];fala=np.concatenate([v[int(w['s']*SR):int(w['e']*SR)] for w in W]);v*=.21/np.sqrt((fala**2).mean())
h=int(.005*SR);m=np.abs(v)[:N//h*h].reshape(-1,h).max(1);o=np.zeros_like(m);c=0.
for i,q in enumerate(m):c+=(q-c)*(1-np.exp(-.005/(.012 if q>c else .16)));o[i]=c
ev=np.interp(np.arange(N),np.arange(len(m))*h,o);S=sfx*(1-.40*np.clip(ev/.45,0,1))[:,None];mix=(v[:,None]*.95+S).astype(np.float32);mix.tofile(f'{V}/mix.f32');RAW=['-f','f32le','-ar',str(SR),'-ac','2','-i',f'{V}/mix.f32']
L=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner',*RAW,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
subprocess.run(['ffmpeg','-v','error','-y',*RAW,'-af',f'volume={-14-L+.4}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000',sys.argv[1]],check=True)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);R=sorted((round(float(db(v[int(w['s']*SR):int(w['e']*SR)])-db(S[int(w['s']*SR):int(w['e']*SR)])),1),w['w'],w['s']) for w in W);print(V,len(sons.E),'efeitos; voz-efeito piores',R[:9],'mediana',R[len(R)//2][0])
json.dump(sorted(sons.usados),open(f'{V}/usados.json','w'))
