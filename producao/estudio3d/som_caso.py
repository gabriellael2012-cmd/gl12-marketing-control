"""Efeitos da série CASO ABERTO (GL12 Consulting), sem música: máquina de escrever, carimbo, pasta, barbante, relógio, passos.
VIDEO=caso1..caso6|casot LIM=0.80 python3 som_caso.py mudo.mp4 final.mp4"""
from sons import *
norm=lambda s:s.lower().strip('.,!?:…')
def w(l,p,n=0):  # mesma regra da animação: começo da palavra
    a=[x for x in F['linhas'][l]['words'] if norm(x['w']).startswith(p)]
    if len(a)<=n: raise SystemExit(f'palavra {p} na linha {l}')
    return a[n]['s']
L=lambda l:F['linhas'][l]['s'];LE=lambda l:F['linhas'][l]['e']
# ---------- síntese ----------
def tecla(s): t=tt(.07);return nrm(banda(ruido(.07,s),1700,7500)*np.exp(-t*170)+.7*np.sin(6.2832*(150+20*(s%4))*t)*np.exp(-t*70)+.35*np.sin(6.2832*(2900+130*(s%5))*t)*np.exp(-t*120))
def maq(t,n,v=26,db=-19,pan=0):
    for k in range(n): add(t+k/v,tecla(k*7+int(t*10)),db-1.5*(k%3),pan-.15+.3*k/max(n,1),.12)
def tim(t,db=-21): add(t,sino(2350,.9,((1,1,5),(2.6,.3,9))),db,.25,.35)
def carimbo(t,db=-7): add(t+.115,grave(150,48,.42,9),db,0,.2);add(t+.115,lib('impact-sounds_impactplank-medium-002',.72),db-5,0,.25);add(t+.12,nrm(banda(ruido(.1,5),500,3000)*np.exp(-tt(.1)*50)),db-9,0,.2);add(t-.05,varre(.18,900,300,6,.7),db-13)
def carimbinho(t,db=-13): add(t+.11,grave(190,70,.22,16),db,0,.15);add(t+.115,lib('impact-sounds_impactwood-medium-003',.8),db-4,0,.15)
def zas(t,s=0,db=-20,pan=0): add(t-.15,varre(.34,420,3000+400*(s%4),40+s,.5),db,pan,.15)
def tique(k,f=2300): t=tt(.05);return nrm((np.sin(6.2832*(f if k%2 else f*.82)*t)+.5*np.sin(6.2832*f*1.9*t))*np.exp(-t*140)+.4*ruido(.05,k)*np.exp(-t*300))
def relogio(a,b,passo=.5,db=-25,pan=.25):
    k=0
    while a+k*passo<b: add(a+k*passo,tique(k),db,pan,.3);k+=1
def sombra(t,d=1.6,db=-19):  # presença: grave que incha, sem melodia
    x=tt(d);u=x/d;y=(np.sin(6.2832*np.cumsum(52-9*u)/SR)+.5*np.sin(6.2832*np.cumsum(78-15*u)/SR)+.25*np.sin(6.2832*np.cumsum(157-28*u)/SR)+.10*banda(ruido(d,3),120,700))*np.sin(np.pi*u)**1.3
    add(t,nrm(y),db,0,.3)
def batida(t,db=-15): add(t,grave(82,44,.28,14),db,0,.2);add(t+.21,grave(70,40,.28,14),db-3,0,.2)
def passos(a,n,p,db=-22,p0=-.3,p1=.3,piso='concrete'):
    for k in range(n): add(a+k*p,lib(f'impact-sounds_footstep-{piso}-00{k%5}',.85+.05*(k%2)),db,p0+(p1-p0)*k/max(1,n-1),.3)
def papel(t,s=0,db=-20,pan=0): add(t,arrasta(.2,60+s,1500,8500),db,pan,.12)
def tacha(t,db=-17,pan=0): add(t,pop(900,.05,.2),db,pan,.12);add(t,lib('impact-sounds_impactwood-light-001',1.35),db-1,pan,.12)
def fio(t,d,s=0,db=-23): add(t,arrasta(d,80+s,1900,5200),db,0,.2)
def lampada(t,on=1,db=-15): add(t,lib('ui-audio_switch%d'%(9 if on else 22),.8),db,0,.3)
def zumbe(t,d,db=-34): x=tt(d);add(t,nrm((np.sign(np.sin(6.2832*60*x))*.3+np.sin(6.2832*120*x)+.4*np.sin(6.2832*240*x))*np.minimum(1,x*8)*np.minimum(1,(d-x)*8)),db,0,.1)
def grilo(a,b,db=-33):
    t=a;k=0
    while t<b: x=tt(.32);add(t,nrm(np.sin(6.2832*4300*x)*np.maximum(0,np.sin(6.2832*24*x))*np.sin(np.pi*x/.32)),db,.45*(-1)**k,.4);t+=.74;k+=1
