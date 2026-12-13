import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
K='hconsult'; L,LE,W,tl=T(K)
ev=[(L(i)-0.18,'whoosh',-16) for i in (1,2,3,4,5,6,8)]
ev+=[(0.3,'digitacao',-24,{'cut':0.25}),(W(0,'vendeu'),'digitacao',-22,{'cut':0.25}),(W(0,'não'),'impacto',-13),
 (L(1)+0.05,'papel',-16),(L(1)+1.25,'papel',-20,{'cut':0.5}),
 (L(2),'tensao',-20,{'dmax':3}),(W(2,'nenhum'),'impacto',-15),
 (W(3,'esperando'),'digitacao',-20,{'cut':0.3}),(W(3,'pedido')+0.2,'digitacao',-20,{'cut':0.3}),
 (W(4,'cancelar')-0.3,'digitacao',-21,{'cut':0.3}),(W(4,'cancelar'),'impacto',-10),
 (W(5,'era')+0.9,'tensao',-19,{'dmax':2.5}),(W(5,'controle'),'impacto',-9),
 (W(6,'entrada'),'papel',-19,{'cut':0.4}),(W(6,'saída'),'papel',-19,{'cut':0.4}),
 (W(7,'avisa'),'impacto',-16),(W(7,'mínimo'),'coracao',-18,{'dmax':3}),
 (W(8,'confere'),'camera',-16),(W(8,'dois'),'papel',-20,{'cut':0.3})]
cta=LE(8)+0.1; press=W(9,'consulting')+0.45
ev+=[(cta,'whoosh',-15)]+[(cta+0.4+i*(press-0.2-cta-0.4)/14,'digitacao',-25,{'cut':0.1}) for i in range(14)]+[(press,'camera',-14),(W(9,'comenta')+0.2,'impacto',-13)]
run(K,'consulting',ev,bpm=84,music_db=-26)
