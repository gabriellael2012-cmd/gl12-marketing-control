import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='mpuff'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-17) for i in (1,2,3,4,5,6,7)]
ev+=[(0.3,'whoosh',-14),(0.75,'impacto',-9),(1.0,'brilho',-20,{'dmax':2.6}),
 (L(1)+0.3,'whoosh',-15),(W(1,'400'),'impacto',-15),
 (L(2),'papel',-22,{'cut':2.5,'dmax':4}),(W(2,'isopor'),'notificacao',-19),(W(2,'espuma'),'notificacao',-19),
 (W(3,'corano'),'notificacao',-17),(W(3,'zíper')-0.2,'papel',-15,{'cut':1.1}),
 (W(4,'aguenta')-0.1,'whoosh',-15),(W(4,'aguenta')+0.35,'impacto',-8),
 (W(5,'metro'),'papel',-20,{'cut':0.6}),(W(5,'noventa'),'papel',-20,{'cut':0.6}),(W(5,'pesa'),'impacto',-17),
 (W(6,'fabricado'),'impacto',-12),(W(6,'fabricado')+0.1,'brilho',-17,{'dmax':2.6}),
 (L(7)+0.1,'notificacao',-21),(L(7)+0.34,'notificacao',-22),(L(7)+0.58,'notificacao',-22),(W(7,'mesmo'),'brilho',-17,{'dmax':2.6})]
cta=LE(7)+0.35; press=W(8,'surgilar')+0.4
ev+=[(cta,'whoosh',-15),(press,'notificacao',-13),(W(8,'chama')+0.2,'brilho',-15,{'dmax':2.6})]
run(K,'surgilar',ev,bpm=90,music_db=-24)
