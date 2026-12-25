"""Efeitos dos seis vídeos de Natal, sem música. VIDEO=<nome> LIM=0.80 som_natal.py mudo.mp4 final.mp4"""
from sons import *
S5=[0,2,4,7,9,12,14,16]
norm=lambda s:s.lower().strip('.,!?:…')
def w(l,p,n=0): return [x for x in F['linhas'][l]['words'] if norm(x['w'])==p][n]['s']
L=lambda l:F['linhas'][l]['s'];LE=lambda l:F['linhas'][l]['e']
def guizo(d=.5,s=0,f=4200):  # guizos de trenó: várias sementinhas de metal
    r=np.random.default_rng(s);y=np.zeros(int(d*SR)+4000);e=tt(.08)
    for _ in range(int(46*d)+8):
        i=int(r.random()**.9*(d-.09)*SR);k=f*r.uniform(.82,1.35);z=(np.sin(6.2832*k*e)+.5*np.sin(6.2832*k*1.51*e))*np.exp(-e*r.uniform(45,90))*r.uniform(.25,1);y[i:i+len(z)]+=z
    return nrm(y)
def trote(t,d,db,s=0,pan=0.):  # guizos no ritmo do trote
    k=0
    while k*.21<d: add(t+k*.21,guizo(.17,s+k,3900+260*(k%2)),db-(k%2)*3,pan,.3);k+=1
def neve_passo(s): t=tt(.2);return nrm(banda(ruido(.2,s),1200,6500)*np.exp(-t*22)*(1+.8*np.sign(np.sin(6.2832*70*t))))
def carta(s): return arrasta(.16,s,1800,9000)
def zum(t,s=0,db=-20,sobe_=1,pan=0): add(t-.16,varre(.36,*((350,3600) if sobe_ else (4200,420)),30+s,.5),db,pan,.2)
def fogo(d,s):
    r=np.random.default_rng(s);y=banda(ruido(d,s),90,500)*.05;e=tt(.02)
    for _ in range(int(d*13)): i=int(r.random()*(d-.03)*SR);y[i:i+len(e)]+=banda(r.normal(0,1,len(e)),900,7000)*np.exp(-e*260)*r.uniform(.1,1)
    return nrm(y)
def martelo(k): return lib('impact-sounds_impactwood-medium-00%d'%(k%5),1.15+.06*(k%3))
def acorde(t,f=392,db=-20,g=(0,4,7,12),p=.09,d=1.7):
    for k,n in enumerate(g): add(t+k*p,sino(f*2**(n/12),d),db-k*.6,-.25+.17*k,.5)
def notif(k): return sino(1046*2**(S5[k%6]/12),.35,((1,1,16),(2,.4,24)))
def digita(t,n,passo=.045,db=-24,s=3):
    r=np.random.default_rng(s)
    for k in range(n): add(t+k*passo,lib('ui-audio_click%d'%(1+k%5),.85+.2*r.random()),db+2*r.random(),-.2+.4*k/n,.08)
def impacto(t,db=-12,f=104): add(t,grave(f,42,.5,7),db,0,.15)
def cta_h(ctaA,press,call,feliz):  # fim das historinhas da GL12: logo, seguir, comenta
    zum(ctaA+.05,9,-17);add(ctaA+.22,guizo(.8,5),-21,0,.35);impacto(ctaA+.25,-12);acorde(feliz,523,-21);add(press,lib('interface-sounds_click-003',.95),-13,.1,.12);impacto(press,-14,125);add(press+.08,sino(784,1),-21,.1,.4);add(press+.16,sino(1175,1.1),-22,.1,.4)
    add(call-.1,varre(.35,500,3400,51,.6),-20);add(call+.22,pop(494,.15,.45),-18,0,.2);add(call+.5,guizo(.35,8),-24,.2,.3)
