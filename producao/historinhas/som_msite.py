import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='msite'; L,LE,W,tl=T(K)
ev=[(L(i)-0.2,'whoosh',-16) for i in (1,2,3,4,5,6,7)]
ev+=[(0.12,'whoosh',-18)]+[(0.45+i*0.12,'digitacao',-21,{'cut':0.1}) for i in range(9)]
e=W(0,'google')+0.15; ev+=[(e,'clique',-12)]+[(e+0.15+i*0.13,'pop',-19) for i in range(3)]+[(W(0,'encontrou'),'digital',-15,{'cut':0.5})]
ev+=[(W(1,'link'),'tensao',-15,{'dmax':1.2}),(W(1,'link'),'clique',-11)]
ev+=[(W(1,'número')+i*0.32,'notificacao',-19) for i in range(3)]+[(W(1,'ninguém'),'tensao',-16,{'dmax':1.6})]
ev+=[(L(2)+0.45+i*0.17,'pop',-20) for i in range(6)]+[(W(2,'estrutura'),'brilho',-15)]
ev+=[(W(3,'mensagem')+i*0.13,'digitacao',-22,{'cut':0.1}) for i in range(8)]+[(W(3,'quem'),'clique',-15)]
ev+=[(W(4,'fotos')+i*0.12,'pop',-18) for i in range(3)]+[(W(4,'serviços')+i*0.1,'clique',-18) for i in range(3)]+[(W(4,'depoimentos'),'pop',-16)]
p=W(5,'whatsapp'); ev+=[(L(5)+0.1,'digital',-17,{'cut':0.6}),(p,'clique',-10),(p+0.2,'notificacao',-14)]
ev+=[(L(6)-0.15,'digital',-15,{'cut':0.7}),(L(6)+0.5,'brilho',-16)]+[(W(6,k),'pop',-16) for k in ('leve','rápido','celular')]
ev+=[(W(7,k),'notificacao',-15) for k in ('atende','enquanto','dorme')]
cta=LE(7)+0.35; press=W(8,'studios')+0.3
ev+=[(cta,'whoosh',-14)]+[(cta+0.4+i*(press-0.2-cta-0.4)/12,'digitacao',-24,{'cut':0.1}) for i in range(12)]+[(press,'clique',-10),(W(8,'comenta')+0.2,'sucesso',-15)]
run(K,'studios',ev,bpm=112,music_db=-24)