def moeda(t,k=0,db=-22,pan=0): add(t,sino(2050*1.07**(k%5),.3,((1,1,14),(1.58,.7,18),(2.9,.4,26))),db,pan,.2)
def toca(t,n=2,db=-20,pan=0):
    for k in range(n): x=tt(.36);add(t+k*.5,nrm((np.sin(6.2832*1250*x)+np.sin(6.2832*1580*x))*(.6+.4*np.sign(np.sin(6.2832*22*x)))*np.minimum(1,x*60)*np.exp(-x*3)),db,pan,.3)
def aviso(t,db=-18,f=880): add(t,sino(f,.5,((1,1,9),(2,.3,16))),db,.1,.25)
def certo(t,db=-20): add(t,sino(587,.8,((1,1,7),(2,.3,12))),db,-.1,.35);add(t+.11,sino(880,1,((1,1,6),(2,.3,12))),db,.1,.35)
def gesto(t,s=0,db=-24,pan=0): add(t-.04,varre(.2,300,1700,90+s,.5),db,pan,.1)
def pano(t,k=1,db=-21,pan=0): add(t,lib('rpg-audio_cloth%d'%k,1.05),db,pan,.1)
def porta(t,db=-15): add(t,lib('rpg-audio_metallatch',.7),db-3,.3,.25);add(t+.05,lib('rpg-audio_dooropen-1',.9),db,.3,.3)
def tranca(t,db=-11): add(t,lib('rpg-audio_doorclose-4',.75),db,0,.35);add(t+.12,lib('rpg-audio_metallatch',.6),db-3,0,.35);add(t,grave(90,40,.4,9),db-1)
def baque(t,db=-12,f=110): add(t,grave(f,42,.4,9),db,0,.2)
def linhas(ts):  # linhas da tabela entrando
    for k,t in enumerate(ts): add(t,pop(420+40*k,.09,.3),-21,-.2+.1*k,.1);add(t,lib('ui-audio_rollover%d'%(1+k%6),.9),-22,0,.1)
# ---------- peças fixas da série ----------
def vinheta(a,n1,n2):
    add(a-.02,varre(.3,1800,240,7,.75),-16);add(a+.26,lib('impact-sounds_impactsoft-heavy-001',.7),-9,0,.25);baque(a+.26,-9,120);papel(a+.3,1,-17)
    maq(a+.36,n1,22);x=a+.78
    for k,n in enumerate(n2): maq(x+k*.32,n,42,-21)
    carimbo(a+1.5);papel(a+2.34,2,-15,-.3);add(a+2.3,varre(.55,260,2600,8,.6),-17,-.2,.2)
def encerra(a,b):
    papel(a+.12,3,-15,-.3);add(a+.1,varre(.42,2400,300,9,.6),-18);add(a+.5,lib('impact-sounds_impactsoft-heavy-003',.8),-13,0,.2);carimbo(b,-6)
def final(a,press,call):
    zas(a+.08,3,-19);baque(a+.1,-13)
    for k in range(16): add(a+.32+k*(press-.25-a-.3)/16,tecla(200+k),-24,-.2+.02*k,.08)
    add(press,lib('interface-sounds_click-002',.8),-12,.15,.1);baque(press,-15,130);certo(press+.1,-22);add(call+.05,varre(.3,400,2400,11,.6),-21);baque(call+.24,-12,120);tacha(call+.24,-18);gesto(call+.4,5,-26);n=len({'caso1':'PEDIDO','caso2':'CONTROLE','caso3':'CLIENTE','caso4':'DINHEIRO','caso5':'MANUAL','caso6':'SOMBRA','casot':'CASO'}[V]);[add(call+.8+k/11,tecla(260+k),-23,.1,.08) for k in range(n)];aviso(call+.9+n/11,-21,784)
