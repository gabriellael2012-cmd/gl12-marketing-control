import onnxruntime as o,numpy as np,cv2,sys,json,os
v,p,P=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(f'{v}/m',exist_ok=True);I=json.load(open(f'{v}/info.json'));N=I['n'];a,b=N*p//P+1,N*(p+1)//P;ini={s[0] for s in I['seg']}
so=o.SessionOptions();so.intra_op_num_threads=1;s=o.InferenceSession('rvm.onnx',so,providers=['CPUExecutionProvider']);z=[np.zeros((1,1,1,1),np.float32)]*4;r=z
for i in range(max(1,a-10),b+1):
    if i in ini:r=z
    x=(cv2.imread(f'{v}/b/{i:04d}.jpg')[:,:,::-1]/255.).astype(np.float32).transpose(2,0,1)[None]
    if r is z:
        for _ in range(3):f,h,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.35],np.float32)})
    f,h,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.35],np.float32)})
    if i<a:continue
    m=(h[0,0]*255).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8));k=np.zeros(n,bool);k[1:]=st[1:,4]>6000;cv2.imwrite(f'{v}/m/{i:04d}.png',m*cv2.dilate(k[l].astype(np.uint8),np.ones((9,9))))
