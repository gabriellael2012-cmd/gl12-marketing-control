import cv2,numpy as np,json,sys
v=sys.argv[1];I=json.load(open(f'{v}/info.json'));ini={s[0] for s in I['seg']};M=[];p=None
for i in range(1,I['n']+1):
    g=cv2.imread(f'{v}/b/{i:04d}.jpg',0)
    if p is not None:
        A=None
        if i not in ini:
            k=cv2.dilate(cv2.imread(f'{v}/m/{i-1:04d}.png',0),np.ones((25,25)));k=((k<20)*255).astype(np.uint8);k[840:]=0
            q=cv2.goodFeaturesToTrack(p,600,.003,8,mask=k)
            if q is not None and len(q)>10:
                n,s,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(31,31),maxLevel=4);o=s[:,0]==1
                if o.sum()>10:A,_=cv2.estimateAffinePartial2D(q[o],n[o],ransacReprojThreshold=2.5)
            if A is None:print('falhou',i)
        M.append((np.array([[1,0,0],[0,1,0.]]) if A is None else A).round(6).tolist())
    p=g
json.dump({'track':M,'pos':json.load(open('logo/pos.json')),**I},open(f'{v}/dados.json','w'));print(v,'rastreio ok')
