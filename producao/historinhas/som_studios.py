import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hstudios'; L,LE,W,tl=T(K)
ev=[]
for i in (1,2,3,4,5,6,7,8): ev.append((L(i)-0.18,'whoosh',-15))
ev+=[(0.15,'notificacao',-20),(0.6,'pop',-22),
 (W(1,'clicou')+0.15,'clique',-14),
 (L(2)+0.05,'digital',-24,{'cut':1.3}),
 (L(3),'clique',-12),(L(3)+0.33,'clique',-12),(L(3)+0.66,'clique',-12),(W(3,'fechou'),'whoosh',-12),
 (L(4)+0.25,'notificacao',-15),
 (L(5)+0.6,'notificacao',-22),
 (L(6)+0.25,'pop',-18),(L(6)+0.47,'pop',-18),(L(6)+0.69,'clique',-17),(L(6)+0.91,'pop',-18),(L(6)+1.13,'clique',-17),
 (W(7,'rápido'),'clique',-14),(W(7,'produto'),'clique',-14),(W(7,'whatsapp'),'clique',-14),
 (W(8,'clica')+0.1,'clique',-13),(W(8,'mensagem'),'notificacao',-12)]
cta=LE(8)+0.1; press=W(9,'studios')+0.3
ev+=[(cta,'whoosh',-14)]+[(cta+0.4+i*(press-0.2-cta-0.4)/10,'digitacao',-24,{'cut':0.12}) for i in range(10)]+[(press,'clique',-10),(W(9,'comenta')+0.2,'digital',-15,{'cut':0.8})]
run(K,'studios',ev,bpm=104)
