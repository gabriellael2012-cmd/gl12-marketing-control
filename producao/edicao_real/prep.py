import cv2,numpy as np,json
# rastreio do fundo, quadro a quadro
M=[];p=None
for i in range(1,958):
    g=cv2.imread(f'b/{i:04d}.jpg',0)
    if p is not None:
        k=cv2.dilate(cv2.imread(f'm/{i-1:04d}.png',0),np.ones((25,25)));k=((k<20)*255).astype(np.uint8);k[900:]=0
        q=cv2.goodFeaturesToTrack(p,500,.004,9,mask=k);A=None
        if q is not None and len(q)>12:
            n,s,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(31,31),maxLevel=4);o=s[:,0]==1
            if o.sum()>12:A,inl=cv2.estimateAffinePartial2D(q[o],n[o],ransacReprojThreshold=2)
        if A is None:A=np.array([[1,0,0],[0,1,0.]]);print('falhou',i)
        M.append(A.round(6).tolist())
    p=g
json.dump(M,open('track.json','w'))
