import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='mproc'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-16) for i in (2,3,5)]
ev+=[(0.1,'impacto',-14),(W(0,'férias'),'tensao',-20,{'dmax':3})]+[(0.2+i*0.1,'digitacao',-25,{'cut':0.12}) for i in range(6)]
ev+=[(L(1)+0.3+i*0.24,'papel',-22,{'cut':0.25}) for i in range(5)]+[(W(1,'gargalo'),'impacto',-8)]
ev+=[(W(2,'memória')+0.2,'papel',-18,{'cut':0.5}),(W(2,'processo')-0.6,'tensao',-18,{'dmax':2.5}),(W(2,'processo'),'impacto',-9)]
ev+=[(W(3,'etapa')-0.2+i*0.2,'papel',-19,{'cut':0.35}) for i in range(4)]+[(W(3,'quem')+i*0.15,'digitacao',-22,{'cut':0.15}) for i in range(4)]
ev+=[(W(4,'pronto')+i*0.35,'camera',-21,{'cut':0.3}) for i in range(4)]
ev+=[(L(5)+0.3,'whoosh',-16),(W(5,'acompanhar')-0.2,'impacto',-13)]
cta=LE(5)+0.2; press=W(6,'consulting')+0.45
ev+=[(cta,'whoosh',-15)]+[(cta+0.4+i*(press-0.2-cta-0.4)/14,'digitacao',-25,{'cut':0.1}) for i in range(14)]+[(press,'camera',-14),(W(6,'comenta')+0.2,'impacto',-12)]
run(K,'consulting',ev,bpm=88,music_db=-25)
