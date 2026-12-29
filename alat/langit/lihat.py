import sys,numpy as np; from PIL import Image
# lihat.py masuk.f32 keluar.jpg [pajanan] : pratinjau dengan pemetaan nada filmis (ACES)
def baca(p):
    f=open(p,'rb'); w,h=np.frombuffer(f.read(8),np.int32); return np.frombuffer(f.read(),np.float32).reshape(h,w,4)
def aces(x):
    m1=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]]); m2=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
    v=x@m1.T; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return np.clip(v@m2.T,0,1)
def tampil(im,e): return Image.fromarray((np.where((s:=aces(im[...,:3]*e))<=.0031308,s*12.92,1.055*np.maximum(s,1e-6)**(1/2.4)-.055)*255+.5).astype(np.uint8))
if __name__=='__main__':
    im=baca(sys.argv[1]); e=float(sys.argv[3]) if len(sys.argv)>3 else 1; print(im.shape,'rata',im[...,:3].mean((0,1)),'p99',np.percentile(im[...,:3],99)); tampil(im,e).save(sys.argv[2],quality=92)