K=V
if K=='caso1':
    s=w(0,'sumiu');zumbe(0,s-.1);lampada(s-.12,0,-13);add(s-.1,varre(.4,2600,180,12,.4),-15);baque(s-.05,-10);lampada(s+.28,1);zumbe(s+.3,2.0)
    fio(s+.32,.6,1,-18);sombra(s+.3,2,-22)
    zas(L(1)-.05,1);papel(L(1),4,-16);[carimbinho(w(1,x),-10) for x in('vendidas','pagas')];carimbo(w(1,'nunca'),-7)
    zas(L(2)-.1,2);gesto(L(2)+.05,1,-20);batida(w(2,'dentro')-.05,-14);baque(w(2,'fez'),-13);vinheta(LE(2)+.12,7,[18])
    porta(L(3)-.02);passos(L(3)+.35,6,.33,-19,.5,.1,'wood');maq(w(3,'lívia')+.12,5,26,-23);maq(w(3,'lívia')+.35,20,40,-26)
    zas(L(4)-.12,4,-22);relogio(L(4),L(5)-.2,.5,-26);zas(L(5)-.1,5);maq(L(5)+.17,4,26,-24);gesto(w(5,'nando')-.05,2,-17,.2);add(w(5,'nando')-.02,lib('rpg-audio_cloth1',1.2),-19,.2)
    zas(L(6)+.05,6,-19,.3);gesto(L(6),3,-18,.3);pano(L(6)+.05,2,-18,.3);zas(L(7)-.12,7)
    for k in range(3): tacha(L(7)+.1*(k+1)+.02,-18,-.3+.3*k)
    for k in range(4): add(w(7,'culpado')+.06*k*1.6,arrasta(.12,100+k,700,3600),-17,-.2)
    zas(L(8)-.05,8,-22);fio(w(8,'telefone'),w(8,'papel')+.15-w(8,'telefone'),2);tacha(w(8,'papel')+.15,-16);fio(w(8,'papel',1),w(8,'mesa')+.15-w(8,'papel',1),3);tacha(w(8,'mesa')+.15,-16,.2);fio(w(8,'mesa',1),LE(8)+.3-w(8,'mesa',1),4);sombra(L(8)+.6,3.4,-17);batida(w(8,'mesa',1)+.2,-15)
    zas(L(9)-.12,9);add(L(9)-.02,arrasta(.2,105,2500,9500),-13,.1);tim(L(9)+.2,-20);t=L(10)-.12;add(t-.36,varre(.6,260,3600,13,.55),-14);papel(t+.05,5,-15)
    linhas([w(10,'lugar'),w(10,'número'),w(10,'número')+.12,w(10,'número')+.24,w(10,'prazo'),w(10,'responsável')]);certo(w(10,'responsável')+.15)
    encerra(L(11)-.32,w(11,'encerrado'));sombra(L(12)-.1,3.2,-15);zumbe(L(12),3,-31)
    for k in range(5): lampada(L(12)+.1+k*.27,k%2,-25)
    passos(L(12)+.35,6,.42,-19,.6,.1);papel(w(12,'estoque')-.2,6,-15,-.3);baque(w(12,'estoque')+.05,-12);final(L(13)-.12,w(13,'consulting')+.1,w(13,'comenta'))
