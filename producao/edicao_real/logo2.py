import cv2,numpy as np,json
i=cv2.imread('/home/user/gl12-marketing-control/assets/marca/surgilar-logo.png',cv2.IMREAD_UNCHANGED);K=8
def up(x,s): return cv2.GaussianBlur(cv2.resize(x,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),s)
al=up(i[...,3],3.5);A=np.clip((al.astype(float)-128)*3+128,0,255).astype(np.uint8);box=json.load(open('logo/box.json'));o=[]
rgb=i[...,:3].copy();rgb=cv2.inpaint(rgb,(i[...,3]<200).astype(np.uint8),4,cv2.INPAINT_TELEA)
for n,b in enumerate(box):
    x,y,w,h=[v/5 for v in b[:4]];x0,y0=int(x)-2,int(y)-2;w,h=int(w)+5,int(h)+5;a=A[y0*K:(y0+h)*K,x0*K:(x0+w)*K]
    if n==0:
        c=up(rgb[y0:y0+h,x0:x0+w],3).astype(np.float32);px=c[a>128];_,lb,ce=cv2.kmeans(px[::11],7,None,(3,80,.2),8,cv2.KMEANS_PP_CENTERS)
        d=np.stack([((c-k)**2).sum(2) for k in ce]);q=d.argmin(0);q=cv2.medianBlur(q.astype(np.uint8),15);C=cv2.GaussianBlur(ce[q],(0,0),2)
        yy=np.arange(h*K)[:,None]/K;gold=(ce[q][...,2]-ce[q][...,0])>55
        lum=ce[q].mean(2);rox=(ce[q][...,2]-ce[q][...,0])
        print([[int(v) for v in k[::-1]] for k in ce],x0,y0,w,h)
        navy=(~gold)&(rox<9)&(yy+y0<130)
        for nm,r in(('ouro',gold),('meio',navy),('roxo',~gold&~navy)):
            r=cv2.morphologyEx(r.astype(np.uint8)*255,cv2.MORPH_OPEN,np.ones((9,9)));r=cv2.dilate(r,np.ones((7,7)));r=cv2.GaussianBlur(r,(0,0),2)
            cv2.imwrite(f'logo/{nm}.png',cv2.resize(np.dstack([C,np.minimum(a,r)]).astype(np.uint8),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
    else:
        col=np.median(rgb[y0:y0+h,x0:x0+w][i[y0:y0+h,x0:x0+w,3]>240],0);im=np.dstack([np.full(a.shape+(3,),col),a]).astype(np.uint8);cv2.imwrite(f'logo/l{n}.png',cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
        if n==1: print(col)
    o.append([x0,y0,w,h])
json.dump(o,open('logo/pos.json','w'));print(o)
v=[]
for nm in('ouro','meio','roxo'):
    z=cv2.imread(f'logo/{nm}.png',-1);v.append((z[...,:3]*(z[...,3:]/255.)+255*(1-z[...,3:]/255.)))
cv2.imwrite('fitas.png',np.hstack(v))
