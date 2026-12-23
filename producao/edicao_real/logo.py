import cv2,numpy as np,json
i=cv2.imread('/home/user/gl12-marketing-control/assets/marca/surgilar-logo.png',cv2.IMREAD_UNCHANGED);print(i.shape)
K=5;a=cv2.resize(i[...,3],None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur(a,(0,0),2.2).astype(float);A=np.clip((a-128)*2.6+128,0,255).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats((A>100).astype(np.uint8));o=[(k,s[k]) for k in range(1,n) if s[k,4]>900];o.sort(key=lambda t:t[1][0]);print([(tuple(int(v) for v in x)) for _,x in o])
rgb=cv2.resize(i[...,:3],None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
json.dump([[int(v) for v in x] for _,x in o],open('logo/box.json','w'))
