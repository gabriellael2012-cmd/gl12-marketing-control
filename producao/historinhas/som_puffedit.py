# Efeitos sonoros da edição do puff SurgiLar (ESurgiPuff). Sem música: voz limpa + efeitos.
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
E=SP+'edit/'; K='puffedit'
v=dec(E+'voz_final.wav'); L=int(31.8*SR); voice=np.zeros(L); voice[:min(L,len(v))]=v[:L]
ev=[(t,'whoosh',-26) for t in (1.7,5.14,10.22,19.92,26.1)]                                   # punch-ins
ev+=[(2.42+i*0.06,'pop',-22) for i in range(4)]+[(2.76,'whoosh',-20),(2.93,'brilho',-17)]  # P U F F -> logo
ev+=[(t,'papel',-27,{'cut':0.25}) for t in (3.5,12.75,14.26,18.5)]                           # etiquetas
ev+=[(5.05,'whoosh',-19),(6.6,'whoosh',-25)]                                                  # foto tecido
ev+=[(7.85,'whoosh',-19)]+[(8.04+0.9*(1-(1-i/11)**2),'pop',-30+i*0.6,{'cut':0.06}) for i in range(12)]+[(8.95,'impacto',-21)]  # 400 L
ev+=[(12.7,'whoosh',-18),(12.85,'impacto',-23)]                                               # costura
ev+=[(16.25,'whoosh',-19),(16.55,'brilho',-24),(17.2,'pop',-20)]                              # gráfico
ev+=[(21.0+i*0.45,'whoosh',-20) for i in range(4)]                                            # ambientes
ev+=[(22.8,'impacto',-15),(23.48,'brilho',-22)]                                               # tela preta
ev+=[(t,'pop',-18) for t in (24.74,25.32,26.1)]+[(27.28,'whoosh',-20),(27.38,'brilho',-17),(27.4,'impacto',-21)]  # 1 2 3 -> logo
ev+=[(28.55,'whoosh',-17)]+[(28.9+i*0.085,'pop',-31,{'cut':0.05}) for i in range(9)]+[(29.75,'impacto',-20,{'cut':0.3}),(30.0,'sucesso',-19)]  # CTA
for k in [k for k,u in usados.items() if u==K]: del usados[k]
fx=np.zeros((2,L))
for n,(t,tipo,g,*o) in enumerate(ev):
    opt=o[0] if o else {}
    s=pick('surgilar',tipo,K,dmax=opt.get('dmax',2.0),seed=n).copy()
    if opt.get('cut'): s=s[:int(opt['cut']*SR)]; f=min(len(s)//2,int(.02*SR)); s[-f:]*=np.linspace(1,0,f)
    s=s/(np.max(np.abs(s))+1e-9)*10**(g/20); a=int(t*SR); b=min(L,a+len(s)); fx[:,a:b]+=s[:b-a]
mix=np.vstack([voice,voice])+fx; fo=int(.3*SR); mix[:,-fo:]*=np.linspace(1,0,fo)
mix=mix/max(1,np.max(np.abs(mix))/0.98)
sf.write(E+'mix_sfx.wav',mix.T,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',E+'mix_sfx.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',E+'sound_sfx.wav'],check=True)
json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1); print('ok',len(ev),'efeitos')
