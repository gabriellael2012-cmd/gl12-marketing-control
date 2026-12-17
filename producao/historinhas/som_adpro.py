# Efeitos + trilha dos anúncios AdProCons / AdProStud / AdProSurg (estilo app).
# Uso: PYTHONHASHSEED=0 python3 som_adpro.py adcons adstud adsurg   (SEM_MUSICA=1 para a versão sem música)
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
MARCA={'adcons':'consulting','adstud':'studios','adsurg':'surgilar'}
for K in sys.argv[1:]:
    L,LE,W,tl=T(K); m=MARCA[K]
    first=[w['w'] for w in tl['lines'][3]['words']]
    bi=next(j for j,w in enumerate(first) if w.endswith(',') or 'surgilar' in w.lower()); split=L(3)+tl['lines'][3]['words'][bi+1]['s']-0.1
    ev=[(L(i)-0.3,'whoosh',-15) for i in (1,2,4,5,6)]+[(split-0.2,'whoosh',-17)]
    ev+=[(0.05,'impacto',-14),(0.1,'brilho',-22)]
    commas=[0]+[j+1 for j,w in enumerate(tl['lines'][0]['words']) if w['w'].endswith(',')]
    ev+=[(L(0)+tl['lines'][0]['words'][j]['s'],'pop',-17,{'cut':0.15}) for j in commas]
    hit={'adcons':W(1,'some'),'adstud':W(1,'não'),'adsurg':W(1,'falta')}[K]
    ev+=[(hit,'impacto',-15)]
    if K=='adstud': ev+=[(L(1)+0.3+i*0.05,'digitacao',-28,{'cut':0.06}) for i in range(18)]
    ev+=[(L(2)+0.3+i*0.25,'clique' if K!='adsurg' else 'pop',-24,{'cut':0.08}) for i in range(4)]
    if K=='adcons': ev+=[(L(2)+1.5,'notificacao',-20)]
    if K=='adsurg': ev+=[(W(2,'combina'),'impacto',-17)]
    ev+=[(L(3)-1.0,'tensao',-20,{'dmax':1.0}),(L(3)-0.05,'impacto',-12),(L(3)+0.05,'brilho',-17)]
    keys={'adcons':['quem','etapa','próximo'],'adstud':['mostra','fotos','botão'],'adsurg':['corano','aguenta','vai']}[K]
    ev+=[(W(3,k)-0.05,'pop',-16,{'cut':0.15}) for k in keys]
    if K=='adstud': ev+=[(W(3,'botão')+1.0,'clique',-14)]
    if K=='adsurg': ev+=[(W(3,'aguenta')+i*0.06,'clique',-30,{'cut':0.04}) for i in range(14)]
    if K=='adcons': ev+=[(W(4,'parado')+i*0.14,'clique',-24,{'cut':0.05}) for i in range(5)]+[(W(4,'avisa')-0.2,'notificacao',-13)]
    if K=='adstud': ev+=[(W(4,'rápido')-0.3,'tensao',-24,{'dmax':0.5}),(W(4,'rápido')+0.3,'sucesso',-16)]
    if K=='adsurg': ev+=[(W(4,k)-0.1,'whoosh',-21) for k in ('sala','varanda','quarto')]+[(W(4,'bonito'),'brilho',-20)]
    ev+=[(L(5)-0.05,'impacto',-14),(L(5)+0.6,'whoosh',-22)]
    if K=='adcons': press=W(6,'chama')-0.25; ev+=[(press,'clique',-12),(W(6,'direct')-0.1,'impacto',-13)]
    if K=='adstud': press=W(6,'comenta')-0.2; ev+=[(press,'clique',-12),(W(6,'site')-0.08,'impacto',-12),(W(6,'site'),'brilho',-18)]
    if K=='adsurg': ev+=[(W(6,'direct')-0.1,'impacto',-13),(W(6,'direct')+0.4,'brilho',-19)]
    ev+=[(L(6)+0.05,'pop',-18,{'cut':0.15})]
    run(K,m,ev,bpm=118,music_db=-22)