def chamada3d():
    add(T['cta']+.1,varre(.5,280,3200,18,.55),-18)
    for i in range(5): add(T['site']+i*T['dl']+.22,lib('impact-sounds_impactsoft-heavy-00%d'%(i%5),1+.06*i),-15,-.4+.2*i,.15);add(T['site']+i*T['dl']+.22,pop(330*2**(S5[i]/12),.13,.35),-20,-.4+.2*i,.2)
    add(T['card']+.05,varre(.4,300,2800,19,.5),-20);digita(T['digitaA'],15);s=T['seguir'];add(s-.3,varre(.3,1500,300,20,.7),-22,.3);add(s,lib('interface-sounds_click-005',.8),-11,.3,.12);impacto(s,-12,125);add(s+.08,sino(784,1.1),-20,.1,.4);add(s+.16,sino(1175,1.2),-21,.1,.4);add(s+.3,guizo(.7,61),-23,0,.35)
def final_surgilar(f):  # S se desenhando; mesmo relógio do natal.js
    def fa(a,x,db,pan=0,rev=.12): add(f+(a if a<1.2 else 1.2+(a-1.2)/1.35),x,db+7,pan,rev)
    fa(-.02,varre(.78,220,2600,20,.52),-12,-.2,.25);fa(.06,varre(.72,500,4800,21,.5),-18,.2,.25);fa(.10,asas(.5,22),-28,.2,.2)
    fa(.42,arrasta(.36,23,700,3800),-20,-.1,.25);fa(.80,arrasta(.16,24,500,2600),-22,0,.25);fa(.90,arrasta(.42,25,600,3400),-20,.1,.25)
    for a,n in((.44,392),(.80,494),(.92,587)): fa(a,sino(n,1.5),-22,0,.5)
    fa(1.28,varre(.5,2600,500,26,.45),-20,0,.2);fa(1.72,lib('impact-sounds_impactsoft-medium-001',.8),-18)
    for k in range(8): fa(1.60+k*.068,pop(330*2**(S5[k]/12),.13,.3),-24,-.35+.1*k,.3)
    fa(2.36,grave(74,38,.9,5),-16);fa(3.05,varre(.5,400,1500,29,.6),-26);fa(3.32,lib('interface-sounds_open-002',.9),-26)
    for k in range(9): fa(3.72+k*.066,lib('ui-audio_click%d'%(1+k%5),.95+.05*(k%3)),-25,-.15+.03*k,.08)
    fa(4.68,lib('interface-sounds_click-003',.9),-16,.2,.1);fa(4.76,lib('interface-sounds_confirmation-003',1.0),-20,.2,.3);fa(5.36,asas(.4,31),-27,.3,.2);fa(5.40,varre(.5,900,4200,32,.6),-23,.3,.3);fa(5.62,sino(784,1.1),-21,.1,.5);fa(5.64,sino(1175,1.1),-24,.1,.5)