elif K=='caso2':
    papel(0,1,-29);add(w(0,'doze')-.02,arrasta(.22,106,900,4000),-15);p=w(0,'prateleira')-.1;add(p-.05,varre(.5,3000,260,14,.5),-15);baque(w(0,'zero'),-9);add(w(0,'zero'),lib('impact-sounds_impactplank-medium-000',.6),-13,0,.45);zas(L(1)-.1,1);grilo(L(1),L(3)-3)
    o=w(1,'osvaldo');pano(o-.08,3,-18);add(o+.1,lib('impact-sounds_impactsoft-medium-002',.9),-19,0,.1)
    for k in range(4): gesto(L(1)+.5+k*.55,k,-28,(-.3,.3)[k%2])
    batida(L(2),-18);batida(L(2)+.9,-17);vinheta(LE(2)+.12,7,[18])
    relogio(L(3)-.2,w(3,'nada')-.1,.25,-23);[add(L(3)+.2+k*.75,lib('impact-sounds_impactplate-light-00%d'%k,.9),-20,-.35+.1*k,.15) for k in range(3)];add(w(3,'três')-.35,varre(.5,500,2200,15,.6),-22);baque(w(3,'nada'),-15);pano(w(3,'nada'),4,-19)
    zas(L(4)-.15,2,-23);lampada(w(4,'luz')-.1,1,-12);sombra(w(4,'luz'),2,-12);passos(w(4,'luz')+.2,4,.45,-18,.4,.1);batida(w(4,'corredor')-.2,-13)
    c=L(5)-.08;add(c-.02,varre(.22,500,4200,16,.8),-14);baque(c+.05,-7);pano(c+.03,1,-14);lampada(c+.12,1,-13);zas(L(6)-.06,3,-18);gesto(L(6)+.05,2,-18)
    q=L(6)+.55;add(q,lib('impact-sounds_impactplank-medium-003',.65),-9,.35,.3);baque(q,-11,95);add(q+.16,lib('impact-sounds_impactwood-heavy-001',.8),-17,.35,.3);gesto(w(6,'vim'),4,-20,.3)
    zas(L(7)-.15,4);relogio(L(7)+.2,L(8),.5,-27);gesto(w(7,'uma'),5,-20);zas(L(8)-.12,5,-23);zas(L(9)-.12,6,-22);[gesto(w(9,'onde')+.1+k*.45,k,-25,(-.4,.4)[k%2]) for k in range(3)];grilo(w(9,'onde')+.35,L(10)-.1,-30)
    zas(L(10)-.15,7);passos(L(10),12,.33,-23,-.4,.5)
    for k in range(4): add(L(10)+.35+k*1.05,lib('rpg-audio_cloth%d'%(1+k),.9),-22,.4)
    papel(L(10)+.25,3,-18);x=w(10,'ninguém',1);papel(x,4,-14,.3);tacha(x+.1,-16,.3);baque(x+.08,-15);zas(L(11)-.15,8)
    e=[w(11,x) for x in('entrou','saiu','planilha')];linhas([L(11)-.05]+e);[add(w(11,'anota',k),arrasta(.16,110+k,1800,6000),-16,.1) for k in(0,1)];a=w(11,'avisa');aviso(a+.05,-15,740);aviso(a+.2,-16,740);zas(a+.1,1,-22)
    encerra(L(12)-.32,w(12,'encerrado'));sombra(L(13)-.1,3.4,-14);aviso(L(13)+.15,-19,660);relogio(L(13)+.5,LE(13)+.2,.5,-24);batida(w(13,'parou'),-15);final(L(14)-.12,w(14,'consulting')+.1,w(14,'comenta'))
elif K=='caso3':
    s=w(0,'sumiu');tacha(.02,-19);papel(0,1,-29);add(s-.02,varre(.5,3400,240,17,.3),-14);baque(s,-10);fio(s+.1,.65,1,-19);add(s+.6,pop(300,.2,.5),-17,0,.3);[carimbinho(w(0,x)-.02,-9) for x in('briga','reclamação','aviso')]
    zas(L(1)-.12,1);zumbe(L(1)-.1,2.7,-29);gesto(L(1)+.05,1,-19,.3);baque(w(1,'certeza'),-9);add(w(1,'certeza'),lib('impact-sounds_impactglass-light-002',.7),-19,.3,.3);zas(L(2)-.1,2);gesto(L(2)+.2,2,-19,.2);pano(L(2)+.2,1,-20,.2);vinheta(LE(2)+.12,7,[13,11])
    gesto(L(3)+.1,3,-20,.2);aviso(L(3)+.3,-22);relogio(L(3)+.2,LE(4)-.1,.5,-27);zas(L(4)-.1,4,-22)
    a=LE(4)+.18;baque(a,-14,90);relogio(a+.1,L(5)-.2,.32,-17);[gesto(a+.3+k*.42,k,-22,(-.3,.3)[k%2]) for k in range(3)];add(a+.35,pop(262,.25,.6),-17,0,.35)
    zas(L(5)-.12,5);aviso(w(5,'lida'),-17,990);b=w(5,'embaixo')-.35
    for k in range(9): add(b+k*.13,sino(1100+70*(k%4),.25,((1,1,18),(2,.4,24))),-19+.4*k,(-.35,.35)[k%2],.15);add(b+k*.13,lib('impact-sounds_impactsoft-medium-00%d'%(k%5),1.2),-19,0,.1)
    baque(w(5,'cinquenta'),-9);zas(L(6)-.15,6,-23);relogio(L(6),w(6,'cansou'),.18,-21,0);x=w(6,'cansou')+.1;pano(x,2,-18);passos(x+.1,6,.39,-18,0,.7);sombra(x,1.5,-24)
    zas(L(7)-.15,7);toca(L(7)-.55,1,-24,-.2);toca(LE(7)+.08,1,-19,-.2);zas(L(8)-.16,8,-22);add(L(8)-.05,lib('interface-sounds_click-004',.8),-14,.2);certo(L(8)+.35,-20);zas(L(9)-.15,9)
    linhas([L(9)+.05,L(9)+.17,L(9)+.29,w(9,'espera')]);v=w(9,'vermelho');aviso(v,-15,740);aviso(v+.15,-16,740);baque(v,-16);linhas([w(9,'nome'),w(9,'data')]);certo(w(9,'retornar')+.2,-21)
    encerra(L(10)-.32,w(10,'encerrado'));sombra(L(11)-.1,3.3,-14);d=w(11,'dinheiro');add(d-.25,lib('rpg-audio_metallatch',.55),-11,0,.3);add(d-.2,lib('rpg-audio_creak2',.7),-14,-.2,.35);baque(d+.1,-11);add(d+.4,asas(1.0,21),-24,.1,.2);final(L(12)-.12,w(12,'consulting')+.1,w(12,'comenta'))
