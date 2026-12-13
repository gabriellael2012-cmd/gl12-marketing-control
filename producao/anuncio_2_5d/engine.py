"""Motor do anúncio: câmera 2.5D sobre a foto real (profundidade), recoloração dos puffs com a luz da própria foto."""
import numpy as np, cv2, json
from scipy.interpolate import PchipInterpolator
D='/tmp/claude-0/s/815608901319/scratchpad/ad/'
OW,OH=1080,1920; FPS=60; DUR=30.0; NF=int(DUR*FPS)
rgb=cv2.cvtColor(cv2.imread(D+'scene.jpg'),cv2.COLOR_BGR2RGB); H,W=rgb.shape[:2]; S0=OW/W
bg0=cv2.cvtColor(cv2.imread(D+'bg_clean.png'),cv2.COLOR_BGR2RGB)
def _blur_box(img,x,y,w,h,sig=16):
    m=np.zeros(img.shape[:2],np.float32); m[y:y+h,x:x+w]=1; m=cv2.GaussianBlur(m,(0,0),9)[...,None]
    return (img*(1-m)+cv2.GaussianBlur(img,(0,0),sig)*m).astype(np.uint8)
for _b in [(470,740,110,130),(1260,930,160,150),(560,770,230,130)]: bg0=_blur_box(bg0,*_b)
A=np.load(D+'puff_alpha.npy'); DB=np.load(D+'depth_bg.npy'); DP=np.load(D+'depth_puff.npy')
DF=0.45  # profundidade do plano de foco (os puffs)

def s2l(x): x=x.astype(np.float32)/255; return np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
def l2s(x): x=np.clip(x,0,1); return (np.where(x<=0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)*255).astype(np.uint8)
def hexrgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)

# ---------- fundo: grade + profundidade de campo ----------
def grade_bg(img):
    x=img.astype(np.float32)/255
    L=(x*[.2126,.7152,.0722]).sum(2,keepdims=True)
    x=L+(x-L)*0.70
    x=x*0.78                                         # exposição mais baixa
    x=0.5+(x-0.5)*1.18                               # contraste
    sh=(1-np.clip(L*1.6,0,1)); x=x+sh*np.array([-0.012,0.004,0.030])  # sombras azul-petróleo
    hi=np.clip(L*1.4-0.25,0,1); x=x+hi*np.array([0.060,0.026,-0.045])  # luz quente
    ao=cv2.GaussianBlur(A,(0,0),34)[...,None]; x=x*(1-0.42*ao)         # sombra de contato / oclusão
    return np.clip(x,0,1)
bgg=grade_bg(bg0)
b1=cv2.GaussianBlur(bgg,(0,0),6); b2=cv2.GaussianBlur(bgg,(0,0),17)
wd=np.clip((np.abs(DB-DF)-0.05)/0.24,0,1)[...,None]
BGF=np.where(wd<0.5,bgg*(1-wd*2)+b1*(wd*2),b1*(2-wd*2)+b2*(wd*2-1)).astype(np.float32)   # DOF

# ---------- puffs: máscara de cor + recoloração ----------
hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.float32); Hh,Ss,Vv=hsv[...,0],hsv[...,1]/255,hsv[...,2]/255
inm=A>0.3
blue=inm&(Ss>0.42)&(Hh>95)&(Hh<135)
wb=cv2.GaussianBlur(blue.astype(np.float32),(0,0),1.5)           # peso do azul royal; o resto da máscara = azul-marinho
lin=s2l(rgb); Y=lin@np.array([.2126,.7152,.0722],np.float32)
Yb=float(np.median(Y[blue])); Yn=float(np.median(Y[inm&~blue])) if (inm&~blue).any() else Yb*0.3
COLORS={'azul':None,'laranja':'#F2680F','vermelho':'#C41C27','roxo':'#7B3DE0','turquesa':'#12B2C8','verde':'#3FBF35'}
def recolor(name):
    if COLORS[name] is None: return rgb.copy()
    t=s2l(hexrgb(COLORS[name]))
    rb=np.clip(Y/Yb,0.15,3.0)[...,None]**0.78; rn=np.clip(Y/Yn,0.15,3.0)[...,None]**0.78
    ob=t*rb; on=t*0.36*rn
    spec=np.clip((rb-1.55)/2.2,0,0.22); ob=ob*(1-spec)+spec
    o=ob*wb[...,None]+on*(1-wb[...,None])
    out=l2s(o); w=A[...,None]
    return (out*w+rgb*(1-w)).astype(np.uint8)
x0,x1,y0,y1=150,W,1100,1850
REC={k:recolor(k)[y0:y1,x0:x1] for k in COLORS}
def grade_puff(x):
    x=x.astype(np.float32)/255
    L=(x*[.2126,.7152,.0722]).sum(2,keepdims=True); x=L+(x-L)*1.10; x=0.5+(x-0.5)*1.12; x=x*1.02
    return np.clip(x,0,1)
REC={k:grade_puff(v) for k,v in REC.items()}
Ab=A[y0:y1,x0:x1]
XS=(np.arange(x0,x1)[None,:]/W*0.80+np.arange(y0,y1)[:,None]/H*0.45).astype(np.float32); XS=(XS-XS.min())/(XS.max()-XS.min())

