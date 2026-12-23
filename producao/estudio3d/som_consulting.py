"""GL12 Consulting: madeira, papel, metal seco e graves curtos. VIDEO=consulting som_consulting.py mudo.mp4 final.mp4"""
from sons import *
def pedra(i,db=0): return lib('impact-sounds_impactwood-heavy-00%d'%(i%5),.62+.05*(i%4))
def risca(d,s): return arrasta(d,s,500,3800)
# 1 puxam o bloco de baixo: madeira raspando, torre rangendo
add(.0,risca(.62,1),-15,-.3,.15);add(.02,lib('rpg-audio_creak1'),-15,.1,.2);add(.08,grave(80,40,.5),-13);add(.72,lib('impact-sounds_impactwood-light-000',.7),-15,-.4)
for k,t in enumerate((1.15,1.75,2.35,2.95,3.45)): add(t,lib('rpg-audio_creak%d'%(1+k%3),.86+.07*k),-21+k*.9,(-.3,.3)[k%2],.25)
for k in range(9): add(T['quase']+.12+k*.2,lib('impact-sounds_impactwood-light-00%d'%((0,1,4)[k%3]),.8+.03*k),-26+k*.7,.3*np.sin(k*2),.2)
# cai tudo
add(T['cai'],varre(.6,1800,160,2,.55),-15,0,.2,.05)
for k,(d,p) in enumerate(((.26,-.4),(.33,.3),(.40,-.1),(.47,.5),(.54,-.5),(.63,.2),(.74,0),(.9,.4),(1.04,-.3))): add(T['cai']+d,pedra(k),-11-k*.9,p,.22);add(T['cai']+d,grave(120-6*k,42,.35,9),-10-k,p*.4)
add(T['chao'],lib('impact-sounds_impactplank-medium-001',.6),-11,0,.3);add(T['chao']+.05,ruido(.9,3)*np.exp(-tt(.9)*6)*.3,-24,0,.4)
# VOCÊ pula, abre, tudo entra
add(T['hop']-.1,varre(.4,300,2600,4,.5),-20,0);add(T['hop']+.42,pedra(2),-13,0,.2);add(T['hop']+.42,grave(95,45,.35,9),-13)
add(T['abre'],lib('rpg-audio_belthandle1'),-15,0,.2);add(T['abre']+.08,lib('rpg-audio_creak3',1.25),-18,0,.25)
for k,e in enumerate(('e1','e2','e3','e4','e5')): add(T[e]-.32,varre(.34,400,3400,5+k,.6),-20-5*(k==3),(-.4,.4)[k%2]);add(T[e],lib('impact-sounds_impactgeneric-light-00%d'%((0,1,2,4,0)[k]),.75+.06*k),-11-6*(k>=3),0,.15);add(T[e],grave(130+14*k,60,.24,13),-13-6*(k>=3))
add(T['fecha'],lib('rpg-audio_doorclose-2') if glob.glob(f'{LIB}/**/kenney_rpg-audio_doorclose-2.wav',recursive=True) else lib('impact-sounds_impactplank-medium-003',.7),-12,0,.2);add(T['fecha'],grave(85,38,.5,7),-11);add(T['fecha']+.5,lib('rpg-audio_clothbelt'),-20,.1)
add(T['foge'],boing(150,.3),-21,.3);add(T['foge']+.08,varre(.4,500,2600,11,.4),-19,.4);add(T['foge']+.55,lib('impact-sounds_impactwood-light-001',.75),-13,.45,.25);add(T['foge']+.75,lib('impact-sounds_impactwood-light-004',.8),-18,.5,.25)
# 2 planilha
add(T['sai']-.05,lib('rpg-audio_belthandle2'),-17);add(T['sai']+.05,suga(.4,12),-18)
for k in range(15): add(T['sai']+.10+k*.052,lib(('casino-audio_card-shove-4','casino-audio_card-slide-1','casino-audio_card-place-2')[k%3],.92+.025*(k%6)),-19,-.5+k*.07,.15)
add(T['junta'],varre(.45,260,3000,13,.6),-17,0,.2,.1)
for k in range(5): add(T['junta']+.2+k*.045,lib('interface-sounds_click-00%d'%(2+k%4)),-17,-.2+.1*k,.12)
add(T['so']+.22,lib('impact-sounds_impactplate-medium-000',.8),-15,0,.25);add(T['so']+.22,grave(100,48,.4,9),-12)
for k in range(5): add(T['dono']+k*.06,lib('ui-audio_switch%d'%(3+k*4)),-17,.05+.03*k,.15);add(T['data']+k*.06,lib('interface-sounds_select-00%d'%(1+k%2),.9+.05*k),-19,.3+.03*k,.15)
# 3 degraus
add(T['degrau'],varre(.6,180,2200,14,.5),-17,0,.2,.05)
for k in range(5): add(T['degrau']+.22+k*.07,lib('impact-sounds_impactplate-light-00%d'%(2+k%2),.7+.07*k),-15,-.4+.2*k,.2)
import itertools
for h in range(3):
    for k in range(5): t=T['p0']+h*.3+k*.27;add(t+.0,lib(('impact-sounds_footstep-wood-000','impact-sounds_footstep-wood-002','rpg-audio_footstep0%d'%(k))[h],1+.05*k),-19-h,-.4+.2*k,.15)
