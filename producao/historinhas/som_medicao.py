import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='medicao'; L,LE,W,tl=T(K)
ev=[(L(i)-0.2,'whoosh',-16) for i in (1,3,5,7)]
ev+=[(0.12,'whoosh',-18),(0.45,'impacto',-14),(W(0,'amador')-0.05,'impacto',-12)]
ev+=[(L(1)+0.25+i*0.03,'pop',-27,{'cut':0.05}) for i in range(10)]+[(W(2,'abafado'),'tensao',-17,{'dmax':1.6})]
ev+=[(W(2,'vai')+i*0.12,'whoosh',-26) for i in range(4)]
ev+=[(L(3)+0.25,'pop',-18),(L(3)+0.65,'pop',-18),(W(4,'sem'),'clique',-12),(W(4,'pequena')+0.9,'tensao',-18,{'dmax':1.0}),(W(4,'pequena')+1.3,'brilho',-18)]
ev+=[(L(5)+0.4,'clique',-16)]+[(L(5)+0.7+i*0.55,'clique',-24,{'cut':0.08}) for i in range(4)]
ev+=[(W(6,'decidem'),'tensao',-16,{'dmax':1.8}),(W(6,'decidem')+0.6,'brilho',-22)]
ev+=[(L(7)+0.75,'whoosh',-14),(L(7)+1.7,'brilho',-14),(W(7,'outro'),'impacto',-16)]
cta=LE(7)+0.35; press=W(8,'studios')+0.3
ev+=[(cta,'whoosh',-15)]+[(cta+0.4+i*(press-0.2-cta-0.4)/14,'digitacao',-25,{'cut':0.1}) for i in range(14)]+[(press,'camera',-14),(W(8,'comenta')+0.2,'impacto',-13)]
run(K,'studios',ev,bpm=112,music_db=-24)
