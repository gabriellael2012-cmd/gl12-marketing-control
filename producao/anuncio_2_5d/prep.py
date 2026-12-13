import numpy as np, cv2
from PIL import Image
S='/tmp/claude-0/s/167829805459/scratchpad/'
rgb=cv2.cvtColor(cv2.imread('scene.jpg'),cv2.COLOR_BGR2RGB); H,W=rgb.shape[:2]
depth=np.load('depth.npy')
# máscara dos puffs (recorte BiRefNet feito antes sobre a região 150,1120)
g=Image.open(S+'carr5/cut_group.png').convert('RGBA'); a=np.zeros((H,W),np.float32)
ga=np.asarray(g.getchannel('A')).astype(np.float32)/255; a[1120:1120+ga.shape[0],150:150+ga.shape[1]]=ga
a=cv2.GaussianBlur(a,(0,0),1.2)
hard=(a>0.5).astype(np.uint8)
# remove flores/plantas que possam ter entrado: mantém só componentes grandes
n,lab,st,_=cv2.connectedComponentsWithStats(hard); keep=np.zeros_like(hard)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]>20000: keep[lab==i]=1
a=a*cv2.dilate(keep,np.ones((9,9),np.uint8)).astype(np.float32)
np.save('puff_alpha.npy',a)
# fundo limpo: apaga os puffs preenchendo com o entorno (baixa resolução + suavização)
sm=0.25; small=cv2.resize(rgb,None,fx=sm,fy=sm,interpolation=cv2.INTER_AREA)
msk=cv2.dilate((cv2.resize(a,None,fx=sm,fy=sm)>0.3).astype(np.uint8),np.ones((3,3),np.uint8))
fill=cv2.inpaint(small,msk,9,cv2.INPAINT_TELEA)
fill=cv2.GaussianBlur(fill,(0,0),2.5)
fillbig=cv2.resize(fill,(W,H),interpolation=cv2.INTER_CUBIC)
dm=cv2.GaussianBlur(cv2.dilate((a>0.25).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32),(0,0),1.6)[...,None]
bg=(rgb*(1-dm)+fillbig*dm).astype(np.uint8)
cv2.imwrite('bg_clean.png',cv2.cvtColor(bg,cv2.COLOR_RGB2BGR))
# profundidade do fundo: dentro dos puffs, usa o chão ao redor (mais distante que o puff)
d_bg=depth.copy(); d_small=cv2.resize(depth,None,fx=sm,fy=sm); 
dfill=cv2.inpaint((d_small*255).astype(np.uint8),msk,9,cv2.INPAINT_TELEA).astype(np.float32)/255
d_bg=d_bg*(1-dm[...,0])+cv2.resize(cv2.GaussianBlur(dfill,(0,0),4),(W,H))*dm[...,0]
np.save('depth_bg.npy',d_bg.astype(np.float32))
# profundidade dos puffs: suavizada para o volume ficar rígido
w=(a>0.3).astype(np.float32); num=cv2.GaussianBlur(depth*w,(0,0),40); den=cv2.GaussianBlur(w,(0,0),40)+1e-4
dp=num/den; np.save('depth_puff.npy',dp.astype(np.float32))
print('máscara cobre',float(a.mean()),'| depth puff médio',float((dp*w).sum()/w.sum()))
cv2.imwrite('_bgclean_small.jpg',cv2.cvtColor(cv2.resize(bg,(483,859)),cv2.COLOR_RGB2BGR))
cv2.imwrite('_alpha_small.jpg',cv2.resize((a*255).astype(np.uint8),(483,859)))