def feliz_ouro(t): add(t,arrasta(.7,71,2600,9000),-23,0,.2);add(t+.1,guizo(1.0,72,4600),-22,.1,.45);acorde(t+.35,587,-21,(0,4,7,12,16),.11,2)
K=V
if K=='hnoelstud':
    add(.1,varre(2.8,250,900,1,.5),-27,0,.3);c=w(0,'cartinha');add(c,varre(.45,500,3000,2,.6),-20,.1);add(c+.46,lib('rpg-audio_metallatch',.8),-15,.3,.2);add(c+.5,lib('impact-sounds_impacttin-medium-002',.7),-17,.3,.25)
    for k in range(5): add(w(0,'papai')+k*.12,carta(3+k),-20,.3-.12*k,.2);add(w(0,'papai')+.05+k*.12,pop(392*2**(S5[k]/12),.12,.4),-23,.3-.15*k,.25)
    zum(L(1)-.12,1,-18)
    for k in range(14): add(w(1,'todo')+k*.1,notif(k),-22+.25*k,.35*(-1)**k,.2);add(w(1,'todo')+k*.1,lib('interface-sounds_drop-00%d'%(1+k%4),1.2),-26,.3)
    for k in range(5): add(w(1,'mandou')+k*.22,nrm(np.sin(6.2832*142*tt(.13))*np.sign(np.sin(6.2832*27*tt(.13)))),-25,.3,.1)
    add(w(1,'mensagem'),boing(180,.4),-19,-.2);zum(L(2)-.12,2,-19,0)
    for k,p in enumerate(('oi','chegou','noel')): add(w(2,p,0) if p!='noel' else w(2,'noel',1),pop((440,523,349)[k],.16,.5),-17,(-.3,.2,-.2)[k],.2)
    add(w(2,'tá'),boing(130,.5),-21,-.2,.2);add(L(2)+1.9,varre(1.2,300,900,7,.5),-26,0,.3)
    zum(L(3)-.12,3,-18)
    for k in range(5): add(w(3,'respondia')+k*.19,lib('impact-sounds_impactsoft-medium-00%d'%(k%5),1.2),-17,.25,.1);add(w(3,'respondia')+k*.19+.03,pop(262+12*k,.09,.2),-23,.25)
    add(w(3,'luva')-.02,lib('impact-sounds_impactsoft-heavy-002',.9),-12,-.2,.2);add(w(3,'luva'),boing(210,.4),-18,-.2,.2);zum(L(4)-.12,4,-18,0)
    for k in range(17): add(L(4)+k*.16,lib('interface-sounds_glitch-00%d'%((2,4)[k%2]),1.1+.08*(k%4)) if k%4==0 else lib('interface-sounds_error-00%d'%(1+k%4),1.3),-25,.3,.1)
    add(w(4,'luva'),lib('impact-sounds_impactmetal-heavy-003',.6),-15,0,.3);impacto(w(4,'luva'),-10)
    zum(L(5)-.12,5,-19);add(w(5,'duende'),guizo(.35,12,5200),-20,.1,.25);add(w(5,'duende')+.05,pop(587,.14,.6),-18,.2,.2);add(w(5,'chamou'),lib('interface-sounds_select-002',1.1),-18,.2)
    g=w(5,'gl12');add(g-.4,sobe(.4,6),-22);impacto(g,-9,120);add(g,lib('impact-sounds_impactbell-heavy-003',1.1),-18,0,.4);add(g+.35,lib('rpg-audio_cloth3',1.1),-17,.1,.15);add(g+.4,guizo(.6,14),-20,.1,.35);zum(L(6)-.12,6,-18)
    e=w(6,'escolhe')+.35
    for k in range(3): add(L(6)+.4+k*.1,pop(392*2**(S5[k]/12),.13,.4),-20,-.2+.2*k,.2)
    add(e,lib('interface-sounds_click-004',1),-14,-.2,.1);add(e+.03,sino(784,.8),-22,-.2,.4);digita(w(6,'endereço')-.12,16,.042,-22,5);v=w(6,'envia')
    add(v,lib('interface-sounds_click-003',.9),-12,0,.1);add(v+.15,lib('interface-sounds_confirmation-002',1),-17,0,.3);add(v+.17,varre(.5,600,5200,15,.35),-18,0,.25);acorde(v+.2,523,-21);zum(L(7)-.12,7,-19)
    for k in range(5): add(L(7)+.3+k*.22,lib('casino-audio_card-slide-%d'%(1+k),1.05),-18,.2,.15);add(w(7,'nenhum')+.06+k*.12,sino(659*2**(S5[k]/12),.7),-21,-.1+.1*k,.35)
    trote(L(8)-.2,3.1,-20,20,-.1);add(L(8)-.3,varre(1.6,260,2600,16,.45),-18,-.3,.3);add(w(8,'agora'),pop(523,.16,.5),-18,.1,.2);add(w(8,'sim'),lib('impact-sounds_impactsoft-heavy-000',1),-15,0,.2);add(LE(8)-.2,varre(.6,2600,500,17,.4),-22,.4,.3)
    cta_h(LE(8)+.2,w(9,'studios')+.4,w(9,'comenta'),w(9,'feliz'))