elif K=='caso4':
    m=w(0,'conta')-.3
    for k in range(46):
        if k*.043+.32<m-.25: moeda(k*.043+.32,k,-23,-.35+.7*(k%9)/8)
    tranca(m-.06,-11);add(m,varre(.7,260,1500,18,.6),-21);v=w(0,'vazia');add(v-.22,lib('rpg-audio_creak3',.75),-14,-.2,.3);baque(v,-9);add(v+.15,asas(.7,22),-23,.1,.2)
    tranca(L(1)-.08,-7);baque(L(1)-.05,-6);batida(w(1,'dinheiro'),-14);zas(L(2)-.1,2,-22);gesto(L(2)+.15,1,-21,.2);maq(L(2)+.15,9,26,-25);[add(LE(2)-1.1+k*.13,tecla(300+k),-20,-.3) for k in range(6)];vinheta(LE(2)+.12,7,[13,8])
    for k in range(6): papel(L(3)+.22+k*.36,k,-19,-.3+.12*k);tacha(L(3)+.42+k*.36,-14,-.3+.12*k)
    zas(L(4)-.1,3);[zas(w(4,x)-.02,k,-21) for k,x in enumerate(('fornecedor','frete'))];[carimbinho(w(4,x)-.24,-23) for x in('aluguel','fornecedor','frete')];sombra(L(4)+.6,3.2,-17)
    for k,x in enumerate(('churrasco','geladeira','moto')): zas(w(5,x)-.1,4+k,-21);add(w(5,x)+.05,arrasta(.32,120+k,500,3000),-12,0,.12);baque(w(5,x)+.1,-14)
    zas(L(6)-.12,7,-22);relogio(L(6),L(7)-.1,.5,-26);zas(L(7)-.12,8,-22);gesto(w(7,'é')-.02,1,-18);pano(w(7,'é'),3,-19);grilo(LE(7)-.05,L(8)-.1,-30);zas(L(8)-.15,1)
    for k in range(14):
        if L(8)+.1+k*.26<L(9)-.3: moeda(L(8)+.12+k*.26,k,-20,.1)
    for x in('duas','vidas'): pano(w(8,x),2,-17);baque(w(8,x)+.1,-17)
    zas(L(9)-.16,2);[baque(w(9,x)+.02,-13) or add(w(9,x),lib('impact-sounds_impactsoft-medium-003',1),-16,p) for x,p in(('casa',-.3),('empresa',.3))];fio(w(9,'osvaldo'),.9,5,-22);[moeda(w(9,'recebe')+k*.3,k,-21,-.2) for k in range(6)];tacha(w(9,'fixo'),-15);certo(w(9,'fixo')+.1,-22)
    encerra(L(10)-.32,w(10,'encerrado'));relogio(L(11)-.05,LE(11)+.3,.5,-21);sombra(w(11,'cida')-.2,2.4,-13);batida(w(11,'não'),-14);final(L(12)-.12,w(12,'consulting')+.1,w(12,'comenta'))
