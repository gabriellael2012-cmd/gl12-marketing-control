"""GL12 Studios, dicas de edição: claquete, rebobinar, corte, porta, sino que toca antes de aparecer. VIDEO=edicao som_edicao.py mudo.mp4 final.mp4"""
from sons import *
r=np.random.default_rng(7)
def passo(k,tom=1.0): return lib('impact-sounds_footstep-grass-00%d'%(k%5),tom)
def fita(d,s,sobe_=False):  # fita rebobinando
    t=tt(d);u=t/d;f=np.where(np.ones_like(u)>0,500+1500*np.sin(np.pi*u),0);x=np.sin(6.2832*np.cumsum(f)/SR+2.5*np.sin(6.2832*37*t));return nrm((x*.5+banda(ruido(d,s),900,6000)*.5/3)*(.6+.4*np.sign(np.sin(6.2832*24*t)))*np.sin(np.pi*u)**.4)
SINO=lib('impact-sounds_impactbell-heavy-001',1.35)
def campainha(t,db): add(t,sino(1568,2.2,((1,1,2.6),(2.0,.55,4),(2.98,.4,6),(4.1,.25,9),(5.4,.15,13))),db,0,.35);add(t,lib('interface-sounds_click-003'),db-6);add(t,SINO,db-12,0,.3)
# 1 claquete caindo, CLAC
add(.0,varre(.42,2600,300,1,.8),-14,0,.15);c=T['clac'];add(c,lib('rpg-audio_chop',1.1),-8,-.15,.2);add(c,lib('impact-sounds_impactwood-light-001',1.0),-8,-.15,.2);add(c,grave(110,42,.4,8),-10);add(c+.03,passo(0,.8),-13,.35)
add(T['aponta']+.05,pop(700,.09),-22,.4);add(T['aponta']+.35,lib('impact-sounds_impactwood-light-000',1.3),-17,-.2);add(1.5,pop(880,.08),-25,.35);add(1.62,pop(990,.08),-25,.35)
# rebobina
v=T['volta'];add(v,fita(T['para']-v,2),-19,0,.12);add(v,lib('interface-sounds_glitch-001'),-20,-.2);add(v+.45,lib('impact-sounds_impactwood-light-004',1.2),-19,-.15);add(T['para']-.02,lib('interface-sounds_click-002',.8),-13);add(T['para'],lib('interface-sounds_glitch-003'),-21,.2)
for k in range(4): add(T['quadro']+k*.03,lib('interface-sounds_select-00%d'%(1+k%2),1+.06*k),-21,(-.4,.4)[k%2],.2)
add(T['oi']-.02,pop(420,.2,.9),-15,-.3);add(T['oi']+.1,pop(620,.08),-22,-.3);add(T['fora'],lib('impact-sounds_impactsoft-medium-000',1.2),-12,.1);add(T['fora']+.02,varre(.45,500,4600,3,.3),-16,-.5)
# 2 linha do tempo
add(T['faixa'],varre(.5,250,3800,4,.6),-16,0,.2);add(T['faixa']+.4,lib('sci-fi-sounds_doorclose-000',1.4),-17,0,.15)
for k in range(8): add(T['faixa']+.5+k*.07,lib('ui-audio_switch%d'%(2+k*3),1.1),-27,-.4+.1*k,.08)
for k,n in enumerate(('c1','c2','c3')): t=T[n];add(t,lib('rpg-audio_knifeslice' if k%2==0 else 'rpg-audio_knifeslice2',1+.08*k),-10,-.35+.35*k,.12);add(t,grave(140-12*k,55,.25,12),-12,-.3+.3*k);add(t-.24,pulinho(k),-19,-.4+.35*k);add(t+.05,varre(.45,1500,250,6+k,.2),-21,-.3+.3*k)
j=T['junta'];add(j-.05,suga(.28,10),-17);add(j+.12,lib('impact-sounds_impactmetal-medium-000',1.5),-15,0,.2);add(j+.12,lib('impact-sounds_impactplate-medium-003',1.2),-15);add(j+.12,grave(120,50,.3,10),-12)
# 3 porta
p=T['porta'];add(p-.05,varre(.5,200,2200,11,.6),-17);add(p+.42,lib('impact-sounds_impactwood-heavy-000',.8) ,-11,0,.25);add(p+.42,grave(95,42,.4,8),-12);add(p+.38,passo(1,.9),-15,.4)
add(T['abre']-.1,lib('rpg-audio_metallatch',1.1),-17,.15);add(T['abre'],lib('rpg-audio_creak3',1.05),-13,-.1,.3);add(T['abre']+.1,varre(.9,250,1800,12,.5),-22,0,.3)
for k in range(6): add(T['sai']+k*.105,passo(k,1.1),-15-.8*k,.4-.08*k,.15+.04*k)
add(T['fecha']+.18,lib('rpg-audio_doorclose-1') if glob.glob(f'{LIB}/**/kenney_rpg-audio_doorclose-1.wav',recursive=True) else lib('sci-fi-sounds_doorclose-001'),-8,0,.35);add(T['fecha']+.18,grave(80,34,.7,5),-8,0,.2);add(T['fecha']+.28,varre(.45,200,1500,13,.8),-19)
# 4 som antes da imagem
add(T['preto']+.14,lib('interface-sounds_maximize-004') if glob.glob(f'{LIB}/**/kenney_interface-sounds_maximize-004.wav',recursive=True) else pop(500,.2),-18);add(T['preto']+.25,pop(380,.14),-19,.1)
add(T['som'],varre(.5,400,2600,14,.4),-17,-.3);add(T['som']+.28,lib('interface-sounds_click-004',.9),-16,-.3)
for k in range(6): add(T['som']+.3+k*.07,lib('digital-audio_pepsound%d'%(2+k%4),.8+.06*k),-30,-.3+.1*k,.2)
add(T['antes']+.02,pop(520,.12),-20,.2);add(T['toca']-.25,varre(.24,2400,200,15,.3),-22)
campainha(T['toca'],-9);campainha(T['toca2'],-10)
add(T['vulto'],grave(58,50,1.9,1.4),-20,0,.4);add(T['vulto']+.1,sobe(T['ve']-T['vulto']-.12,16),-24,0,.3)
campainha(T['ve'],-10);add(T['ve'],lib('ui-audio_switch7',.7),-13);add(T['ve']+.2,pulinho(2),-20);add(T['ve']+.55,passo(3),-17)
# 5 uma cena vira a outra
add(T['v1'],lib('rpg-audio_cloth1',1.2),-13);add(T['v1']+.02,varre(.6,300,4200,17,.35),-14,0,.2);add(T['v1']+.18,lib('rpg-audio_clothbelt',1.3),-17);add(T['v1']+.35,brilho(988,.9,4,5,.05),-28,0,.4)
w=T['v2'];add(w,varre(.62,3000,280,18,.45),-15);add(w+.58,banda(ruido(.6,19),500,5200)*np.exp(-tt(.6)*6)*.4,-13,0,.3);add(w+.58,grave(100,44,.4,8),-13)
for k in range(7): add(w+.55+k*.11,pop(500+r.uniform(-120,420),.09,.9),-25,r.uniform(-.5,.5),.25)
add(w+.5,banda(ruido(1.6,20),300,1600)*np.sin(np.pi*np.linspace(0,1,int(1.6*SR)))*(.6+.4*np.sin(6.2832*.9*tt(1.6)))*.5,-20,0,.3);add(w+.45,lib('rpg-audio_cloth4',1.2),-18,.2)
v4=T['v4'];add(v4-.05,suga(.4,21),-15);add(v4+.05,varre(.5,600,5200,22,.3),-19,-.5)
add(v4+.32,lib('impact-sounds_impactmetal-heavy-001',1.2),-20,0,.35);add(v4+.32,grave(88,36,.9,4),-13);add(v4+.34,sino(1318,1.4),-20,0,.45)
for k in range(5): add(v4+.42+k*.10,sino(2093+60*k,.16),-29,(-.3,.3)[k%2],.3)
add(T['brilho'],brilho(1175,1.2,5,7,.05),-22,.1,.5)
# 6 chamada
add(T['cta'],varre(.55,350,4200,23,.55),-18)
for i in range(6): add(T['site']+i*T['dl']+.22,lib('impact-sounds_impactplank-medium-00%d'%(i%5),.9+.05*i),-14,-.35+.14*i,.18);add(T['site']+i*T['dl']+.22,grave(125+5*i,52,.22,13),-15)
add(T['batel']+.28,passo(2,.9),-15,-.4);add(T['seta'],pop(560,.13),-19);add(T['card']+.05,varre(.4,350,3200,24,.5),-20);add(T['card']+.2,lib('impact-sounds_impactplate-light-003',.9),-19,0,.2)
for k in range(15): add(T['digitaA']+k*.047,lib('ui-audio_switch%d'%(1+(k*7)%30),1+.1*r.random()),-24+2*r.random(),-.3+.03*k,.08)
s=T['seguir'];add(s-.42,pulinho(1),-18,-.2);add(s,lib('interface-sounds_click-005'),-10,.3,.1);add(s,grave(135,58,.25,12),-11,.3);add(s+.06,sino(1047,1.0),-17,.1,.4);add(s+.13,sino(1568,1.2),-18,.1,.4);add(s+.3,pulinho(3),-19,.3);add(s+.74,passo(4,.9),-15,.4)
for k in range(3): add(s+.84+.449*k+.449,passo(k,1.2),-19,.4)
fechar()
