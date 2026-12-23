"""Efeitos sonoros (sem trilha) sincronizados com public/tempos.json. Uso: som.py mudo.mp4 final.mp4"""
import glob,numpy as np
from sons import *
# 1 celular
add(.0,varre(.55,250,3800,1,.35),-15,-.2,.2);add(.12,grave(90,45,.4),-15)
add(T['toque']-.22,pulinho(1),-19,.2);add(T['toque'],lib('ui-audio_mouseclick1'),-13,.05);add(T['toque']+.03,pop(700,.12),-18);add(T['toque']+.16,lib('interface-sounds_open-001'),-21,0,.2)
for k in range(9): add(T['toque']+.42+k*.27,lib('interface-sounds_tick-001',1+.015*k),-27-.0*k,.25*np.sin(k*1.3),.25)   # carregando...
add(T['olha']+.05,lib('interface-sounds_question-002'),-23,.3);add(T['olha']+.45,pop(1100,.06),-24,.35)
add(T['p2'],pop(600,.1),-19,0,.2);add(T['p3'],pop(720,.1),-19,0,.2);add(T['pv'],lib('digital-audio_lowdown',1.3),-20,0,.25);add(T['pv']+.02,lib('interface-sounds_error-006'),-22,0,.2)
# 1->2 vira cronômetro
add(T['vira1']+.27,varre(.6,200,4200,2,.55),-15,0,.25,.32);add(T['vira1']+.42,lib('impact-sounds_impactmetal-medium-001'),-19,0,.25);add(T['vira1']+.36,lib('casino-audio_card-fan-1'),-21,0,.2)
for i,(n,f) in enumerate(zip(('n1','n2','n3'),(1.0,1.06,1.13))):
    add(T[n],sino(392*f*1.5,.7),-19-0*i,0,.35);add(T[n]-.01,lib('impact-sounds_impactwood-medium-00%d'%i),-17,0,.2);add(T[n],grave(120,60,.25,12),-17)
fins=[T['n2'],T['n3'],T['foge']]
for a,b in zip((T['n1'],T['n2'],T['n3']),fins):
    for k in range(1,12): add(a+(b-a)*k/12,lib('interface-sounds_tick-00%d'%(2 if k%2 else 4)),-25,.1,.15)
