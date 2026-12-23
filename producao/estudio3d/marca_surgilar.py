"""Logo real da SurgiLar -> 4 fitas do símbolo (contornos para o 3D) + nome como etiqueta. Saída: public/surgilar/marca.json e nome.png"""
import cv2,json,numpy as np
i=cv2.imread('../../assets/marca/surgilar-logo.png',cv2.IMREAD_UNCHANGED);m=i[:,:165];K=8
b=cv2.GaussianBlur(cv2.resize(m,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),5);A=b[...,3]>128
px=b[A][:,:3].astype(np.float32);_,lb,ce=cv2.kmeans(px,4,None,(3,60,.2),6,cv2.KMEANS_PP_CENTERS);L=np.full(A.shape,-1);L[A]=lb[:,0];out=[]
H=m.shape[0]*K;W=m.shape[1]*K
for k in range(4):
    r=(L==k).astype(np.uint8)*255;r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((21,21)));r=cv2.dilate(r,np.ones((7,7)))
    cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if cv2.contourArea(c)<3500: continue
        p=c[:,0].astype(float);g=np.hanning(33);g/=g.sum();q=np.stack([np.convolve(np.r_[p[-16:,d],p[:,d],p[:16,d]],g,'valid') for d in(0,1)],1);q=q[::max(1,len(q)//160)]
        out.append({'cor':[int(v) for v in ce[k][::-1]],'p':[[round((x-W/2)/H*2,4),round((H/2-y)/H*2,4)] for x,y in q]})
json.dump(out,open('public/surgilar/marca.json','w'));print([(o['cor'],len(o['p'])) for o in out])
n=i[60:160,172:818].copy();n=cv2.resize(n,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);cv2.imwrite('public/surgilar/nome.png',n);print(n.shape)