elif K=='hnoelcons':
    add(.0,carta(1),-17,-.2,.2);add(.05,lib('rpg-audio_bookplace3',.9),-17,0,.2);add(.6,guizo(1.6,2),-26,0,.4);acorde(w(0,'papai'),523,-25)
    n=L(1);add(n-.42,sobe(.36,3),-19);add(n-.1,lib('impact-sounds_impactplank-medium-001',.6),-9,0,.25);impacto(n-.08,-8)
    r=np.random.default_rng(4)
    for k in range(13): add(n+.05+k*.10,lib(('impact-sounds_impactwood-light-000','impact-sounds_impacttin-medium-001','impact-sounds_impactplate-light-002','impact-sounds_impactwood-medium-003','rpg-audio_metalpot1')[k%5],r.uniform(.8,1.35)),-18,r.uniform(-.6,.6),.2)
    for k in range(3): add(n+.15+k*.45,boing(170+50*k,.3),-22,(-.4,.4,0)[k])
    zum(L(2)-.12,2,-19,0)
    for k in range(11): add(L(2)+.1+k*.215,martelo(k),-17,(-.45,0,.45)[k%3],.15);add(L(2)+.2+k*.215,arrasta(.09,40+k,900,4200),-25,(.45,-.45,0)[k%3],.1)
    for k,p in enumerate(('achava','era','fazer')): add(w(2,p),pop((392,370,330)[k],.18,.5),-19,(-.4,0,.4)[k],.25)
    zum(L(3)-.12,3,-18)
    for k in range(3): add(w(3,'três')+k*.2,lib('impact-sounds_impactsoft-medium-00%d'%k,.95),-13,-.3+.3*k,.2);add(w(3,'três')+k*.2,pop(349,.14,.4),-19,-.3+.3*k,.2)
    add(w(3,'iguais'),lib('interface-sounds_error-004',.8),-19,0,.2);add(w(3,'mesma'),boing(140,.45),-20);zum(L(4)-.12,4,-19,0);add(w(4,'bicicleta'),sino(1568,.7),-19,.1,.35);add(w(4,'bicicleta')+.13,sino(1568,.8),-20,.1,.35)
    add(w(4,'ninguém')-.05,varre(.9,250,700,5,.5),-22,0,.4);add(w(4,'fez'),lib('impact-sounds_impactplank-medium-003',.6),-14,0,.3);impacto(w(4,'fez'),-12,90)
    zum(L(5)-.1,5,-20);add(L(5),pop(494,.15,.5),-19,-.3,.2);add(w(5,'você'),lib('impact-sounds_impactwood-light-002',.9),-15,.2,.2);add(w(5,'você')+.02,boing(200,.35),-21,.2)
    zum(L(6)-.1,6,-19);g=w(6,'gl12');add(g-.4,sobe(.4,7),-22);impacto(g,-9,110);add(g,lib('impact-sounds_impactmetal-heavy-004',.75),-18,0,.35);add(g+.4,guizo(.5,9),-23,.1,.35);zum(L(7)-.12,7,-19)
    for j,p in enumerate(('responsável','prazo','etapa')):
        for k in range(3): add(w(7,p)+k*.07,lib(('casino-audio_card-place-2','interface-sounds_click-002','impact-sounds_impactwood-light-001')[j],1+.06*k),-16,-.3+.3*k,.15);add(w(7,p)+k*.07,pop((330,392,494)[j]*2**(S5[k]/12),.12,.35),-22,-.3+.3*k,.2)
    add(w(7,'pedido'),lib('casino-audio_card-shove-4'),-18,-.2);zum(L(8)-.12,8,-19,0);trote(w(8,'natal')-.4,2.2,-20,30);add(w(8,'saiu')-.3,varre(1.3,260,2600,16,.45),-18,-.3,.3);add(w(8,'tudo'),lib('impact-sounds_impactsoft-heavy-000',.9),-15,0,.2);b=w(8,'bicicleta');add(b,sino(1568,.8),-18,.2,.35);add(b+.13,sino(1568,.9),-19,.2,.35);acorde(w(8,'joão'),523,-21)
    cta_h(LE(8)+.25,w(9,'consulting')+.4,w(9,'comenta'),w(9,'feliz'))
