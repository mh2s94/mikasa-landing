# pasang.py nama tujuan pajanan [mutu_jauh mutu_dekat] [masuk] : siapkan sepasang gambar latar.
# Kabut tipis di depan benda (alfa kecil) dipindah ke gambar jauh: alfa 8-bit terlalu kasar untuknya, dan bendanya jadi lebih pekat.
import sys,os,numpy as np; from PIL import Image; from siap import baca,rapikan,sandi,bit; from scipy.ndimage import gaussian_filter as gf
def pasang(nama,tuju,e,qj=95,qd=92,a0=.10,a1=.42,redam=None):
    j=rapikan(baca(nama+'.f32'))[...,:3]; d=rapikan(baca(nama+'.dekat.f32')); a=np.clip(d[...,3:4],0,1); c=d[...,:3]
    if redam: # (baris mulai, baris penuh, ambang): sorotan matahari di awan bawah diredam, karena di situ letak tulisan
        y=np.arange(c.shape[0])/c.shape[0]; t=np.clip((y-redam[0])/(redam[1]-redam[0]),0,1)[:,None,None]; t=t*t*(3-2*t); l=(c*e).max(-1,keepdims=True); m=redam[2]; n=np.where(l>m,m+(l-m)*.16,l); c=c*(1+(n/np.maximum(l,1e-5)-1)*t)
        if len(redam)>3: l=(j*e).max(-1,keepdims=True); n=np.where(l>m,m+(l-m)*.16,l); j=j*(1+(n/np.maximum(l,1e-5)-1)*t) # gambar jauhnya juga
    w=np.clip((a-a0)/(a1-a0),0,1); w=w*w*(3-2*w); r=1-w
    j=(j*(1-a*r)+c*r)*e; c=c*w*e; a=a*w
    Image.fromarray(bit(sandi(j))).save(tuju+'-jauh.webp',quality=qj,method=6)
    b=c.copy(); s_=a.copy()
    for s in(1.5,4,10,30): # warna di luar tepi diisi dari tetangganya supaya tidak ada pinggiran hitam
        ga=gf(a[...,0],s)[...,None]; gc=np.stack([gf(c[...,i],s) for i in range(3)],-1); f=np.clip(1-s_*4,0,1); b=b+gc*f*.999; s_=s_+ga*f*.999
    col=b/np.maximum(s_,1e-4); Image.fromarray(np.dstack([bit(sandi(col)),(a[...,0]*255+.5).astype(np.uint8)])).save(tuju+'-dekat.webp',quality=qd,method=6,alpha_quality=90)
    print(tuju,j.shape[:2],*[os.path.getsize(tuju+x)//1024 for x in('-jauh.webp','-dekat.webp')],'KB')
if __name__=='__main__': a=sys.argv; pasang(a[1],a[2],np.array([float(x) for x in a[3].split(',')]),*[int(x) for x in a[4:6]],redam=tuple(float(x) for x in a[6].split(',')) if len(a)>6 else None)
