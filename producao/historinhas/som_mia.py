import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='mia'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-16) for i in (2,3,4,5)]
ev+=[(0.15+i*0.22+0.4,'pop',-19) for i in range(6)]+[(W(0,'mão'),'digital',-13,{'cut':0.6})]
ev+=[(L(1)+0.5,'digital',-14,{'cut':0.8}),(L(1)+0.6,'whoosh',-15)]+[(W(1,'repetitivo')+i*0.08,'clique',-19) for i in range(0,6,2)]
ev+=[(L(2)+0.2+i*0.3,'notificacao',-18) for i in range(3)]+[(W(2,'respostas'),'digital',-18,{'cut':0.5}),(W(2,'envia'),'clique',-12),(W(2,'envia')+0.05,'notificacao',-15)]
ev+=[(W(3,'legenda')+i*0.23,'digitacao',-20,{'cut':0.12}) for i in range(6)]
ev+=[(W(4,'ideias')+i*0.16,'pop',-19) for i in range(7)]
ev+=[(L(5),'digital',-15,{'cut':0.6}),(W(5,'faz'),'clique',-11),(W(5,'faz')+0.05,'notificacao',-14)]
cta=LE(5)+0.2; press=W(6,'studios')+0.3
ev+=[(cta,'whoosh',-14)]+[(cta+0.4+i*(press-0.2-cta-0.4)/12,'digitacao',-24,{'cut':0.1}) for i in range(12)]+[(press,'clique',-10),(W(6,'comenta')+0.2,'digital',-15,{'cut':0.8})]
run(K,'studios',ev,bpm=112,music_db=-24)
