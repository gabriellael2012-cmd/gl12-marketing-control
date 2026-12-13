import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hmedellin'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-17) for i in (1,2,3,4,5,6,7,8,9)]
ev+=[(0.25,'impacto',-16),(W(0,'três'),'impacto',-14),
 (L(1)+0.3,'brilho',-18,{'dmax':2.6}),(W(1,'brinde'),'brilho',-15,{'dmax':2.6}),
 (W(2,'bamba'),'impacto',-15),(W(2,'bamba')+0.15,'papel',-18,{'cut':0.4}),
 (W(3,'pé'),'pop',-17),
 (W(4,'gelo'),'impacto',-15),
 (L(6)+0.2,'brilho',-17,{'dmax':2.6}),(W(6,'medellín'),'notificacao',-15),
 (W(7,'quatro'),'clique',-16),(W(7,'mesa'),'clique',-16),(W(7,'inox'),'clique',-16),
 (W(8,'tricô'),'clique',-16),(W(8,'cumaru'),'clique',-16),(W(8,'alumínio'),'clique',-16),
 (W(9,'brinde'),'brilho',-14,{'dmax':2.6}),(W(9,'lugar'),'impacto',-17)]
cta=LE(9)+0.15; press=W(10,'surgilar')+0.4
ev+=[(cta,'whoosh',-15),(press,'notificacao',-13),(W(10,'chama')+0.2,'brilho',-15,{'dmax':2.6})]
run(K,'surgilar',ev,bpm=80,music_db=-25)