elif K=='caso5':
    toca(.1,3,-25,0);p=w(0,'parou');passos(w(0,'empresa')-.2,int((p-w(0,'empresa')+.2)/.17),.17,-16,-.4,.1);passos(w(0,'empresa')-.1,int((p-w(0,'empresa')+.1)/.19),.19,-17,.5,.2,'wood');papel(w(0,'empresa'),1,-18,.3);baque(p+.02,-7);add(p,varre(.35,2600,160,19,.2),-14)
    zas(L(1)-.06,1,-17);papel(L(1),2,-15,-.3);papel(L(1)+.4,3,-16,.3);zas(L(2)-.06,2,-17);add(L(2),lib('impact-sounds_impactplank-medium-004',.8),-16);zas(L(3)-.06,3,-17);[add(L(3)+k*.09,tecla(400+k),-21,-.2) for k in range(5)];s=w(3,'senha');[add(s+k*.16,nrm(np.sign(np.sin(6.2832*165*tt(.11)))*np.exp(-tt(.11)*6)),-20,-.2,.1) for k in(0,1)];baque(s,-10);vinheta(LE(3)+.12,7,[16,13])
    sombra(L(4)-.2,1.6,-25);v=w(4,'vinte')
    for k in range(6): add(v+k*.24,arrasta(.16,130+k,300,1800),-15,-.2+.4*(k%2),.15);add(v+.14+k*.24,lib('impact-sounds_impactwood-light-00%d'%(k%5),.8),-15,-.2+.4*(k%2),.15)
    add(L(5)-.8,varre(.9,220,1500,20,.7),-20);zas(L(5)-.15,4,-21);grilo(L(5),L(6)-.2,-29);passos(L(5),7,.37,-18,-.5,.2);zas(L(6)-.12,5,-24);add(L(6)-.02,lib('impact-sounds_impactplate-light-003',1.1),-20,.1,.2);relogio(L(6)+.3,L(7)-.1,.6,-28)
    zas(L(7)-.12,6,-24);add(w(7,'conta'),lib('ui-audio_switch7',1.2),-19,.1);zas(L(8)-.15,7,-22)
    for k in range(6): add(L(8)+.05+k*.3,varre(.5,500,2600,21+k,.5),-22,(-.3,.3)[k%2],.15);papel(L(8)+.6+k*.3,k,-20,(-.3,.3)[k%2])
    for x,n in(('escreveu',0),('passo',0),('passo',1)): t=w(8,x,n);add(t,arrasta(.28,140+n,1800,6500),-14);tacha(t+.1,-19);tacha(t+.4,-20,.2)
    m=w(9,'manual');zas(L(9)-.16,8,-22);add(m-.3,varre(.32,2400,260,22,.7),-17);add(m-.01,lib('rpg-audio_bookplace1',.8),-9,0,.25);baque(m,-9);certo(m+.3,-22);zas(L(10)-.15,9,-22);[add(L(10)+.2+k*.3,tecla(500+k),-24,.2) for k in range(4)];e=w(10,'ela',1);add(e-.35,varre(.5,260,2200,23,.6),-17);baque(e+.08,-17);add(w(10,'descansa'),lib('impact-sounds_impactplate-light-001',1),-19,.1,.25)
    encerra(L(11)-.32,w(11,'encerrado'));zumbe(L(12),4,-32)
    for k in range(4): t=L(12)+.2+k*.36;papel(t,k,-18,(-.3,.3)[k%2]);tacha(t+.12,-14,(-.3,.3)[k%2])
    passos(w(12,'todos')-.2,4,.2,-23,-.2,-.6);fio(w(12,'aparecia'),w(12,'mesma')+.2-w(12,'aparecia'),7,-19);sombra(w(12,'mesma')-.5,2.6,-12);batida(w(12,'sombra'),-10);final(L(13)-.12,w(13,'consulting')+.1,w(13,'comenta'))
