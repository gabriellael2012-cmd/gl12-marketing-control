#!/usr/bin/env python3
"""Detecta as batidas e os acentos fortes de uma música para sincronizar cortes e efeitos.

  python3 batidas.py musica.mp3 [--fps 60] [--saida batidas.json]

Saída: BPM, tempo de cada batida (s e quadro) e os 'acentos' (batidas mais fortes),
que são os melhores pontos para corte, troca de cena ou impacto sonoro.
"""
import argparse, json, subprocess
import numpy as np, librosa
ap=argparse.ArgumentParser(); ap.add_argument('arquivo'); ap.add_argument('--fps',type=float,default=60); ap.add_argument('--saida')
a=ap.parse_args(); SR=22050
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',a.arquivo,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
onset=librosa.onset.onset_strength(y=y,sr=SR)
tempo,beats=librosa.beat.beat_track(onset_envelope=onset,sr=SR)
bt=librosa.frames_to_time(beats,sr=SR); forca=onset[beats] if len(beats) else np.array([])
lim=np.percentile(forca,75) if len(forca) else 0
res={'bpm':round(float(np.atleast_1d(tempo)[0]),1),'duracao':round(len(y)/SR,2),
     'batidas':[{'t':round(float(t),3),'quadro':int(round(t*a.fps))} for t in bt],
     'acentos':[{'t':round(float(t),3),'quadro':int(round(t*a.fps))} for t,f in zip(bt,forca) if f>=lim]}
s=json.dumps(res,ensure_ascii=False,indent=1)
open(a.saida,'w').write(s) if a.saida else None
print(f"BPM {res['bpm']} · {len(res['batidas'])} batidas · {len(res['acentos'])} acentos · {res['duracao']} s")
if not a.saida: print(s[:1500])
