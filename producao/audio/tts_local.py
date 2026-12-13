import json, os, subprocess, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
M='/tmp/claude-0/s/167829805459/scratchpad/kokoro_model/'
def run(SEGS, speed=1.05):
    os.makedirs('aud',exist_ok=True)
    k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin'); wm=WhisperModel('base',device='cpu',compute_type='int8')
    for i,(v,t,spoken) in enumerate(SEGS):
        js=f'aud/s{i:02d}.json'
        if os.path.exists(js):
            o=json.load(open(js))
            if o.get('voice')==v and o['text']==t and o.get('spoken')==spoken and o.get('speed')==speed: continue
        x,sr=k.create(spoken,voice=v,speed=speed,lang='pt-br')
        x=np.asarray(x,np.float32); nz=np.where(np.abs(x)>.01)[0]; x=x[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.06*sr)]
        sf.write(f'aud/s{i:02d}.wav',x,sr)
        dur=len(x)/sr; words=t.split()
        a16=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'aud/s{i:02d}.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
        seg,_=wm.transcribe(a16,language='pt',word_timestamps=True); ww=[w for s in seg for w in s.words]
        if len(ww)==len(words): tm=[(w.start,w.end) for w in ww]
        else:
            L=np.array([len(re.sub(r'\W','',w))+(3 if re.search(r'[.,?!:]$',w) else 0) for w in words],float); c=np.cumsum(L)/L.sum(); s0=np.concatenate([[0],c[:-1]])*dur; tm=[(a,b-.03) for a,b in zip(s0,c*dur)]
        tm=[(max(0,a),min(dur,max(b,a+.05))) for a,b in tm]
        json.dump({'text':t,'voice':v,'spoken':spoken,'speed':speed,'dur':dur,'words':[{'w':w,'s':round(a,3),'e':round(b,3)} for w,(a,b) in zip(words,tm)]},open(js,'w'),ensure_ascii=False)
        print(i,'ok' if len(ww)==len(words) else 'prop',f'{dur:.2f}s',t,flush=True)