# ---------- câmera ----------
KF=[ # t, zoom, Fx, Fy, Sx, Sy
 (0.0,1.00,724,1330,-46, 4),(3.0,1.07,724,1360,-26, 0),(6.0,1.20,780,1480, -2,-4),
 (10.0,1.30,800,1500, 22, 0),(14.4,1.40,830,1510, 36, 6),(15.6,1.80,930,1470, 44, 0),
 (18.8,2.00,900,1440, 10,-6),(20.6,1.55,860,1470,-18, 8),(23.4,1.22,780,1490,-34, 4),(30.0,1.12,740,1500,-24, 0)]
_t=np.array([k[0] for k in KF]); _I={n:PchipInterpolator(_t,np.array([k[i] for k in KF],float)) for n,i in (('z',1),('fx',2),('fy',3),('sx',4),('sy',5))}
def cam(t):
    z=float(_I['z'](t)); jx=1.4*np.sin(t*1.7)+0.8*np.sin(t*3.1); jy=1.1*np.sin(t*1.3+1)+0.6*np.sin(t*2.7)
    return dict(z=z,fx=float(_I['fx'](t)),fy=float(_I['fy'](t)),sx=float(_I['sx'](t))+jx,sy=float(_I['sy'](t))+jy)
def project(c,px,py,d):  # ponto da foto (px,py) com profundidade d → pixel de saída
    return (OW/2+S0*c['z']*(px-c['fx'])+c['sx']*(d-DF), OH/2+S0*c['z']*(py-c['fy'])+c['sy']*(d-DF))
QX,QY=np.meshgrid(np.arange(OW,dtype=np.float32),np.arange(OH,dtype=np.float32))
def maps(c,depth):
    s=S0*c['z']; px=c['fx']+(QX-OW/2)/s; py=c['fy']+(QY-OH/2)/s
    for _ in range(3):
        d=cv2.remap(depth,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        px=c['fx']+(QX-OW/2-c['sx']*(d-DF))/s; py=c['fy']+(QY-OH/2-c['sy']*(d-DF))/s
    return px.astype(np.float32),py.astype(np.float32)

# ---------- cores ao longo do tempo ----------
SEQ=[('azul',0.0),('laranja',6.74),('vermelho',8.23),('roxo',9.72),('turquesa',11.21),('verde',12.69),('azul',14.18)]
WIPE=0.95
def color_state(t):
    cur,prev,p=SEQ[0][0],SEQ[0][0],1.0
    for n,ts in SEQ[1:]:
        if t>=ts: prev=cur; cur=n; p=min(1.0,(t-ts)/WIPE)
    return prev,cur,p
def puff_layer(t):
    prev,cur,p=color_state(t); buf=np.zeros((H,W,4),np.float32)
    if p>=1 or prev==cur: img=REC[cur]; glow=0
    else:
        pr=-0.25+p*1.55; m=np.clip((pr-XS)/0.22,0,1); m=m*m*(3-2*m)
        img=REC[prev]*(1-m[...,None])+REC[cur]*m[...,None]
        band=np.exp(-((pr-XS)/0.07)**2)[...,None]; img=np.clip(img+band*np.array([0.20,0.16,0.10],np.float32),0,1)
    buf[y0:y1,x0:x1,:3]=img; buf[y0:y1,x0:x1,3]=Ab
    # fora da caixa, cor da foto (alpha 0 de qualquer forma)
    return buf
def render_bg(c):
    px,py=maps(c,DB); return cv2.remap(BGF,px,py,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def render_puff(c,t):
    px,py=maps(c,DP); buf=puff_layer(t); o=cv2.remap(buf,px,py,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)); return o[...,:3],np.clip(o[...,3:],0,1)
VIG=None
def vignette():
    global VIG
    if VIG is None:
        yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32); r=np.sqrt(((xx-OW/2)/(OW/2))**2+((yy-OH*0.52)/(OH/2))**2)/1.35
        VIG=(1-0.62*np.clip(r,0,1)**2.2)[...,None]
    return VIG
def finish(img,fi,fade=1.0):
    img=img*vignette()
    hi=np.clip(img-0.72,0,1); img=img+cv2.GaussianBlur(hi,(0,0),22)*0.55                  # bloom
    rng=np.random.default_rng(fi); n=rng.normal(0,0.018,(OH,OW,1)).astype(np.float32); img=img+n*(0.5+0.5*(1-img.mean(2,keepdims=True)))  # grão
    return np.clip(img*fade,0,1)
def frame(fi,behind=None,front=None):
    t=fi/FPS; c=cam(t); bg=render_bg(c); pr,pa=render_puff(c,t)
    out=bg
    if behind is not None: out=out*(1-behind[...,3:])+behind[...,:3]*behind[...,3:]
    out=out*(1-pa)+pr*pa
    out=finish(out,fi)
    if front is not None: out=out*(1-front[...,3:])+front[...,:3]*front[...,3:]
    fade=min(1,t/0.7)*min(1,(DUR-t)/0.7); return np.clip(out*fade,0,1)
def write_cam(path):
    arr=[]
    for i in range(NF):
        c=cam(i/FPS); arr.append([round(c['z'],5),round(c['fx'],2),round(c['fy'],2),round(c['sx'],2),round(c['sy'],2)])
    json.dump(arr,open(path,'w'))
if __name__=='__main__':
    import sys
    for ts in sys.argv[1:]:
        t=float(ts); im=frame(int(t*FPS)); cv2.imwrite(D+f'_pv_{ts}.jpg',cv2.cvtColor((im*255).astype(np.uint8),cv2.COLOR_RGB2BGR))
        print('ok',ts)
