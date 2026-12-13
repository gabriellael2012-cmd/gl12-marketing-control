import sys,os,subprocess; sys.path.insert(0,'/tmp/claude-0/s/815608901319/scratchpad/ad')
import numpy as np, cv2
from multiprocessing import Pool
D='/tmp/claude-0/s/815608901319/scratchpad/ad/'
def load(p):
    if not os.path.exists(p): return None
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED)
    if im is None: return None
    return cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
_E=None
def work(fi):
    global _E
    if _E is None:
        import engine; _E=engine
    b=load(D+f'seq_behind/element-{fi:04d}.png'); f=load(D+f'seq_front/element-{fi:04d}.png')
    im=_E.frame(fi,b,f); return (np.clip(im,0,1)*255+0.5).astype(np.uint8).tobytes()
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 1800; out=sys.argv[2] if len(sys.argv)>2 else D+'video_plate.mp4'
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i,b in enumerate(pool.imap(work,range(n),chunksize=6)):
            p.stdin.write(b)
            if i%120==0: print('frame',i,flush=True)
    p.stdin.close(); p.wait(); print('FINAL_DONE')
