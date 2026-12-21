# Efeitos + trilha do lote de historinhas 21/12 ("Na minha cidade, todo mundo…"): HFiado, HLeo, HAntonio.
# Uso: PYTHONHASHSEED=0 python3 som_hlote.py hfiado hleo hantonio   (SEM_MUSICA=1 para a versão sem música)
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
MARCA={'hfiado':'consulting','hleo':'studios','hantonio':'surgilar','hze':'consulting','hbeto':'studios','hdomingo':'surgilar'}
# (linha, palavra, efeito, volume, deslocamento)
KEYS={
 'hfiado':[(0,'cidade','brilho',-20,0),(0,'fiado','pop',-16,0),(1,'anota','papel',-16,0),(1,'caderninho','papel',-18,0),(2,'acerta','dinheiro',-17,0),
   (3,'molhou','impacto',-12,0),(3,'molhou','tensao',-21,0.1),(3,'borrado','papel',-18,0),(4,'ninguém','pop',-17,0.15),(4,'ninguém','pop',-17,0.4),(4,'ninguém','pop',-17,0.65),
   (5,'vendi','tensao',-19,0),(5,'quem','impacto',-13,0),(6,'gl12','brilho',-15,0),(6,'gl12','impacto',-14,0),
   (7,'planilha','clique',-16,0),(7,'quem','pop',-17,0),(7,'quanto','pop',-17,0),(7,'vence','pop',-17,0),(8,'nome','sucesso',-15,0),(8,'data','pop',-15,0)],
 'hleo':[(0,'cidade','brilho',-20,0),(0,'léo','digital',-18,0),(1,'todo','notificacao',-17,0),(1,'horário','notificacao',-18,0),(1,'jeito','notificacao',-18,0),(1,'mandando','notificacao',-17,0),(1,'mensagem','notificacao',-18,0.1),
   (2,'tem','pop',-14,0),(2,'que','pop',-14,0),(2,'quanto','pop',-14,0),(2,'quanto','impacto',-14,0),(3,'máquina','digital',-17,0),(3,'celular','notificacao',-16,0),
   (4,'desculpa','clique',-15,0),(5,'marcado','notificacao',-15,0),(5,'outro','impacto',-12,0),(5,'outro','tensao',-21,0.05),
   (6,'gl12','brilho',-15,0),(6,'gl12','digital',-14,0),(7,'dia','clique',-13,0.1),(7,'horário','clique',-13,0.1),(7,'confirma','clique',-12,0),(7,'sozinho','sucesso',-15,0),(8,'avisa','notificacao',-12,0)],
 'hantonio':[(0,'cidade','brilho',-20,0),(0,'plástico','pop',-17,0),(1,'quatro','pop',-16,0),(1,'quatro','pop',-16,0.22),(1,'quatro','pop',-16,0.44),(1,'quatro','pop',-16,0.66),(1,'cor','brilho',-17,0),
   (2,'sol','brilho',-18,0),(2,'chuva','whoosh',-16,0),(2,'mais','brilho',-18,0),(2,'mole','tensao',-20,0),(3,'aniversário','sucesso',-19,0),(3,'crec','impacto',-9,0),(3,'crec','papel',-12,0.02),
   (5,'comfy','brilho',-16,0),(5,'surgilar','pop',-17,0),(6,'corano','pop',-16,0),(6,'aguenta','impacto',-13,0),(6,'cento','whoosh',-18,0),(7,'aguenta','whoosh',-16,-0.2),(7,'eu','impacto',-12,0.15),(8,'família','sucesso',-16,0)],
 'hze':[(0,'cidade','brilho',-20,0),(0,'orçamento','papel',-16,0),(0,'orçamento','papel',-17,0.2),(0,'orçamento','papel',-17,0.4),(1,'mede','whoosh',-18,0),(1,'manda','notificacao',-14,0),(2,'chama','pop',-15,0.2),
   (3,'esquecia','whoosh',-18,0),(3,'zé','brilho',-18,0),(4,'orçamento','papel',-16,0),(4,'enviado','papel',-17,0.3),(4,'ninguém','papel',-17,0.2),(4,'voltava','papel',-17,0.3),(4,'falar','tensao',-21,0),
   (5,'fechei','impacto',-13,0),(5,'nada','tensao',-20,0),(6,'gl12','brilho',-15,0),(6,'gl12','impacto',-14,0),
   (7,'crm','clique',-15,0),(7,'etapa','whoosh',-17,0),(7,'parado','tensao',-20,0),(7,'aviso','notificacao',-12,0),(7,'retornar','pop',-15,0),(8,'esquece','pop',-16,0),(8,'lembra','sucesso',-14,0)],
 'hbeto':[(0,'cidade','brilho',-20,0),(0,'beto','pop',-16,0),(1,'perguntar','pop',-17,0),(1,'rua','pop',-17,0),(2,'procurar','brilho',-18,0),
   (3,'google','clique',-17,0),(3,'google','clique',-19,0.15),(3,'google','clique',-19,0.3),(4,'cardápio','impacto',-15,0.15),(4,'endereço','impacto',-15,0.15),(4,'telefone','impacto',-14,0.15),(5,'lado','tensao',-20,0),
   (6,'gl12','brilho',-15,0),(6,'gl12','digital',-14,0),(7,'cardápio','pop',-16,0),(7,'fotos','pop',-16,0),(7,'mapa','pop',-16,0),(7,'botão','clique',-14,0),(8,'acha','sucesso',-16,0),(8,'pede','notificacao',-12,0)],
 'hdomingo':[(0,'cidade','brilho',-20,0),(0,'cochila','whoosh',-20,0),(1,'balde','impacto',-14,0),(2,'mesinha','impacto',-15,0),(2,'cadeira','impacto',-15,0),(2,'caixa','impacto',-14,0),
   (3,'falta','tensao',-21,0),(4,'natal','brilho',-16,0),(4,'presente','pop',-15,0),(5,'conjunto','papel',-13,0),(5,'conjunto','sucesso',-15,0.1),(5,'surgilar','brilho',-17,0),
   (6,'trinta','whoosh',-18,0),(6,'cento','whoosh',-18,0),(6,'quilos','impacto',-14,0),(7,'agora','sucesso',-15,0),(8,'balde','pop',-15,0.2),(8,'balde','pop',-15,0.45),(8,'balde','pop',-15,0.7),(8,'lavanderia','impacto',-15,0)],
}
PRESS={'consulting':'consulting','studios':'studios','surgilar':'surgilar'}
for K in sys.argv[1:]:
    L,LE,W,tl=T(K); m=MARCA[K]; n=len(tl['lines'])-1
    ev=[(L(i)-0.3,'whoosh',-17) for i in range(1,n)]
    for (i,w,e,db,off) in KEYS[K]:
        x=W(i,w)+off; ev.append((x-0.04,e,db,{'cut':0.15} if e in('pop','clique') else ({'dmax':0.9} if e=='tensao' else {})))
    a=LE(n-1)+0.15; press=W(n,PRESS[m])+0.4; call=W(n,'comenta' if any('comenta' in w['w'].lower() for w in tl['lines'][n]['words']) else 'chama')
    ts,te=a+0.4,max(a+0.8,press-0.2)
    ev+=[(a,'whoosh',-15)]+[(ts+i*0.06,'clique',-26,{'cut':0.04}) for i in range(int((te-ts)/0.06))]
    ev+=[(press,'clique',-12),(press+0.1,'pop',-18,{'cut':0.15}),(call+0.2,'impacto',-13),(call+0.25,'brilho',-18)]
    run(K,m,ev,bpm={'consulting':100,'studios':118,'surgilar':92}[m],music_db=-23)
