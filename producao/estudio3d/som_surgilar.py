"""SurgiLar: ferro, couro, tecido, bolinhas de isopor e vidro — tudo macio. VIDEO=surgilar som_surgilar.py mudo.mp4 final.mp4"""
from sons import *
r=np.random.default_rng(11)
def couro(k,tom=1.0): return lib(('rpg-audio_handlesmallleather','rpg-audio_handlesmallleather2','rpg-audio_clothbelt2','rpg-audio_cloth2')[k%4],tom)
def graos(d,n,s,a=2500,b=9500,forma=None):  # chuva de bolinhas de isopor
    q=np.random.default_rng(s);y=np.zeros(int((d+.08)*SR));e=np.exp(-tt(.03)*190)
    for _ in range(n):
        u=q.random();u=u if forma is None else forma(u);i=int(u*d*SR);f=q.uniform(a,b);y[i:i+len(e)]+=np.sin(6.2832*f*tt(.03))*e*q.uniform(.2,1)
    return nrm(y+.25*banda(ruido(d+.08,s),1800,7000)[:len(y)]*np.abs(y).max()*np.sin(np.pi*np.linspace(0,1,len(y)))**.6)
def vidro(k,tom=1.0): return lib('impact-sounds_impactglass-light-00%d'%((0,3,4)[k%3]),tom)
# 1 peso de 160 kg
add(.0,varre(.42,900,180,1,.85),-17,0,.15);add(T['bate'],grave(70,30,1.0,4),-9,0,.25);add(T['bate'],lib('impact-sounds_impactsoft-medium-000',.6),-12,0,.2);add(T['bate']+.01,lib('impact-sounds_impactmetal-heavy-000',.7),-18,0,.35);add(T['bate']+.05,couro(0,.7),-15)
for k in range(4): add(T['bate']+.55+k*.45,couro(k+1,.75+.06*k),-20-k,(-.25,.25)[k%2],.2)
add(T['solta']-.02,boing(105,.6),-15);add(T['solta'],couro(1,.9),-14);add(T['solta']+.05,varre(.6,200,2600,2,.35),-16,.3);add(T['solta']+.12,lib('impact-sounds_impactmetal-light-002',.6),-24,.4,.4)
# 2 zíper dá a volta e abre
z=arrasta(T['abre']-T['ziper'],3,1800,7500)*(1+.6*np.sign(np.sin(6.2832*52*tt(T['abre']-T['ziper']))));add(T['ziper'],nrm(z),-16,.2,.12)
add(T['abre'],varre(.45,350,4200,4,.35),-16);add(T['abre']+.05,couro(2),-15);add(T['abre']+.2,graos(.35,40,5),-24)
# 3 flocos sobem para o pote
add(T['jorra'],suga(.75,6),-17,0,.25);add(T['jorra']+.45,graos(T['cheio']-T['jorra']-.35,620,7,forma=lambda u:u**.75),-14,0,.18);add(T['jorra']+.02,vidro(0,.8),-19,0,.3)
for k in range(7): add(T['jorra']+.7+k*.17,sino(520+55*k,.3),-30,0,.3)
add(T['cheio'],sino(1046,1.2),-19,0,.45);add(T['cheio']+.02,vidro(1,.7),-19,0,.3)
# 4 dez partes
add(T['dez'],varre(.6,400,3600,8,.5),-18);add(T['dez']+.05,graos(.6,160,9),-20)
for k in range(10): add(T['dez']+.42+k*.035,pop(300+22*k,.12,.5),-22,-.35+.08*k,.2)
for k in range(8): add(T['oito']+k*.045,pop(392*2**([0,2,4,7,9,12,14,16][k]/12),.16,.35),-17,(-.45+.3*(k%4)),.25);add(T['oito']+k*.045,graos(.08,12,20+k),-26,(-.45+.3*(k%4)))
for k in range(2): add(T['duas']+k*.09,pop(196+36*k,.24,.3),-13,(-.2,.2)[k],.25);add(T['duas']+k*.09,lib('impact-sounds_footstep-snow-003',1+.1*k),-18,(-.2,.2)[k])
# 5 volta para dentro, fecha, alguém senta
add(T['volta'],varre(.7,3200,350,12,.5),-17);add(T['volta']+.2,graos(.5,320,13),-15);add(T['fecha'],couro(3,.8),-12);add(T['fecha']+.12,nrm(arrasta(.28,14,1800,7000)),-21,-.2)
s=T['senta'];add(s-.3,varre(.32,700,220,15,.8),-19);add(s,lib('impact-sounds_footstep-carpet-000',.6),-9,0,.15);add(s,grave(82,40,.5,7),-11);add(s+.03,couro(0,.85),-12);add(s+.04,graos(.35,90,16,1500,6000),-25)
d=T['deita'];add(d,couro(1,.75),-13,-.1);add(d+.1,varre(.7,160,900,17,.4),-19);add(d+.12,graos(.6,150,18,1500,6000),-22);add(d+.55,couro(2,.8),-19,.2)
# 6 detalhes: couro, costura, zíper
add(T['fora'],varre(.8,250,2400,19,.6),-18,0,.2);add(T['couro']-.05,arrasta(.55,20,250,1900),-17,.1);add(T['couro']+.1,couro(3),-18)
n=int((T['zfecha']-T['costura'])/.092)
for k in range(n): add(T['costura']+k*.092,lib('impact-sounds_impactgeneric-light-00%d'%((0,1,2,4)[k%4]),1.7+.05*(k%5)),-23,(-.15,.15)[k%2],.08);add(T['costura']+k*.092+.03,arrasta(.05,40+k,2500,8000),-29,(-.15,.15)[k%2],.05)
zz=T['some']-T['zfecha']+.1;add(T['zfecha']-.1,nrm(arrasta(zz,21,1500,7800)*(1+.6*np.sign(np.sin(6.2832*46*tt(zz))))),-16,.2,.1);add(T['some']-.02,lib('rpg-audio_metalclick',1.2),-16,.15,.15)
add(T['some']+.05,varre(.7,300,3000,22,.45),-16,0,.25)
# 7 balança: 5 kg
g=T['gancho'];add(g,varre(.4,500,1800,23,.6),-22,.1);add(g+.28,lib('impact-sounds_impactmetal-light-002',1.1),-18,.05,.3);add(T['ergue'],couro(1,1.1),-19);add(T['ergue']+.02,lib('rpg-audio_creak1',1.4),-23,.1)
for k in range(7): add(T['ergue']+.06+k*.062,lib('interface-sounds_click-00%d'%(2+k%4),1.2),-25,.1,.1)
add(T['cinco'],sino(880,1.1),-17,0,.4);add(T['cinco'],pop(440,.14),-20)
# 8 sala / quarto
add(T['larga'],lib('rpg-audio_metalclick',.9),-15,.05);add(T['larga']+.30,lib('impact-sounds_impactsoft-medium-000',.8),-10);add(T['larga']+.30,grave(88,42,.45,8),-11);add(T['larga']+.33,couro(2,.95),-18)
for k in range(4): add(T['sala']-.02+k*.07,pop(330+50*k,.14,.45),-19,(.3,-.5,.5,0)[k],.2);add(T['sala']+.03+k*.07,lib('impact-sounds_impactwood-light-00%d'%((0,1,4)[k%3]),.9+.08*k),-20,(.3,-.5,.5,0)[k],.2)
add(T['gira']-.05,couro(0,1.1),-17);add(T['gira'],varre(.55,250,3000,24,.5),-14,0,.2);add(T['quarto'],lib('impact-sounds_impactsoft-medium-000',.85),-10);add(T['quarto'],grave(92,42,.45,8),-11)
for k in range(4): add(T['quarto']-.10+k*.07,pop(294+44*k,.14,.45),-20,(.2,-.5,.5,0)[k],.25)
add(T['quarto']+.2,brilho(1175,1.1,3,5,.07),-27,.2,.5)
add(T['marca'],varre(.45,900,250,25,.4),-19)
# 9 feito à mão, marca, chamada
m=T['mao'];add(m,couro(1,1.15),-17);add(m+.02,varre(.4,300,2400,26,.5),-19);add(m+.4,lib('impact-sounds_footstep-carpet-000',.75),-13)
l=T['logo'];add(l,varre(.7,300,3600,27,.55),-17,0,.3);add(l+.4,vidro(2,.75),-20,0,.45);add(l+.40,sino(659,1.8),-19,-.1,.5);add(l+.46,sino(988,1.8),-21,.1,.5);add(l+.42,grave(80,38,.7,5),-14)
add(T['cta'],varre(.45,400,3000,28,.6),-19)
for i in range(6): add(T['site']+i*T['dl']+.22,lib('impact-sounds_impactwood-light-00%d'%((0,1,4)[i%3]),.6+.05*i),-14,-.35+.14*i,.18);add(T['site']+i*T['dl']+.22,grave(120+6*i,60,.2,14),-19)
add(T['seta'],pop(500,.13),-20);add(T['card']+.05,varre(.4,350,2600,29,.5),-21);add(T['card']+.2,lib('impact-sounds_impactplate-light-002',.8),-20,0,.25)
for k in range(9): add(T['digitaA']+k*.075,lib('ui-audio_click%d'%(1+k%5),.9+.1*r.random()),-23+2*r.random(),-.3+.04*k,.08)
s=T['seguir'];add(s-.4,varre(.4,1600,300,30,.8),-21,.3);add(s,lib('impact-sounds_impactsoft-medium-000',1.0),-11,.3);add(s,lib('interface-sounds_click-004',.8),-13,.3,.1);add(s+.06,sino(784,1.2),-19,.1,.45);add(s+.13,sino(1175,1.3),-20,.1,.45);add(s+.34,couro(0,1.3),-20,.2);add(s+.82,lib('impact-sounds_footstep-carpet-000',.9),-14)
fechar()
