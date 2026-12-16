# Efeitos sonoros do clipe de podcast da GL12 Consulting (EPodConsult). Sem música: voz tratada + efeitos sérios.
import sys; sys.path.insert(0,'/tmp/claude-0/s/167829805459/scratchpad/story'); from mix import *
D='/tmp/claude-0/s/167829805459/scratchpad/pod/'; K='podconsult'; CLIP=34.0; TOT=37.7
v=dec(D+'podvoz.wav'); L=int(TOT*SR); voice=np.zeros(L); voice[:min(L,len(v))]=v[:L]
ev=[(t,'whoosh',-27) for t in (2.0,6.4,12.0,18.6,23.1,29.0)]                      # punch-ins
ev+=[(t-0.05,'whoosh',-20) for t in (3.55,7.0,14.4,18.75,23.4,27.5,31.55)]         # entradas dos cortes
ev+=[(t,'papel',-27,{'cut':0.25}) for t in (0.1,6.3,20.2,26.8)]                     # etiquetas de seção
ev+=[(3.9+i*0.1,'pop',-30,{'cut':0.06}) for i in range(8)]                          # câmara: cadeiras
ev+=[(7.4+i*0.22,'pop',-30,{'cut':0.06}) for i in range(5)]                         # comentários
ev+=[(15.6,'pop',-24,{'cut':0.1}),(15.0+0.7,'pop',-26,{'cut':0.1}),(16.0,'pop',-24,{'cut':0.1})]  # chips
ev+=[(19.0,'camera',-22)]                                                           # ao vivo
ev+=[(23.7,'impacto',-24),(24.4,'impacto',-22)]                                     # barras
ev+=[(28.0,'pop',-20),(28.3,'brilho',-24)]                                          # fui ouvido
ev+=[(31.7,'impacto',-14),(31.9,'brilho',-22)]                                      # fair process
c=CLIP; press=c+2.05
ev+=[(c,'whoosh',-16)]+[(c+0.4+i*(press-0.2-c-0.4)/16,'digitacao',-26,{'cut':0.1}) for i in range(16)]+[(press,'camera',-15),(press+0.4,'impacto',-16)]
for k in [k for k,u in usados.items() if u==K]: del usados[k]
fx=np.zeros((2,L))
for n,(t,tipo,g,*o) in enumerate(ev):
    opt=o[0] if o else {}
    s=pick('consulting',tipo,K,dmax=opt.get('dmax',2.0),seed=n).copy()
    if opt.get('cut'): s=s[:int(opt['cut']*SR)]; f=min(len(s)//2,int(.02*SR)); s[-f:]*=np.linspace(1,0,f)
    s=s/(np.max(np.abs(s))+1e-9)*10**(g/20); a=int(t*SR); b=min(L,a+len(s)); fx[:,a:b]+=s[:b-a]
mix=np.vstack([voice,voice])+fx; fo=int(.3*SR); mix[:,-fo:]*=np.linspace(1,0,fo)
mix=mix/max(1,np.max(np.abs(mix))/0.98)
sf.write(D+'mix_sfx.wav',mix.T,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'mix_sfx.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',D+'sound_sfx.wav'],check=True)
json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1); print('ok',len(ev),'efeitos')
