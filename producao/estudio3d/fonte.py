"""Contorno das letras (Inter 900) -> formato que a three.js usa para texto 3D (public/letras.json)."""
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('public/inter900.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();G={}
for ch in ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$?!ÇÃÊÉ%':
    n=cm[ord(ch)];p=DecomposingRecordingPen(gs);gs[n].draw(p);o=[]
    for op,a in p.value:
        if op=='moveTo':o+=['m',*a[0]]
        elif op=='lineTo':o+=['l',*a[0]]
        elif op=='qCurveTo':
            a=list(a)
            for i in range(len(a)-1):
                c=a[i];e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);o+=['q',*e,*c]
    G[ch]={'ha':gs[n].width,'x_min':0,'x_max':gs[n].width,'o':' '.join(str(v) for v in o)}
u=f['head'].unitsPerEm
json.dump({'glyphs':G,'familyName':'Inter','resolution':u,'boundingBox':{'yMin':0,'yMax':u,'xMin':0,'xMax':u},'underlineThickness':50},open('public/letras.json','w'))
