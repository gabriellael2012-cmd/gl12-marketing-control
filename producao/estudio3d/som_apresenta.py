"""Efeitos da apresentação da GL12 Studios, sem música. VIDEO=apresenta LIM=0.80 python3 som_apresenta.py mudo.mp4 final.mp4"""
from sons import *
S5=[0,2,4,7,9,12,14,16]
def teclas(t,n,p,db=-22,s=3):
    r=np.random.default_rng(s)
    for k in range(n): add(t+k*p,lib('ui-audio_click%d'%(1+k%5),.85+.25*r.random()),db+2*r.random(),-.25+.4*k/n,.08)
def zas(t,s=0,db=-17,sobe_=1): add(t+.02,varre(.5,*((320,3400) if sobe_ else (3600,340)),30+s,.5),db,0,.2)
def soco(t,db=-12,f=108): add(t,grave(f,42,.45,8),db,0,.15)
def pula(t,d=.4,k=0,pan=-.3): add(t,pop(300+45*k,.15,.7),-21,pan,.15);add(t+d,lib('impact-sounds_impactsoft-medium-00%d'%(k%5),1.15),-17,pan,.15)
def tim(t,f,db=-20,pan=0): add(t,sino(f,1.1),db,pan,.42)
def acorde(t,f,db=-20,g=(0,4,7,12),p=.07):
    for k,n in enumerate(g): tim(t+k*p,f*2**(n/12),db-.6*k,-.25+.17*k)
q=T
# busca vazia
add(.0,varre(.6,2400,500,1,.4),-22,.2,.2);teclas(q['tec'],11,1.15/11);add(q['tec']+.3,arrasta(1.9,2,700,2600),-31,.1,.2)
n=q['nada'];add(n,lib('interface-sounds_error-004',.8),-15,0,.2);add(n+.02,boing(150,.4),-20,.1,.2);add(n+.08,varre(.34,2200,320,4,.75),-22,.3)
add(n+.42,lib('impact-sounds_impactplank-medium-001',1.15),-14,.4,.25);add(n+.74,lib('impact-sounds_impactwood-light-002',1.2),-19,.42,.25);add(n+.92,lib('impact-sounds_impactwood-light-003',1.35),-23,.42,.25)
# logo
p=q['prazer'];add(p-.26,sobe(.3,5),-22);zas(p,1,-17);soco(p+.42,-9,118);add(p+.40,lib('impact-sounds_impactplate-medium-002',.85),-15,0,.25);acorde(p+.44,523,-20);pula(p+.04,.38,0)
for k in range(11): add(q['nome']+k*.035,pop(330*2**(S5[k%8]/12),.10,.3),-23,-.4+.08*k,.2)
soco(q['nome']+.30,-14,130);pula(q['nome']+.35,.4,1)
# site
s=q['site'];zas(s,2);add(s+.40,lib('impact-sounds_impactplate-light-002',.8),-17,0,.2)
for k in range(4): add(s+.30+k*.23,lib('interface-sounds_tick-00%d'%((1,2,4,1)[k]),.9+.1*k),-20,-.2+.15*k,.12);add(s+.30+k*.23,arrasta(.16,20+k,1500,6500),-26,0,.1)
add(q['botao'],pop(392,.16,.5),-18,0,.2);pula(s+.05,.45,2);c=q['toque'];add(c-.34,varre(.34,300,2400,8,.7),-22,-.2);add(c,lib('interface-sounds_click-003',.85),-10,0,.12);soco(c,-11,135)
add(c+.12,lib('interface-sounds_open-002',1.1),-18,.2,.2);tim(c+.14,784,-20,.2);tim(c+.24,1175,-20,.25);add(c+.34,lib('impact-sounds_impactsoft-medium-003',1.1),-18,.35,.15)
# sistema
s=q['sis'];zas(s,3,-17,0);add(s+.44,lib('impact-sounds_impactplate-light-004',.75),-17,0,.2)
for k in range(4): add(s+.2+k*.05,asas(.35,40+k),-29,(-.4,.4,-.3,.3)[k],.2)
for k in range(4): t=q['org']+k*.21+.36;add(t-.3,varre(.28,400,2600,50+k,.7),-24,(.2,-.2)[k%2]);add(t,lib('impact-sounds_impactwood-medium-00%d'%k,1.05+.06*k),-14,-.1+.07*k,.15);tim(t+.03,587*2**(S5[k]/12),-23,.2)
# vídeo
s=q['vid'];zas(s,4);c=q['clap'];add(c-.13,varre(.14,900,4200,9,.8),-20);add(c,lib('impact-sounds_impactplank-medium-004',1.25),-6,0,.3);add(c,lib('impact-sounds_impactwood-heavy-002',1.3),-9,0,.25);pula(c+.02,.32,3,.35)
y=q['play'];add(y,lib('interface-sounds_click-005',.9),-12,0,.1);add(y+.02,lib('interface-sounds_confirmation-001',.9),-22,0,.25);add(y+.2,nrm(banda(ruido(1.3,12),1800,7500)*np.sin(np.pi*tt(1.3)/1.3)),-37,0,.2);add(y+.35,arrasta(.7,13,250,1100),-29,.1,.2)
# redes
r=q['red'];zas(r,5);add(r+.48,lib('impact-sounds_impactplate-medium-001',1.1),-17,0,.2);b=r+.52+14/60
for k in range(12): add(b+k*4/60,pop(294*2**((S5[k%8]+12*(k//8))/12),.09,.35),-21,(-.3,0,.3)[k%3],.15)
for k in range(5): t=q['sempre']+k*.17;add(t,pop(494*2**(S5[k]/12),.16,.8),-18,(-.45,.45)[k%2],.25)
tim(q['sempre']+.1,988,-23);add(q['sempre']+.35,brilho(1318,.9,3),-26,.1,.4)
# a mesma busca, agora cheia
s=q['busca'];zas(s,6,-18,0);add(s+.44,lib('impact-sounds_impactsoft-heavy-001',1.0),-17,0,.15);pula(s+.1,.4,1,.35);teclas(q['tec2'],11,.95/11,-22,9);add(q['achar']-.55,sobe(.55,14),-21)
a=q['achar'];soco(a+.06,-9,120)
for k in range(3): add(a+k*.14+.12,lib('impact-sounds_impactsoft-heavy-00%d'%(k+1),.95),-13,-.15+.15*k,.15);tim(a+k*.14+.12,659*2**((0,4,7)[k]/12),-19,-.2+.2*k)
acorde(a+.55,1318,-25,(0,4,7,12),.06);pula(a+.05,.45,2,.4);pula(a+.66,.36,3,.4)
# chamada
s=q['fim'];zas(s,7,-17);add(s+.45,lib('impact-sounds_impactplate-medium-002',1.0),-16,0,.25);pula(s+.08,.5,0,0);add(q['card']+.05,varre(.4,300,2800,19,.5),-20);teclas(q['digitaA'],15,.05,-22,5)
s=q['seguir'];add(s,lib('interface-sounds_click-004',.85),-11,.3,.12);soco(s,-13,125);tim(s+.08,784,-20,.1);tim(s+.16,1175,-21,.1)
for i in range(9): t=q['letra']+i*q['dl']+.22;add(t,lib('impact-sounds_impactsoft-heavy-00%d'%(i%5),1+.05*i),-15,-.4+.1*i,.15);add(t,pop(294*2**(S5[i%8]/12),.12,.35),-21,-.4+.1*i,.2)
soco(q['letra']+.55,-10,105);acorde(q['letra']+.62,523,-20,(0,4,7,12,16),.08)
fechar()
