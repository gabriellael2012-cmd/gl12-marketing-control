# Efeitos + trilha do lote de motions 21/12 (MCPreco, MCNum, MSSite, MSAgenda, MGLow, MGMao).
# Uso: PYTHONHASHSEED=0 python3 som_lote.py mcpreco mcnum ...   (SEM_MUSICA=1 para a versão sem música)
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
MARCA={'mcpreco':'consulting','mcnum':'consulting','mssite':'studios','msagenda':'studios','mglow':'surgilar','mgmao':'surgilar'}
# (linha, palavra, efeito, volume) nos momentos de destaque de cada vídeo
KEYS={
 'mcpreco':[(0,'paga','sucesso',-17),(0,'falta','impacto',-14),(0,'falta','tensao',-22),(1,'erro','impacto',-11),(2,'copia','papel',-19),(2,'custo','pop',-17),(2,'taxa','pop',-17),(2,'imposto','pop',-17),(2,'tempo','pop',-17),(3,'monta','brilho',-18),(4,'ganha','dinheiro',-15),(4,'verdade','pop',-16)],
 'mcnum':[(0,'três','impacto',-12),(0,'semana','clique',-18),(1,'um','impacto',-14),(2,'dois','impacto',-14),(3,'três','impacto',-14),(4,'monta','sucesso',-16),(4,'painel','brilho',-18)],
 'mssite':[(0,'duas','brilho',-17),(0,'google','notificacao',-20),(1,'concorrente','impacto',-13),(2,'faz','pop',-17),(2,'trabalhos','pop',-17),(2,'whatsapp','clique',-13),(3,'enquanto','notificacao',-14),(4,'rápido','whoosh',-18),(4,'bonito','pop',-17),(4,'conversa','pop',-17)],
 'msagenda':[(0,'manda','notificacao',-15),(1,'três','tensao',-20),(1,'depois','pop',-17),(1,'marcou','impacto',-13),(2,'sistemas','digital',-17),(2,'medida','brilho',-18),(3,'dia','clique',-15),(3,'horário','clique',-15),(3,'confirma','sucesso',-15),(4,'aviso','notificacao',-13)],
 'mglow':[(0,'afundar','impacto',-16),(0,'pés','pop',-15),(1,'conjunto','brilho',-16),(1,'comfy','pop',-18),(1,'low','pop',-18),(2,'aguenta','impacto',-11),(3,'trinta','whoosh',-19),(3,'sessenta','whoosh',-19),(3,'aguenta','impacto',-14),(4,'confortável','brilho',-17)],
 'mgmao':[(0,'móvel','impacto',-14),(1,'alumínio','clique',-15),(1,'solda','tensao',-18),(2,'corda','whoosh',-18),(2,'fibra','whoosh',-18),(3,'cumaru','impacto',-13),(4,'mão','brilho',-16),(4,'mudam','pop',-18)],
}
PRESS={'consulting':'consulting','studios':'studios','surgilar':'surgilar'}
for K in sys.argv[1:]:
    L,LE,W,tl=T(K); m=MARCA[K]; n=len(tl['lines'])-1
    ev=[(L(i)-0.45,'whoosh',-16) for i in range(1,n+1)]+[(0.05,'impacto',-14),(0.1,'brilho',-22)]
    for (i,w,e,db) in KEYS[K]:
        x=W(i,w); ev.append((x-0.06,e,db,{'cut':0.15} if e in('pop','clique') else ({'dmax':0.9} if e=='tensao' else {})))
    if K=='mssite':
        a,g=W(0,'alguém'),W(0,'google'); ev+=[(a+i*0.07,'digitacao',-27,{'cut':0.05}) for i in range(int((g-a)/0.07))]
    a=L(n)-0.1; press=W(n,PRESS[m])+0.5; call=W(n,'comenta'); fim=tl['lines'][n]['start']+tl['lines'][n]['words'][-1]['s']
    ts,te=a+0.4,max(a+0.8,press-0.2)
    ev+=[(ts+i*0.06,'digitacao',-24,{'cut':0.05}) for i in range(int((te-ts)/0.06))]
    ev+=[(press,'clique',-12),(press+0.1,'pop',-18,{'cut':0.15}),(call-0.05,'whoosh',-19),(fim-0.08,'impacto',-12),(fim,'brilho',-18)]
    run(K,m,ev,bpm={'consulting':108,'studios':122,'surgilar':96}[m],music_db=-22)
