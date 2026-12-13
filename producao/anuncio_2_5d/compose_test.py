import sys; sys.path.insert(0,'.'); import engine, cv2, numpy as np, os
def load(p):
    if not os.path.exists(p): return None
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED); im=cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA).astype(np.float32)/255; return im
outs=[]
for fr in [int(x) for x in sys.argv[1:]]:
    b=load(f'ov/AdBehind_{fr}.png'); f=load(f'ov/AdFront_{fr}.png')
    im=engine.frame(fr,b,f); outs.append(cv2.resize((im*255).astype(np.uint8),(360,640)))
cv2.imwrite('_comp.jpg',cv2.cvtColor(np.hstack(outs),cv2.COLOR_RGB2BGR))