elif K=='caso6':
    for k in range(5): papel(.03+k*.2,k,-18,-.3+.15*k);tacha(.14+k*.2,-14,-.3+.15*k)
    fio(w(0,'todas')-.2,w(0,'mesma')+.35-w(0,'todas'),1,-19);sombra(w(0,'mesma')-.6,2.6,-12);batida(w(0,'sombra'),-9);tranca(L(1)-.24,-8);batida(w(1,'sala'),-15);vinheta(LE(1)+.12,7,[9]);zumbe(L(2)-.3,L(3)-L(2),-30)
    for k,x in enumerate(('pedido','estoque','cliente','dinheiro')): t=w(2,x);add(t+.04,lib('impact-sounds_impactwood-heavy-00%d'%k,.75),-10,-.3+.2*k,.3);baque(t+.05,-12);[papel(t,9,-19),None,aviso(t+.1,-21),moeda(t+.08,2,-18)][k]
    sombra(w(2,'tudo')-.1,2.6,-15);batida(w(2,'mesma'),-14);zas(L(3)-.12,3,-19);gesto(L(3),1,-19);batida(L(3)+.5,-17);z=LE(4)-.02;relogio(L(4)-.1,z-.05,.32,-19,0);add(z-.75,sobe(.72,31),-24);lampada(z,1,-6);baque(z,-7);add(z,lib('impact-sounds_impactmetal-light-002',.5),-19,0,.5);zumbe(z+.05,2.2,-31)
    add(L(5)-.32,varre(.36,240,2000,24,.8),-15);baque(L(5),-9);batida(LE(5)+.12,-13);zas(L(6)-.25,4,-22);c=w(6,'cabeça')-.05
    for k in range(5): add(c+k*.13,pop(300+50*k,.12,.5),-17,.3,.2);add(c+.1+k*.35,varre(.4,300,1300,50+k,.5),-27,(.1,.5)[k%2],.2)
    pano(w(6,'cabeça',1),4,-21,.3);zas(L(7)-.16,5);x=w(7,'tinha',1);add(x-.12,varre(.5,220,2400,25,.6),-16);baque(x,-10);[lampada(x+.05+k*.12,1,-19) for k in range(5)];passos(x+.4,7,.24,-24,-.3,.3,'wood')
    zas(L(8)-.16,6,-22)
    for k in range(4): t=L(8)+.75+k*.42;add(t-.02,varre(.44,350,2600,60+k,.6),-19,(-.3,.3)[k%2],.15);add(t+.42,lib('impact-sounds_impactwood-medium-00%d'%k,.9),-11,(-.3,.3)[k%2],.15);tacha(t+.52,-17,(-.3,.3)[k%2])
    certo(L(8)+2.75,-20);zas(L(9)-.16,7,-23);relogio(L(9),w(9,'seis'),.5,-22);tim(w(9,'seis')+.05,-16);tim(w(9,'seis')+.42,-18);pano(w(9,'saiu')-.05,1,-17,.2);porta(w(9,'saiu')+.1,-16);passos(w(9,'saiu')+.3,5,.36,-19,.2,.5,'wood');tranca(w(9,'ninguém')+.3,-17)
    zas(L(10)-.4,8,-24);porta(L(10)-.4,-20);passos(L(10)-.25,7,.15,-19,.6,.1,'wood');certo(LE(10)+.05,-22);add(L(10)+.5,lib('impact-sounds_impactplate-light-002',1),-22,.2,.25)
    encerra(L(11)-.32,w(11,'encerrado'));sombra(L(12)-.1,2.4,-12);baque(w(12,'quem'),-12);batida(w(12,'sombra'),-11);final(L(13)-.12,w(13,'consulting')+.1,w(13,'comenta'))
elif K=='casot':
    p=w(0,'pedido');lampada(p-.1,0,-12);baque(p,-8);lampada(p+.3,1,-16);[zas(L(k)-.02,k,-15) for k in(1,2,3)];baque(w(1,'estoque')+.1,-8);add(w(1,'estoque')+.1,lib('impact-sounds_impactplank-medium-000',.6),-13,0,.4);x=w(2,'sumiu')+.55;add(x,varre(.45,3400,240,26,.3),-15);fio(x+.2,.6,2,-19);d=w(3,'dinheiro');add(d-.2,lib('rpg-audio_creak1',.8),-14,-.2,.3);baque(d+.05,-8);add(d+.3,asas(.5,25),-23)
    zas(L(4)-.15,5,-17);baque(L(4)-.1,-8);batida(w(4,'dentro'),-13);zas(L(5)-.15,6,-18);sombra(L(5)-.1,2.2,-13);batida(w(5,'sala'),-11);a=LE(5)+.18;vinheta(a,7,[9]);sombra(a+2.3,1.3,-12);final(L(7)-.42,L(7)+.45,w(7,'comenta'))
if __name__=='__main__': fechar()