elif K=='hnoelsurg':
    add(0,fogo(3.4,1),-25,-.3,.2);g=w(0,'ganhou')
    for k in range(4): add(g+k*.16,lib('impact-sounds_impactsoft-medium-00%d'%k,1.25),-16,-.3+.2*k,.2);add(g+k*.16,pop(392*2**(S5[k]/12),.13,.4),-20,-.3+.2*k,.25)
    add(w(0,'noel'),guizo(.5,2),-21,0,.35);zum(L(1)-.12,1,-20,0);add(w(1,'ele'),grave(120,60,.4,8),-17);add(w(1,'ganhar'),boing(120,.5),-22,0,.3)
    a=L(2);zum(a-.12,2,-18);add(a,varre(2.0,250,800,6,.5),-24,0,.3)
    for k in range(6): add(a+.35+k*.24,neve_passo(10+k),-18,-.4+.12*k,.15)
    d=w(2,'descendo');add(d-.05,varre(.8,3200,250,8,.3),-16,0,.25,);add(d+.45,arrasta(.35,9,200,1600),-18,0,.2);add(w(2,'chaminé')+.25,lib('impact-sounds_impactsoft-heavy-004',.7),-11,0,.2);impacto(w(2,'chaminé')+.25,-11,90);add(w(2,'chaminé')+.3,nrm(ruido(.6,3)*np.exp(-tt(.6)*7)),-29,0,.3);add(w(2,'carregando'),lib('rpg-audio_handlesmallleather',.6),-15);add(w(2,'saco'),lib('rpg-audio_clothbelt',.6),-14,0,.2);impacto(w(2,'saco'),-14,85)
    zum(L(3)-.12,3,-20,0)
    for k in range(3): add(L(3)+.1+k*.24,lib('impact-sounds_footstep-wood-00%d'%(k+1),.75),-17,-.3+.2*k,.2)
    for k,p in enumerate(('dor','até','barba')): add(w(3,p),lib('rpg-audio_creak%d'%(1+k),1.2+.1*k),-19,(.3,-.3,0)[k],.15);add(w(3,p)+.03,pop((330,392,294)[k],.14,.6),-19,(.3,-.3,0)[k],.2)
    zum(L(4)-.12,4,-22);add(w(4,'sentar'),lib('rpg-audio_creak2',.7),-17,0,.2);add(w(4,'sentar')+.05,fogo(.9,5),-27,.3)
    zum(L(5)-.12,5,-19)
    for k in range(4): add(L(5)+.15+k*.21,lib('impact-sounds_footstep-carpet-00%d'%k,1.1),-17,.4-.1*k,.15)
    add(w(5,'enorme'),lib('impact-sounds_impactsoft-heavy-001',.8),-13,-.2,.2);add(w(5,'enorme')+.02,guizo(.5,16),-20,-.1,.35)
    e=w(6,'era');zum(e,6,-20);p=w(6,'puff');add(e+.05,arrasta(.3,18,1500,8000),-18,0,.2);add(p-.12,varre(.5,300,3400,19,.45),-17,0,.25);add(p+.1,lib('impact-sounds_impactsoft-heavy-003',.6),-12,0,.2);acorde(p+.05,587,-21,(0,4,7,12,16));m=w(6,'molda');add(m,lib('rpg-audio_handlesmallleather2',.6),-13,0,.15);add(m+.02,lib('impact-sounds_footstep-snow-003',.5),-16)
    q=w(6,'aguenta')
    for k in range(16): add(q+k*.075,lib('interface-sounds_tick-00%d'%((1,2,4)[k%3]),.9+.03*k),-23+.3*k,0,.15)
    add(w(6,'cento'),lib('impact-sounds_impactsoft-heavy-002',.55),-12,0,.2);impacto(w(6,'cento'),-12,80);add(w(6,'quilos'),sino(784,1.2),-21,0,.5)
    zum(L(7)-.12,7,-20,0);add(L(7)+.05,lib('rpg-audio_handlesmallleather',.65),-15);add(w(7,'sessenta')+.6,pop(440,.16,.5),-20,0,.25);add(w(7,'então'),pop(523,.15,.5),-19,0,.2);c=w(7,'ceia');add(c-.35,varre(.36,1600,420,21,.7),-19,.2);add(c+.03,lib('impact-sounds_impactplate-light-004',.9),-16,.25,.25);add(c+.05,sino(1318,.8),-23,.25,.4)
    zum(L(8)-.12,8,-23);add(L(8),fogo(2.3,7),-23,.3,.2)
    for k in range(2): z=tt(.8);add(L(8)+.25+k*1.15,nrm(banda(ruido(.8,60+k),120,900)*np.sin(np.pi*z/.8)**2*(1+.8*np.sign(np.sin(6.2832*26*z)))),-23,-.1,.2)
    f=30.3;final_surgilar(f);feliz_ouro(f+1.55)
