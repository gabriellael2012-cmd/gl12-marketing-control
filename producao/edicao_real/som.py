"""Sons da edição 'Puff Trend no parque': poucos, macios, presos a cada movimento. Voz original na frente, sem música."""
import sys,json,re,subprocess;sys.path.insert(0,'/home/user/gl12-marketing-control/producao/estudio3d')
from sons import *
import sons
F0=31.02;FIM=F0+6.75
# --- gravação real
add(.0,varre(.5,260,1500,1,.7),-25,0,.2)
for k in range(5):add(.14+k*.066,pop(300+36*k,.11,.4),-29,-.3+.12*k,.15)
add(.93,varre(.62,3200,420,2,.42),-16,.0,.1)                                   # corredor cruza a tela
add(1.28,arrasta(.42,3,2600,7800),-31,.1,.1)                                    # letra cursiva
add(2.28,lib('impact-sounds_footstep-snow-001',.62),-17,.1,.12);add(2.28,grave(84,46,.42,8),-17,.1);add(2.34,arrasta(.6,4,260,1700),-24,.1,.1)   # senta no puff
add(4.62,lib('rpg-audio_bookplace3',1.0),-19,.1,.2);add(4.62,grave(100,52,.35,9),-19)                   # Caraca!
add(5.28,arrasta(.42,5,2400,7200),-29,.1,.1);add(5.62,varre(.36,900,3800,6,.6),-29,.15,.3)
add(8.70,pop(494,.13,.4),-27,.1,.2)
for k in range(8):add(9.14+k*.028,pop(392*2**([0,2,4,7,9,12,14,16][k]/12),.10,.3),-31,-.3+.09*k,.25)
add(11.96,sino(784,1.0),-29,.1,.45);add(11.98,sino(1175,.9),-32,.2,.45)
add(14.20,varre(.16,1800,500,7,.8),-25,-.2);add(14.34,lib('impact-sounds_impacttin-medium-002',1.25),-25,-.15,.25)     # alfinete do mapa
add(17.70,lib('rpg-audio_drawknife2',1.15),-31,-.2,.15);add(18.26,pop(587,.14,.4),-26,.2,.2)
add(19.98,varre(.42,300,2400,8,.6),-22,-.2,.2);add(20.08,grave(92,44,.5,7),-16);add(20.10,lib('impact-sounds_footstep-snow-004',.7),-20)       # Puff
add(20.40,arrasta(.46,9,2400,7600),-27,.1,.1)                                 # Trend
add(21.34,lib('sci-fi-sounds_dooropen-002',1.8),-31,0,.15);add(21.34,varre(.3,600,2200,10,.5),-26)
for k,(t,f) in enumerate(((21.62,440),(21.75,494),(21.88,554),(22.0,659),(22.3,494),(22.75,523),(23.3,494),(23.9,466),(24.4,494),(24.8,523))):add(t,pop(f,.09,.25),-29,-.3+.06*k,.12)
add(24.72,sobe(.54,11),-23,0,.2)
add(25.26,grave(118,40,.9,4.5),-13,0,.25);add(25.26,lib('impact-sounds_impactglass-medium-003',.6),-19,0,.4);add(25.28,sino(1046,1.5),-20,.1,.5);add(25.33,sino(1568,1.3),-24,-.1,.5);add(25.34,brilho(1568,.9,12,6,.06),-28,.2,.5) # nota 10
add(25.94,arrasta(.28,13,300,1900),-26,.1,.1)
add(27.72,varre(.4,1800,400,14,.4),-26)
add(29.90,pop(523,.12,.3),-29);add(30.30,arrasta(.36,15,2400,7400),-28,0,.1);add(30.62,sino(988,1.0),-28,.1,.5)
# --- final
f=F0
add(f-.02,varre(.78,220,2600,20,.52),-11,-.2,.25);add(f+.06,varre(.72,500,4800,21,.5),-17,.2,.25);add(f+.10,asas(.5,22),-27,.2,.2)
add(f+.42,arrasta(.36,23,700,3800),-19,-.1,.25);add(f+.80,arrasta(.16,24,500,2600),-21,.0,.25);add(f+.90,arrasta(.42,25,600,3400),-19,.1,.25)
for a,n in((.44,392),(.80,494),(.92,587)):add(f+a,sino(n,1.5),-21,0,.5)
add(f+1.28,varre(.58,2600,500,26,.45),-19,0,.2);add(f+1.72,lib('impact-sounds_impactsoft-medium-001',.8),-17)
for k in range(8):add(f+1.60+k*.068,lib('interface-sounds_drop-00%d'%(1+k%4),.9+.05*k),-24,-.35+.1*k,.25);add(f+1.62+k*.068,pop(330*2**([0,2,4,7,9,12,14,16][k]/12),.13,.3),-25,-.35+.1*k,.3)
for k in range(6):add(f+2.14+k*.06,lib('interface-sounds_tick-00%d'%((1,2,4)[k%3]),1.1+.04*k),-28,-.25+.1*k,.2)
add(f+2.35,varre(.6,2600,6800,27,.6),-28,.1,.4);add(f+2.40,brilho(1175,1.4,28,8,.055),-23,.1,.55);add(f+2.36,grave(74,38,.9,5),-15)
add(f+3.05,varre(.5,400,1500,29,.6),-25);add(f+3.32,lib('interface-sounds_open-002',.9),-25)
for k in range(9):add(f+3.72+k*.066,lib('ui-audio_click%d'%(1+k%5),.95+.05*(k%3)),-24,-.15+.03*k,.08)
add(f+4.68,lib('interface-sounds_click-003',.9),-15,.2,.1);add(f+4.76,lib('interface-sounds_confirmation-003',1.0),-19,.2,.3)
add(f+5.02,varre(.4,400,2400,30,.6),-23)
for k in range(6):add(f+5.14+k*.04,pop(392*2**([0,4,7,12,16,19][k]/12),.14,.35),-25,-.2+.08*k,.3)
add(f+5.36,asas(.4,31),-26,.3,.2);add(f+5.40,varre(.5,900,4200,32,.6),-22,.3,.3);add(f+5.62,sino(784,1.1),-20,.1,.5);add(f+5.64,sino(1175,1.1),-23,.1,.5);add(f+5.62,grave(82,40,.6,6),-14)
# --- mistura
N=int(FIM*SR);dry=np.zeros((N,2));wet=np.zeros((N,2))
for t,x,db,pan,rev in sons.E:
    db+=8 if t>F0-.1 else (8 if db<=-24 else 5 if db<=-18 else 2)
    i=int(t*SR);x=np.asarray(x[:max(0,N-i)],float)*10**(db/20);a=(pan+1)*np.pi/4;s=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.3;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rev