for k in range(5): add(T['p0']+k*.27,pop(300+55*k,.12,.5),-23,-.4+.2*k)
# 4 remonta e tira você
for k in range(8): add(T['monta']+.10+k*.075,pedra(k+1),-16+.3*k,.25*(-1)**k,.15);add(T['monta']+.10+k*.075,grave(90+9*k,50,.18,15),-17)
add(T['tira'],risca(.5,15),-14,-.3);add(T['tira']+.05,lib('rpg-audio_creak2',.9),-19,0,.2);add(T['tira']+.5,varre(.5,300,1800,16,.4),-20,-.6)
add(T['firme'],lib('impact-sounds_impactplate-heavy-003',.75),-11,0,.3);add(T['firme'],grave(75,34,.8,4.5),-9,0,.2)
# 5 marca e chamada
l=T['logo'];add(l+.05,varre(.6,300,3800,17,.55),-16,0,.25,.1);add(l+.42,lib('impact-sounds_impactbell-heavy-000',.8),-17,0,.4);add(l+.42,grave(82,34,.9,4),-10);add(T['brilho'],lib('impact-sounds_impactglass-light-000',.8),-21,.2,.45);add(T['brilho']+.02,sino(784,1.2),-24,0,.45)
add(T['cta']+.1,varre(.5,280,3200,18,.55),-18)
for i in range(8): add(T['site']+i*T['dl']+.22,lib('impact-sounds_impactwood-heavy-00%d'%(i%5),.8+.04*i),-16,-.4+.11*i,.15);add(T['site']+i*T['dl']+.22,grave(115-5*i,50,.2,14),-17)
add(T['seta'],lib('impact-sounds_impacttin-medium-000',.7),-20);add(T['card']+.1,varre(.4,300,2800,19,.5),-20);add(T['card']+.2,lib('impact-sounds_impactplate-medium-002',.9),-19,0,.2)
r=np.random.default_rng(3)
for k in range(16): add(T['digitaA']+k*.045,lib('ui-audio_click%d'%(1+k%5),.8+.1*r.random()),-24+2*r.random(),-.3+.03*k,.08)
s=T['seguir'];add(s-.34,varre(.34,1500,300,20,.7),-21,.3);add(s,lib('interface-sounds_click-005',.7),-10,.3,.12);add(s,grave(125,52,.3,11),-10,.2);add(s+.08,sino(587,1.1),-20,.1,.4);add(s+.16,sino(880,1.2),-20,.1,.4);add(s+.75,lib('impact-sounds_impactwood-light-000',.9),-17,.1,.2)
fechar()
