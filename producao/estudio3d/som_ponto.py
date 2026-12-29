"""Efeitos do motion design "Olha esse ponto" (GL12 Studios), sem música. VIDEO=ponto LIM=0.80 python3 som_ponto.py mudo.mp4 final.mp4"""
from sons import *
S5=[0,2,4,7,9,12,14,16,19,21,24,26];q=T
L=lambda l,i:F['linhas'][l]['words'][i]['s']
def teclas(t,n,p,db=-22,s=3):
    r=np.random.default_rng(s)
    for k in range(n): add(t+k*p,lib('ui-audio_click%d'%(1+k%5),.85+.25*r.random()),db+2*r.random(),-.25+.4*k/n,.08)
def zas(t,s=0,db=-18,up=1,d=.5): add(t,varre(d,*((320,3400) if up else (3600,340)),30+s,.5),db,0,.2)
def soco(t,db=-12,f=108): add(t,grave(f,42,.45,8),db,0,.15)
def tim(t,f,db=-20,pan=0): add(t,sino(f,1.1),db,pan,.42)
def acorde(t,f,db=-20,g=(0,4,7,12),p=.07):
    for k,n in enumerate(g): tim(t+k*p,f*2**(n/12),db-.6*k,-.25+.17*k)
def pingo(t,f,db=-18,pan=0): add(t,pop(f,.16,.8),db,pan,.2)
# o ponto
add(0,varre(.55,2600,380,1,.45),-20,0,.2);p=q['ponto'];pingo(p+.06,392,-14,.25);add(p+.06,lib('impact-sounds_impactsoft-medium-001',1.2),-14,.25,.15);tim(p+.10,784,-23,.25)
e=q['ele'];add(e-.02,varre(.4,500,2200,2,.7),-25,.1);pingo(e+.40,440,-16)
i=q['ideia'];m=(i-.02-e-.40)/2;pingo(e+.40+m,494,-17);pingo(i-.02,554,-18);add(i,varre(.28,700,3000,3,.7),-25,-.2);pingo(i+.28,659,-14,-.3);add(i+.28,lib('impact-sounds_impactwood-light-001',1.3),-15,-.3,.2);tim(i+.31,1318,-22,-.3)
# puxa -> site
c=q['cai'];zas(c,4,-21,0,.34);u=q['puxa'];add(u-.02,lib('interface-sounds_click-001',.9),-13,-.3,.1);d=L(2,3)+.16-u;t_=tt(d);add(u,nrm(np.sin(2*np.pi*np.cumsum(180+420*(t_/d)**1.5)/SR)*np.sin(np.pi*t_/d)**.6),-26,0,.1);add(u,arrasta(d,5,500,3200),-26,0,.1);add(u+d,boing(230,.35),-20,.35,.15);add(u+d,lib('interface-sounds_tick-002',.9),-16,.35,.1)
a=q['abre'];zas(a,5,-17);add(a+.50,lib('impact-sounds_impactplate-light-001',.8),-16,0,.2);pingo(a+.46,523,-21,-.3)
for k in range(4): add(a+.50+k*.05,lib('interface-sounds_tick-00%d'%((1,2,4,1)[k]),1+.08*k),-22,.1+.08*k,.1)
for k,x_ in enumerate((.56,.68)): add(a+x_,arrasta(.2,20+k,1500,6500),-26,-.1,.1)
pingo(a+.90,392,-18,-.25);add(a+.84,varre(.55,300,1500,7,.6),-25)
s=q['site'];add(s,lib('interface-sounds_click-003',.85),-10,-.2,.12);soco(s,-13,135);tim(s+.05,784,-20,-.1);tim(s+.14,1175,-20,.1)
# repete, conecta -> sistema
r=q['rep'];zas(r,8,-18,0,.42);add(r+.40,lib('impact-sounds_impactplate-medium-000',1.1),-15,0,.2)
O=[5,1,6,2,0,3,7,4]
for n,k in enumerate(sorted(O)): add(r+.44+k*.052,pop(294*2**(S5[n]/12),.12,.5),-17,(-.3,0,.3,-.3,.3,-.3,0,.3)[n],.15)
for k in range(12): add(q['con']+.03+k*.045,lib('impact-sounds_impactgeneric-light-00%d'%(k%5),1.3+.04*k),-22,-.35+.06*k,.12);add(q['con']+.40+k*.045,sino(880*2**(S5[k%5]/12),.35),-29,-.35+.06*k,.3)
s=q['sis'];soco(s,-13,120)
for k in range(9): add(s+.10+k*.055,lib('ui-audio_switch%d'%(k+1),1.05),-19,-.3+.07*k,.15)
acorde(s+.42,659,-23,(0,4,7))
# mexer -> vídeo
x_=q['expl'];add(x_-.12,sobe(.34,6),-21);soco(x_+.24,-9,95);zas(x_,9,-18,1,.5)
for k in range(3): add(x_+.44+k*.10,lib('interface-sounds_select-00%d'%(k+1),1.1),-20,-.3+.3*k,.2)
m0,m1=q['mexe'],q['fimMexe'];h=(m1-m0)/2;add(m0,varre(h,260,1700,11,.75),-18,-.25,.15);add(m0+h,varre(h,420,2600,12,.75),-17,.25,.15);pingo(m0+h,494,-17,.05);pingo(m1,659,-15,.3)
v=q['vid'];zas(v-.10,13,-18,0,.4);add(v+.28,lib('impact-sounds_impactplank-medium-002',1.25),-13,0,.2)
for k in range(6): add(v+.36+k*.055,lib('impact-sounds_impactwood-medium-00%d'%(k%5),1.2+.05*k),-19,.4-.12*k,.12)
add(v+.62,lib('interface-sounds_confirmation-002',1.0),-20,0,.25);add(L(4,6)+.03,pop(330,.2,.9),-19,-.2,.2);add(v+.5,nrm(banda(ruido(1.1,14),1800,7000)*(np.sin(2*np.pi*13*tt(1.1))>.5)),-38,.1,.1)
# todo dia -> redes
r=q['racha'];add(r,varre(.26,900,5200,15,.7),-18);add(r+.02,varre(.46,240,1400,16,.4),-19);soco(r+.10,-13,100)
for k in range(28): add(q['dia']+k*(q['fdia']-q['dia'])/28+.05,pop(262*2**(S5[k%7]/12)*(1+.12*(k//7)),.08,.35),-20,-.36+.12*(k%7),.12)
r=q['rede'];zas(r-.05,17,-18,0,.5)
for k in range(12): add(r+.30+k*.017,lib('impact-sounds_impactsoft-medium-00%d'%(k%5),1.25),-23,(-.3,0,.3)[k%3],.1)
add(r+.50,lib('impact-sounds_impactplate-medium-003',1.1),-16,0,.2)
for k in range(7): add(q['social']-.12+k*.13+.06,pop(494*2**(S5[k%5]/12),.16,.8),-19,(-.45,.45)[k%2],.25)
# quatro -> uma equipe
s=q['quatro'];zas(s,18,-20,0,.3)
for k in range(4): add(s+.20+k*.10,lib('impact-sounds_impactplate-light-00%d'%k,.8+.08*k),-13,(-.3,.3)[k%2],.2);tim(s+.24+k*.10,523*2**((0,4,7,12)[k]/12),-20,(-.3,.3)[k%2])
g=q['equipe'];d=q['junta']-g;add(g,varre(d,260,2600,19,.8),-17,0,.2);soco(q['junta'],-8,112);add(q['junta'],lib('impact-sounds_impactplate-heavy-001',1.05),-13,0,.25);acorde(q['junta']+.04,523,-22)
# lâminas e o G se desenhando
z=q['azul'];add(z-.3,sobe(.32,20),-22)
for k,(o,pn) in enumerate(((0,-.1),(.07,.25),(.13,-.3),(.20,.3))): add(z+.06+o,varre(.46,420+90*k,4600-500*k,21+k,.45),-15-k,pn,.2);add(z+.22+o,arrasta(.22,40+k,3500,10000),-26,pn,.25)
soco(z+.30,-9,88);g=q['G']
for k,(a_,b_) in enumerate(((0,.40),(.32,.80),(.72,1.03),(.94,1.20))): add(g+a_,varre(b_-a_,(500,350,700,900)[k],(2600,1900,4200,3000)[k],50+k,.7),-17,(.1,-.2,.25,0)[k],.2);add(g+a_,arrasta(b_-a_,60+k,1800,7500),-27,0,.15)
for k,o in enumerate((.05,.44,.80)): add(g+o,sino(1568*2**((0,4,7)[k]/12),.6),-23,(.3,-.35,.2)[k],.4)
soco(g+1.18,-7,104);add(g+1.18,lib('impact-sounds_impactbell-heavy-00%d'%1,.8),-21,0,.5);add(g+1.34,brilho(1318,.9,3),-26,0,.4)
s=q['sobe'];zas(s,24,-20,1,.6);add(s+.58,lib('impact-sounds_impactsoft-heavy-002',1.1),-16,0,.2)
for k in range(11): add(q['nome']+k*.04+.06,lib('impact-sounds_impactgeneric-light-00%d'%(k%5),1+.04*k),-19,-.4+.08*k,.15);add(q['nome']+k*.04+.06,pop(330*2**(S5[k%8]/12),.10,.3),-24,-.4+.08*k,.2)
for k in range(4): add(q['lema']+.06+k*.09,sino(784*2**(S5[k]/12),.5),-25,-.3+.2*k,.35)
b=q['busca'];pingo(b+.02,294,-17);add(b,varre(.45,300,2400,25,.6),-22);teclas(q['digita'],15,.048,-20,7)
c=q['clica'];add(c-.5,varre(.42,400,1500,26,.8),-28,.3);add(c+.02,lib('interface-sounds_click-004',.85),-10,.3,.12);soco(c+.02,-13,125);tim(c+.09,784,-19,.15);tim(c+.18,1175,-19,.2);add(c+1.9,brilho(1568,.7,4),-29,0,.4)
add(q['orc']-.14,varre(.3,2600,500,27,.6),-24);v=q['aviao'];n=.85;add(v,nrm(banda(ruido(n,28),700,4200)*np.sin(np.pi*tt(n)/n)**1.2),-22,.2,.25);add(v,asas(.6,29),-29,.1,.2);pingo(v+.84,784,-18,.3);acorde(v+.88,1046,-22,(0,4,7,12),.06);soco(v+.86,-13,110)
fechar()
