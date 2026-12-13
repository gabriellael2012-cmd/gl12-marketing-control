import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hsurgi'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-17) for i in (1,2,3,4,5,6,7,8)]
ev+=[(0.4,'notificacao',-22),(1.0,'notificacao',-24),(1.5,'notificacao',-24),
 (W(1,'pendurou'),'brilho',-16,{'dmax':2.6}),
 (W(3,'desbotadas'),'impacto',-17),(W(3,'trincada'),'impacto',-13),(W(3,'trincada')+0.3,'papel',-18,{'cut':0.4}),
 (L(4),'ambiente',-26,{'dmax':12,'cut':2.2}),
 (L(5)+0.2,'brilho',-17,{'dmax':2.6}),
 (W(6,'corda'),'notificacao',-17),(W(6,'madeira'),'notificacao',-17),(W(6,'alumínio'),'notificacao',-17),
 (L(7),'brilho',-16,{'dmax':2.6}),
 (L(8)+0.1,'brilho',-18,{'dmax':2.6}),(W(8,'lugar'),'impacto',-17)]
cta=LE(8)+0.15; press=W(9,'surgilar')+0.4
ev+=[(cta,'whoosh',-15),(press,'notificacao',-13),(W(9,'chama')+0.2,'brilho',-15,{'dmax':2.6})]
run(K,'surgilar',ev,bpm=78,music_db=-25)