add(T['n3']+.45,lib('interface-sounds_scroll-003',.7),-25,.35)
add(T['viraCliente'],lib('rpg-audio_cloth4'),-20,.3);add(T['foge']-.12,boing(210,.25),-22,.3);add(T['foge']+.02,varre(.45,500,7000,3,.2),-14,.65,.2)
for k in range(5): add(T['foge']+k*.055,lib('impact-sounds_footstep-concrete-00%d'%k),-20,.3+.13*k)
# 2->3 loja sobe
add(T['loja']+.36,varre(.8,120,2600,4,.6),-15,0,.25,.4);add(T['loja']+.30,grave(80,36,.7,5),-12);add(T['loja']+.42,lib('impact-sounds_impactplank-medium-002'),-18,-.1,.2);add(T['loja']+.60,lib('rpg-audio_cloth1'),-15,0);add(T['loja']+.78,lib('impact-sounds_impacttin-medium-003'),-20,.05,.25)
add(T['volta']-.22,varre(.3,600,5200,5,.4),-20,.5);add(T['volta']+.10,pulinho(0),-19,.3)
for i,k in enumerate(('emp1','emp2','emp3')): add(T[k],lib('impact-sounds_impactwood-heavy-00%d'%(i+1)),-10+.7*i,.12,.2);add(T[k]+.03,lib(('rpg-audio_doorclose-3','rpg-audio_metallatch','rpg-audio_doorclose-4')[i]),-17,.12,.2);add(T[k],grave(100,55,.22,14),-15)
add(T['emp3']+.14,lib('rpg-audio_metalclick'),-17,.2);add(T['emp3']+.59,lib('impact-sounds_impactmetal-light-004',1.3),-13,.05,.3);add(T['emp3']+.95,lib('impact-sounds_impactmetal-light-001',1.5),-18,0,.3)
d=(T['entra']-.12-T['pula'])/3
for i in range(3): add(T['pula']+i*d,pulinho(i),-17,-.1+.1*i);add(T['pula']+(i+1)*d-.03,lib('impact-sounds_footstep-carpet-00%d'%i),-15,0)
add(T['pula']+.35,varre(.8,250,3000,6,.5),-20,.2,.2,.3);add(T['entra']-.35,lib('interface-sounds_confirmation-002'),-21,.1,.4)
add(T['branco'],suga(.62,7),-12,0,.3,.55);add(T['branco'],brilho(1047,1.3,1,8,.045),-23,0,.5)
# 4 presente
p=T['caixa']+.34;add(p,lib('impact-sounds_impactsoft-heavy-002'),-8,0,.2);add(p,grave(95,40,.5),-10);add(p+.28,lib('impact-sounds_impactplank-medium-000'),-22)
add(T['fita']+.0,arrasta(.3,8,1500,7000),-22,-.2);add(T['fita']+.13,arrasta(.3,9,1900,8000),-22,.2);add(T['fita']+.4,lib('rpg-audio_beltHandle1'.lower()) if glob.glob(f'{LIB}/**/kenney_rpg-audio_belthandle1.wav',recursive=True) else lib('rpg-audio_cloth2'),-19)
add(T['laco'],lib('rpg-audio_cloth3',1.25),-15);add(T['laco']+.02,brilho(1319,1.2,2,9,.035),-19,0,.45);add(T['laco'],pop(620,.15),-18)
add(T['giro']+.5,varre(1.0,220,2400,10,.5),-18,0,.25,.5);add(T['giro']+1.0,pulinho(2),-19,.5);add(T['giro']+1.34,lib('impact-sounds_footstep-carpet-003'),-16,.5);add(T['giro']+1.42,pulinho(3),-20,.4);add(T['giro']+1.74,lib('impact-sounds_footstep-carpet-004'),-17,.35)
add(T['abre']-.02,arrasta(.38,11,300,1800),-19,0,.1,.38);add(T['abre'],lib('impact-sounds_impactplank-medium-004',1.15),-11,0,.2);add(T['abre']+.01,pop(300,.22,.9),-13);add(T['abre']+.05,varre(.6,400,6500,12,.25),-16,-.4,.25)
add(T['vazia']-.22,asas(1.05,13),-15,.1,.3);add(T['vazia']+.08,lib('digital-audio_phaserdown1',.9),-26,0,.3)
add(T['pilha'],suga(.5,14),-14,0,.35,.42);add(T['pilha']+.02,grave(75,32,.9,4),-9,0,.2)
# 5 três coisas
add(T['pilha']+.36,varre(.6,180,3200,15,.45),-17,0,.2,.25)
for i in range(3): add(T['separa']+.10+i*.09,lib('casino-audio_card-slide-%d'%(i+4)),-16,-.2+.2*i,.2);add(T['separa']+.36+i*.09,lib('interface-sounds_drop-00%d'%(i+1),1+.1*i),-17,-.35,.25)
add(T['um']+.1,varre(.6,250,4000,16,.5),-18,0,.2,.3);add(T['pronto'],lib('interface-sounds_maximize-006'),-17);add(T['pronto']+.03,sino(1318,.9),-20,0,.4);add(T['pronto']+.06,sino(1976,.9),-22,0,.4)
for i in range(3): add(T['pronto']+.05+i*.05,pop(500+130*i,.1),-20,(-.4,.4,.45)[i])
add(T['dois']+.1,varre(.55,280,4200,17,.5),-18,0,.2,.28)
FR='Bolo caseiro, entregue hoje.';rg=np.random.default_rng(5)
for k in range(len(FR)):
    if FR[k]!=' ': add(T['digita']-.35+(k+1)/len(FR)*.97,lib('ui-audio_click%d'%(1+k%5),.95+.12*rg.random()),-25+2*rg.random(),-.25+.01*k,.1)
