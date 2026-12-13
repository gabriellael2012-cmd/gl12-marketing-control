import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hclara'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-16) for i in (1,2,3,4,5,6,7,8)]
ev+=[(W(0,'ninguém'),'impacto',-15),
 (L(1)+0.2,'digital',-20,{'cut':0.6})]
ev+=[(L(3)+i*0.32,'clique',-17) for i in range(6)]
ev+=[(W(3,'doce'),'impacto',-16),
 (W(4,'poucos')-0.2,'whoosh',-18),(W(4,'segundos'),'whoosh',-18),(LE(4)-0.15,'whoosh',-18),
 (W(5,'gl12'),'digital',-14),
 (W(6,'introdução'),'impacto',-15),(W(6,'doce'),'whoosh',-17),(W(6,'legenda'),'digitacao',-18,{'cut':0.6}),(W(6,'ritmo'),'digital',-16),
 (W(7,'outro'),'impacto',-14),
 (W(8,'fim'),'digital',-16),(W(8,'pedidos'),'notificacao',-15),(W(8,'natal')+0.1,'notificacao',-16),(W(8,'chegar'),'notificacao',-16)]
cta=LE(8)+0.15; press=W(9,'studios')+0.3
ev+=[(cta,'whoosh',-15),(press,'clique',-12),(W(9,'comenta')+0.2,'digital',-14)]
run(K,'studios',ev,bpm=112,music_db=-24)
