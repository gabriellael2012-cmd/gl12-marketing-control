import onnxruntime as o,numpy as np,cv2,sys
a,b=int(sys.argv[1]),int(sys.argv[2]);so=o.SessionOptions();so.intra_op_num_threads=1
s=o.InferenceSession('rvm.onnx',so,providers=['CPUExecutionProvider'])
r=[np.zeros((1,1,1,1),np.float32)]*4
for i in range(max(1,a-10),b+1):
    im=cv2.imread(f'b/{i:04d}.jpg')[:,:,::-1];x=(im/255.).astype(np.float32).transpose(2,0,1)[None]
    f,p,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.35],np.float32)})
    if i<a: continue
    m=(p[0,0]*255).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8))
    k=np.zeros(n,bool);k[1:]=st[1:,4]>9000;keep=cv2.dilate(k[l].astype(np.uint8),np.ones((9,9)));cv2.imwrite(f'm/{i:04d}.png',m*keep)