r=np.random.default_rng(1);ti=tt(1.1);ir=np.stack([banda(r.normal(0,1,len(ti)),300,7000)*np.exp(-ti*6.5) for _ in'LR'],1);ir/=np.sqrt((ir**2).sum(0))
sfx=dry+np.stack([fftconvolve(wet[:,k],ir[:,k])[:N] for k in(0,1)],1)*1.6
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-af','highpass=f=85,afftdn=nr=9:nf=-38,equalizer=f=3200:t=q:w=1.1:g=1.8','voz.wav'],check=True)
v0=ler('voz.wav');v=np.zeros(N);v[:min(N,len(v0))]=v0[:N];k=int((F0-.15)*SR);e=int((F0+.75)*SR);v[k:e]*=np.cos(np.linspace(0,np.pi/2,e-k))**1.5;v[e:]=0
W=json.load(open('stt.json'))['words'];W=[w for w in W if w['type']=='word'];fala=np.concatenate([v[int(w['start']*SR):int(w['end']*SR)] for w in W]);v*=.21/np.sqrt((fala**2).mean())
h=int(.005*SR);m=np.abs(v)[:N//h*h].reshape(-1,h).max(1);o=np.zeros_like(m);c=0.
for i,q in enumerate(m):c+=(q-c)*(1-np.exp(-.005/(.012 if q>c else .16)));o[i]=c
ev=np.interp(np.arange(N),np.arange(len(m))*h,o);S=sfx*(1-.40*np.clip(ev/.45,0,1))[:,None]
mix=(v[:,None]*.95+S).astype(np.float32);mix.tofile('mix.f32');RAW=['-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32']
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner',*RAW,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]);g=-14-I+float(sys.argv[3] if len(sys.argv)>3 else .3)
subprocess.run(['ffmpeg','-v','error','-y',*RAW,'-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000',sys.argv[2]],check=True)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print(len(sons.E),'efeitos; voz - efeito (dB), piores:',sorted((round(float(db(v[int(w['start']*SR):int(w['end']*SR)])-db(S[int(w['start']*SR):int(w['end']*SR)])),1),w['text']) for w in W if w['end']-w['start']>.02)[:12])
json.dump(sorted(sons.usados),open('usados.json','w'))
