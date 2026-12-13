import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hpaulo'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-18) for i in (1,2,3,4,5,6,8,9)]
ev+=[(W(0,'funcionário'),'pop',-18),(W(0,'continuou'),'impacto',-14),(W(0,'continuou')+0.12,'impacto',-18),
 (W(1,'atrasando'),'impacto',-16),
 (W(3,'semanas'),'papel',-17,{'cut':0.5}),(W(3,'semanas')+0.45,'papel',-18,{'cut':0.5}),(W(3,'atrasando'),'impacto',-15),
 (W(4,'whatsapp')-0.1,'notificacao',-16),(W(4,'caderno')-0.1,'papel',-16,{'cut':0.6}),(W(4,'planilha')-0.1,'clique',-15),
 (W(5,'gl12'),'impacto',-14),
 (W(6,'caminho'),'clique',-17),(W(6,'entrada'),'clique',-17),(W(6,'entrega'),'clique',-17),
 (W(7,'perdia'),'tensao',-16,{'dmax':2}),(W(7,'problema'),'impacto',-15),
 (W(8,'caminho'),'impacto',-12),
 (W(9,'lugar'),'clique',-16),(W(9,'responsável'),'clique',-16),(W(9,'etapa'),'clique',-16)]
cta=LE(9)+0.15; press=W(10,'consulting')+0.45
ev+=[(cta,'whoosh',-15),(press,'clique',-12),(W(10,'comenta')+0.2,'impacto',-15)]
run(K,'consulting',ev,bpm=88,music_db=-26)
