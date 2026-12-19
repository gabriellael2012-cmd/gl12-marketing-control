# Efeitos + trilha dos anúncios de sábado AdSabCons (planilha) / AdSabStud (edição de vídeo).
# Uso: PYTHONHASHSEED=0 python3 som_adsab.py sabcons sabstud   (SEM_MUSICA=1 para a versão sem música)
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
MARCA={'sabcons':'consulting','sabstud':'studios'}
for K in sys.argv[1:]:
    L,LE,W,tl=T(K); m=MARCA[K]
    ev=[(L(i)-0.45,'whoosh',-16) for i in range(1,7)]          # transições entre cenas
    ev+=[(0.05,'impacto',-14),(0.1,'brilho',-22)]
    if K=='sabcons':
        ev+=[(0.3+i*0.22,'dinheiro' if i in (0,2) else 'pop',-21,{'cut':0.2}) for i in range(5)]   # entradas do extrato
        ev+=[(W(1,'nunca')-0.05,'impacto',-14),(W(1,'nunca')+0.1,'tensao',-22,{'dmax':0.9}),(W(1,'fecha'),'pop',-17,{'cut':0.15})]
        ev+=[(W(2,k)-0.1,'papel',-19) for k in ('pix','boleto','cartão')]+[(W(2,'ninguém'),'pop',-17,{'cut':0.15})]
        ev+=[(L(3)+0.2,'pop',-19,{'cut':0.15}),(W(3,'dúvida')-0.1,'impacto',-12),(W(3,'lucro')-0.05,'papel',-18)]
        ev+=[(L(4)+0.1,'brilho',-17)]+[(W(4,k)-0.05,'clique',-17,{'cut':0.08}) for k in ('entrou','saiu','vencer')]
        la,mo=W(5,'lança'),W(5,'mostra')
        n=int((mo-0.2-la)/0.07); ev+=[(la-0.1+i*0.07,'digitacao',-27,{'cut':0.06}) for i in range(max(0,n))]
        ev+=[(mo,'sucesso',-16),(W(5,'hora'),'pop',-17,{'cut':0.15})]
        a=L(6)-0.1; press=W(6,'consulting')+0.55; call=W(6,'comenta'); fim=W(6,'planilha')
    else:
        ev+=[(W(0,'quase')-0.1,'whoosh',-18),(W(0,'fim'),'pop',-17,{'cut':0.15})]
        ev+=[(W(1,'problema'),'pop',-17,{'cut':0.15}),(W(1,'nunca')-0.05,'clique',-20,{'cut':0.08})]
        pr=W(2,'primeiros'); ev+=[(pr+i*0.625,'clique',-21,{'cut':0.06}) for i in range(4)]
        ev+=[(W(2,'fica')-0.05,'pop',-16,{'cut':0.15}),(W(2,'passa')-0.05,'whoosh',-18)]
        ev+=[(L(3)+0.1,'digital',-19)]+[(W(3,k)-0.05,'clique',-17,{'cut':0.08}) for k in ('gancho','legenda','corte','som')]
        ev+=[(W(3,'legenda')+i*0.18,'pop',-26,{'cut':0.08}) for i in range(4)]
        ev+=[(W(4,'cru'),'clique',-20,{'cut':0.08}),(W(4,'devolve')-0.1,'whoosh',-17),(W(4,'pronto'),'sucesso',-16)]
        ev+=[(L(5)-0.05,'impacto',-14),(W(5,'esse'),'pop',-16,{'cut':0.15}),(W(5,'vendo'),'brilho',-19)]
        a=L(6)-0.1; press=W(6,'studios')+0.5; call=W(6,'comenta'); fim=W(6,'vídeo')
    # CTA mágico: digita o @, aperta Seguir, impacto no "Comenta ___"
    ts,te=a+0.4,max(a+0.8,press-0.2); n=int((te-ts)/0.06)
    ev+=[(ts+i*0.06,'digitacao',-24,{'cut':0.05}) for i in range(n)]
    ev+=[(press,'clique',-12),(press+0.1,'pop',-18,{'cut':0.15}),(call-0.05,'whoosh',-19),(fim-0.08,'impacto',-12),(fim,'brilho',-18)]
    run(K,m,ev,bpm=112 if K=='sabcons' else 120,music_db=-22)
