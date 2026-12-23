"""Extrai quadros a 30 fps de cada trecho, junta a voz e os tempos das palavras. uso: base.py v1|v2"""
import sys,json,subprocess,glob,os,re
CORTES={'v1':[(66,.56,7.10),(73,.80,10.86),(69,6.80,11.13),(79,7.76,18.66),(78,14.88,21.95)],'v2':[(68,.80,10.03),(77,2.10,18.42),(74,.52,15.02)]}
v=sys.argv[1];os.makedirs(f'{v}/b',exist_ok=True);n0=0;seg=[];W=[];au=[]
for k,(c,a,b) in enumerate(CORTES[v]):
    f=glob.glob(f'/root/.claude/uploads/1f88c673-0579-545d-8c0f-dcccbc8ffcce/*WA00{c}.mp4')[0];n=round((b-a)*30)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-i',f,'-vf','fps=30','-frames:v',str(n),'-q:v','2','-start_number',str(n0+1),f'{v}/b/%04d.jpg'],check=True)
    T=n0/30;d=n/30;w=f'{v}/s{k}.wav'
    af=f'atrim={a}:{a+d},asetpts=PTS-STARTPTS,aresample=48000,highpass=f=85,afftdn=nr=8:nf=-40,equalizer=f=3200:t=q:w=1.1:g=1.5'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-vn','-af',af,'-ac','1',w],check=True)
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',w,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    o=f'{v}/n{k}.wav';subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',f'volume={-16-I}dB,afade=t=in:d=0.02,afade=t=out:st={d-.03}:d=0.03,apad=whole_dur={d}','-c:a','pcm_f32le',o],check=True);au.append(o)
    for x in json.load(open(f's{c}.json'))['words']:
        if x['type']=='word' and x['start']>=a-.05 and x['end']<=b+.1:W.append({'w':x['text'],'s':round(x['start']-a+T,2),'e':round(x['end']-a+T,2)})
    seg.append([n0+1,n0+n]);n0+=n
open(f'{v}/l.txt','w').write(''.join(f"file '{os.path.basename(x)}'\n" for x in au));subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{v}/l.txt','-c:a','pcm_f32le',f'{v}/voz.wav'],check=True)
json.dump({'seg':seg,'n':n0,'w':W},open(f'{v}/info.json','w'));print(v,n0,n0/30,seg,len(os.listdir(f'{v}/b')));print(' '.join(f"{x['w']}[{x['s']}]" for x in W))