elif K=='mnatstud':
    for k in range(4): add(.15+k*.72,sino((784,880,784,988)[k],1.6),-24,(-.2,.2)[k%2],.5)
    add(.3,guizo(2.2,2),-29,0,.4);c=T['cai'];add(c-.02,lib('interface-sounds_pluck-001',.7),-15,0,.2);add(c,varre(.34,2800,300,3,.75),-16);b=T['bate']
    add(b,lib('impact-sounds_impactglass-medium-002',.75),-15,0,.25);impacto(b,-10);add(b+.52,lib('impact-sounds_impactglass-medium-000',.95),-19,.1,.25);add(b+.94,lib('impact-sounds_impactglass-medium-004',1.1),-23,.1,.25)
    add(T['vira'],lib('digital-audio_phaserup3',.9),-21,0,.2)
    for k in range(6): add(T['vira']+.04+k*.05,lib('interface-sounds_tick-00%d'%((1,2,4)[k%3]),.8+.1*k),-19,-.2+.08*k,.12)
    add(T['vira']+.36,lib('impact-sounds_impactplate-medium-000',1.1),-15,0,.2);m=T['multi'];add(m-.36,sobe(.36,8),-20);add(m,lib('digital-audio_powerup4',.8),-22,0,.2);impacto(m,-11);add(m,varre(.7,500,4200,9,.4),-17,0,.25)
    for k in range(20): add(m+.18+k*.046,lib('impact-sounds_impactgeneric-light-00%d'%(k%5),1.1+.035*k),-19,.5*np.sin(k*1.9),.15);add(m+.18+k*.046,pop(262*2**((S5[k%8]+12*(k//8))/12),.08,.25),-25,.5*np.sin(k*1.9),.2)
    a=T['arv']+.12;acorde(a,784,-19,(0,4,7,12),.05);add(a,guizo(.8,11),-20,0,.4);p=T['plano'];add(p-.05,varre(.9,380,3600,12,.5),-16,0,.25)
    for k in range(18): add(p+.45+k*.045,lib('casino-audio_card-place-2',1.2+.04*(k%6)) if k%3==0 else lib('interface-sounds_click-00%d'%(2+k%4),1.1),-21,-.4+.045*k,.12)
    n=T['nitido'];add(n,lib('interface-sounds_open-003',.95) if glob.glob(f'{LIB}/**/kenney_interface-sounds_open-003.wav',recursive=True) else lib('interface-sounds_open-002'),-16);add(n+.02,sino(988,1.1),-20,0,.45);k=T['clica'];add(k,lib('interface-sounds_click-003',1),-12,.1,.1);add(k+.07,sino(784,.9),-20,.1,.4);add(k+.15,sino(1175,1),-20,.1,.4)
    d=T['deita'];add(d,varre(.62,3000,260,13,.45),-17);add(d+.55,lib('rpg-audio_bookplace2',.9),-14,0,.2)
    t0=d+.45;f=w(4,'pequena')+.12
    for j in range(10): add(t0+j*(f-t0)/10,arrasta((f-t0)/10*.95,30+j,2200,8000),-19+.8*(j%2),-.2+.04*j,.1)
    x=T['tira'];add(x-.3,suga(.32,14),-18);add(x,lib('rpg-audio_bookflip2',.9) if glob.glob(f'{LIB}/**/kenney_rpg-audio_bookflip2.wav',recursive=True) else carta(4),-15);impacto(x,-11);add(x,varre(.7,300,4600,15,.5),-15,0,.25);acorde(x+.25,659,-18,(0,4,7,12,16),.08,2)
    for i in range(5):
        for a_,q in((T['feliz'],0),(T['natal'],1)): add(a_+i*.055+.26,lib('impact-sounds_impactsoft-heavy-00%d'%((i+q)%5),1.05),-15,-.4+.2*i,.15);add(a_+i*.055+.26,pop((330,392)[q]*2**(S5[i]/12),.12,.35),-20,-.4+.2*i,.2)
    add(T['feliz']+.6,pop(440,.16,.8),-18,-.3,.2);add(T['feliz']+1.0,guizo(.9,17),-20,0,.4);add(T['marca']+.1,lib('impact-sounds_impactplate-medium-002',.9),-15,.3,.25);add(T['marca']+.12,grave(95,45,.4,8),-13)
    chamada3d()
elif K=='mnatcons':
    for k,n in enumerate(('c1','c2','c3')): add(T[n]-.34,varre(.36,2600,320,3+k,.75),-19,(-.45,0,.45)[k]);add(T[n],lib('impact-sounds_impactplank-medium-00%d'%(k+1),.62+.05*k),-11,(-.45,0,.45)[k],.2);impacto(T[n],-10,112-8*k)
    for k in range(3): add(T['tres']+k*.09,pop(294*2**(S5[k]/12),.14,.6),-17,-.45+.45*k,.2);add(T['tres']+.34+k*.09,lib('impact-sounds_impactsoft-heavy-00%d'%k,.8),-14,-.45+.45*k,.15)
    for j,(a,s) in enumerate((('a1','sobe1'),('a2','sobe2'),('a3','sobe3'))):
        x=T[a]
        for k in range(6): add(x-.31+k*.05,lib('impact-sounds_impactwood-light-00%d'%((0,1,4)[k%3]),.9+.05*k),-24+k,0,.1)
        add(x,lib('sci-fi-sounds_dooropen-000',1.25) if j==1 else lib('rpg-audio_metallatch',.75+.1*j),-17,0,.2);add(x+.02,arrasta(.25,20+j,1400,7000),-19,0,.2);add(x+.24,lib('impact-sounds_impactplank-medium-003',.8),-17,0,.2);add(T[s],varre(.42,300,3200,23+j,.5),-17,0,.2);add(T[s]+.28,sino((523,392,659)[j],1.1),-21,0,.45)
    r=T['rep']
    for k in range(3): add(r+k*.08,lib('casino-audio_card-slide-%d'%(1+k),.95),-14,-.2+.2*k,.15);add(r+.05+k*.08,sino(523*2**((0,4,7)[k]/12),1),-19,-.2+.2*k,.4)
    c=T['corta'];add(c-.12,varre(.2,1500,8500,31,.6),-15,0,.2);add(c,lib('rpg-audio_drawknife1',1.1),-13,0,.25);add(c+.02,lib('impact-sounds_impactmetal-medium-002',.8),-17,0,.3);impacto(c,-10);add(c+.72,lib('impact-sounds_impactplank-medium-002',.75),-17,-.4,.2);add(c+.80,lib('impact-sounds_impactplank-medium-001',.8),-18,.4,.2)
    d=T['dono'];add(d,lib('ui-audio_switch3',.8),-13,0,.15);add(d+.02,nrm(np.sin(6.2832*120*tt(.5))*np.exp(-tt(.5)*5)+.3*np.sin(6.2832*240*tt(.5))*np.exp(-tt(.5)*7)),-22);add(d+.04,sino(1046,1.3),-20,.1,.5)
    for q,k in(('dono',0),('data',1)): add(T[q]+.1,lib('impact-sounds_impactwood-heavy-00%d'%(k+1),.9),-14,(-.25,.3)[k],.2);impacto(T[q]+.1,-15,120)
    p=T['pronto']
    for k in range(3): add(p+.28+k*.05,lib('rpg-audio_bookplace%d'%(1+k),.7),-14,-.3+.3*k,.2)
    add(p,varre(.6,2800,300,33,.4),-18)
    for k in range(4): add(T['ano']+.28+k*.1,lib('impact-sounds_impactwood-heavy-00%d'%k,.7),-11,-.35+.23*k,.2);impacto(T['ano']+.28+k*.1,-11,100+8*k)
    add(T['plano']+.05,sino(784,1.2),-18,.3,.45);add(T['plano']+.13,sino(1175,1.3),-19,.3,.45);add(T['plano'],lib('interface-sounds_confirmation-003',.9),-19,.3,.2);add(T['feliz']-.2,varre(.55,400,3600,34,.55),-17)
    for i in range(5):
        for a_,q in((T['feliz']+.28,0),(T['natal']+.08,1)): add(a_+i*.05,lib('impact-sounds_impactsoft-heavy-00%d'%((i+q)%5),.9),-15,-.4+.2*i,.15);add(a_+i*.05,sino((392,523)[q]*2**(S5[i]/12),.8),-24,-.4+.2*i,.35)
    add(T['natal']+.35,guizo(.9,37,3700),-21,0,.4);m=T['marca'];add(m-.15,varre(.5,300,3000,35,.6),-17);add(m+.2,lib('impact-sounds_impactbell-heavy-003',.85),-16,0,.4);impacto(m+.2,-10,95)
    chamada3d()
elif K=='mnatsurg':
    for k,t in enumerate((.25,.62,1.05,1.5)): add(t,sino((1760,1976,1568,2093)[k],.7,((1,1,8),(2.7,.4,14))),-25,(-.4,.4,-.2,.3)[k],.5)
    add(0,fogo(2.2,3),-29);n=T['nao'];add(n,varre(.7,300,2200,4,.55),-15,-.3,.25)
    for k in range(4): add(n+.1+k*.09,lib('impact-sounds_impactplate-light-00%d'%(2+k%3),1.1+.05*k),-22,-.3-.12*k,.2)
    c=T['cx'];add(c-.32,varre(.34,2600,260,5,.8),-18);add(c,lib('impact-sounds_impactsoft-heavy-001',.6),-9,0,.2);impacto(c,-8,92);a=T['abre']
    add(a,arrasta(.3,7,1800,8500),-16,0,.2);add(a,varre(.6,350,3600,8,.5),-15,0,.25)
    for k in range(4): add(a+.36+k*.05,lib('casino-audio_card-shove-%d'%(1+k),.65),-16,-.45+.3*k,.2)
    acorde(a+.2,523,-19,(0,4,7,12,16),.08,2);add(a+.2,guizo(.7,9,4700),-23,0,.4);add(T['puff']+.35,varre(.5,2200,500,10,.4),-22);s=T['senta']
    add(s-.34,varre(.34,1800,350,11,.75),-20);add(s,lib('rpg-audio_handlesmallleather',.6),-11,0,.15);add(s+.01,lib('impact-sounds_impactsoft-heavy-003',.6),-12,0,.2);add(s+.05,lib('impact-sounds_footstep-snow-004',.5),-16);m=T['molda'];add(m,lib('rpg-audio_handlesmallleather2',.55),-11,0,.15);add(m+.05,arrasta(.45,12,250,1700),-18);add(m+.2,sino(587,1.4),-21,0,.5)
    h=T['cheia'];add(h-.1,varre(.6,280,3000,13,.5),-17,0,.25);add(h+.1,guizo(.7,14),-20,0,.4)
    for k,(t,p) in enumerate(((h+.22,-.45),(T['c2']+.32,.45))): add(t,lib('impact-sounds_impactsoft-heavy-00%d'%(k*2),.65),-11,p,.2);impacto(t,-12,95)
    for k,(t,p) in enumerate(((T['c2']+.42,-.4),(T['boa']+.45,.4))): add(t,lib('rpg-audio_cloth%d'%(3+k),.75),-13,p,.2);add(t,pop(392+60*k,.15,.4),-18,p,.2)
    for k in range(3): add(T['boa']-.05+k*.1,lib('impact-sounds_impactsoft-medium-00%d'%k,1),-15,-.4+.4*k,.2);add(T['boa']-.05+k*.1,sino(784*2**(S5[k]/12),.8),-23,-.4+.4*k,.4)
    add(T['fica'],lib('rpg-audio_handlesmallleather',.75),-17);final_surgilar(T['FF']);feliz_ouro(w(4,'feliz')-.12)
if K=='mnatsurg': T['FIM']=F['fim']
fechar()
