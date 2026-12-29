# kabut.py satu dua keluar.webp : dua dinding awan jadi satu gambar abu-abu (terang) dengan alfa
import sys,numpy as np; from PIL import Image; from lihat import baca; from siap import rapikan; from scipy.ndimage import gaussian_filter as gf
def satu(p):
    d=rapikan(baca(p+'.dekat.f32')); a=np.clip(d[...,3],0,1); l=d[...,:3].mean(-1)
    b=l.copy(); w=a.copy()
    for s in(1.5,4,10,30): f=np.clip(1-w*4,0,1); b=b+gf(l,s)*f; w=w+gf(a,s)*f
    l=b/np.maximum(w,1e-4); lo,hi=np.percentile(l[a>.9],[1.5,99]); t=np.clip((l-lo)/(hi-lo),0,1); print(p,lo.round(2),hi.round(2),t[a>.9].mean().round(2)); return t,a
A,B=satu(sys.argv[1]),satu(sys.argv[2]); t=np.hstack([A[0],B[0]]); a=np.hstack([A[1],B[1]]); r=np.random.default_rng(1); g=np.clip(t*255+r.random(t.shape),0,255).astype(np.uint8)
Image.fromarray(np.dstack([g,g,g,(a*255+.5).astype(np.uint8)])).save(sys.argv[3],quality=int(sys.argv[4]) if len(sys.argv)>4 else 88,method=6,alpha_quality=85); import os; print(sys.argv[3],t.shape[::-1],os.path.getsize(sys.argv[3])//1024,'KB')