add(T['bolo'],pop(420,.18),-15,.35);add(T['bolo']+.03,lib('impact-sounds_impactplate-light-001'),-18,.35,.3);add(T['bolo']+.2,brilho(1568,.8,3,4,.05),-26,.35,.4)
add(T['tres']+.15,varre(.6,240,3800,18,.5),-18,0,.2,.3);add(T['tres']+.5,lib('impact-sounds_impactplate-heavy-002'),-19,0,.2)
add(T['cresce'],boing(120,.5),-14);add(T['cresce'],lib('sci-fi-sounds_forcefield-001',1.4),-25,0,.2)
c=T['clique'];add(c-.62,pulinho(0),-18,.6);add(c-.35,lib('impact-sounds_footstep-wood-001'),-15,.4);add(c-.30,varre(.34,500,3800,19,.4),-20,.2)
add(c,lib('impact-sounds_impactplate-heavy-000',.8),-10,0,.25);add(c,grave(130,38,.8,5),-9,0,.2);add(c+.01,lib('interface-sounds_switch-006'),-12);add(c+.02,varre(.6,300,2200,20,.12),-16,0,.35)
add(c+.24,boing(260,.35),-14,0,.2);add(c+.25,varre(.5,500,8000,21,.3),-17,0,.2)
b=T['balao'];add(b,pop(460,.2,.9),-15)
for i in range(3): add(b+.05+i*.09,pop(780+120*i,.07),-20,-.12+.12*i)
add(b+.45,lib('interface-sounds_pluck-002'),-15,-.2,.25);add(T['resp'],pop(640,.16),-14,.35);add(T['resp']+.06,lib('interface-sounds_pluck-001',1.2),-15,.35,.25)
add(T['junta']+.3,suga(.42,22),-15,0,.2,.36);add(T['venda']-.02,lib('impact-sounds_impactmetal-heavy-002'),-17,0,.3);add(T['venda'],sino(988,1.4,((1,1,4),(1.5,.6,5),(2.67,.5,7),(4.2,.3,10))),-14,0,.4);add(T['venda']+.03,lib('casino-audio_chips-stack-2'),-16);add(T['venda']+.02,lib('rpg-audio_handlecoins2'),-18)
# 6 marca
l=T['logo'];add(l+.3,varre(.7,350,5200,23,.55),-15,0,.25,.35)
for i in range(5): add(l+.06+i*.085,sino(1480+i*90,.25),-28,-.2+.1*i,.3)
add(l+.58,grave(85,34,1.0,3.6),-10,0,.25);add(l+.58,lib('impact-sounds_impactbell-heavy-002',.9),-16,0,.4);add(T['brilho']-.03,brilho(1175,1.5,4,9,.045),-20,.1,.5)
add(T['cta']+.35,varre(.6,300,4600,24,.55),-18,0,.2,.3)
for i in range(4): add(T['site']+i*.07+.22,lib('impact-sounds_impactplank-medium-00%d'%i,.75+.06*i),-14,-.3+.2*i,.2);add(T['site']+i*.07+.22,grave(120-8*i,48,.25,12),-13)
add(T['seta']-.03,pop(560,.14),-17)
for k in range(1,3): add(T['seta']+k*.449,lib('interface-sounds_drop-004',.9+.1*k),-20)
add(T['site']+.63,lib('impact-sounds_footstep-wood-003'),-16,-.4)
add(T['card']+.2,varre(.45,300,3600,25,.5),-19,0,.2,.2);add(T['card']+.22,lib('interface-sounds_maximize-008'),-21)
for k in range(15): add(T['digitaA']+(k+1)/15*.75,lib('ui-audio_switch%d'%(1+(k*7)%30),1+.1*rg.random()),-24+2*rg.random(),-.3+.03*k)
s=T['seguir'];add(s-.42,pulinho(1),-18,-.4);add(s,lib('ui-audio_mouserelease1') if glob.glob(f'{LIB}/**/kenney_ui-audio_mouserelease1.wav',recursive=True) else lib('ui-audio_click3'),-11,.3);add(s,grave(140,60,.22,14),-13,.3);add(s+.08,lib('interface-sounds_confirmation-001'),-14,.2,.3);add(s+.10,brilho(1397,1.2,6,7,.04),-22,.2,.45)
add(s+.3,pulinho(3),-18,.3);add(s+.72,lib('impact-sounds_footstep-wood-004'),-16,.4)
fechar()
