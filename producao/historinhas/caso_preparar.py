"""Junta as falas de cada episódio: voz/<chave>/voz.wav + public/<chave>/fala.json (som) e remotion/src/<chave>.json (animação)."""
import json,os,sys,numpy as np,soundfile as sf
B=os.path.dirname(os.path.abspath(__file__))+'/..'
for K in (sys.argv[1:] or ['caso1','caso2','caso3','caso4','caso5','caso6','casot']):
    t=json.load(open(K+'/timeline.json'));m=np.zeros(int((t['total']+.1)*24000),np.float32);L=[]
    for i,l in enumerate(t['lines']):
        x,_=sf.read(f'{K}/aud/s{i:02d}.wav',dtype='float32');a=int(l['start']*24000);m[a:a+len(x)]+=x[:len(m)-a]
        L.append({'i':i,'s':l['start'],'e':round(l['start']+l['dur'],3),'words':[{'w':w['w'],'s':round(l['start']+w['s'],3),'e':round(l['start']+w['e'],3)} for w in l['words']]})
    m*=min(1,.95/np.abs(m).max())
    for d in('public','voz','saida'):os.makedirs(f'{B}/estudio3d/{d}/{K}',exist_ok=True)
    sf.write(f'{B}/estudio3d/voz/{K}/voz.wav',m,24000,subtype='PCM_16');json.dump({'fim':t['total'],'linhas':L},open(f'{B}/estudio3d/public/{K}/fala.json','w'),ensure_ascii=False);json.dump({'FIM':t['total']},open(f'{B}/estudio3d/public/{K}/tempos.json','w'))
    json.dump(t,open(f'{B}/remotion/src/{K}.json','w'),ensure_ascii=False,separators=(',',':'))
