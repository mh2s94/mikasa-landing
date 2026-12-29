import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf, zoom; from lihat import baca
# siap.py jauh|dekat|env masuk keluar.webp pajanan mutu : terang asli (HDR) disimpan 8-bit: e = (x/(1+x))^(1/2.2)
def sandi(x): x=np.maximum(x,0); y=x/(1+x); return y**(1/2.2)
def bit(x,seed=1): r=np.random.default_rng(seed); return np.clip(x*255+r.random(x.shape)-.5+.5,0,255).astype(np.uint8)
def rapikan(im,k=1): # buang bintik terang tunggal (derau render)
    from scipy.ndimage import median_filter
    m=np.stack([median_filter(im[...,c],3) for c in range(3)],-1); l=im[...,:3].sum(-1); lm=m.sum(-1); w=(np.abs(l-lm)>lm*.35+1e-4)[...,None]; o=im.copy(); o[...,:3]=np.where(w,m,im[...,:3]); return o
def jauh(m,k,e,q): im=baca(m); im=rapikan(im); Image.fromarray(bit(sandi(im[...,:3]*e))).save(k,quality=q,method=6)
def dekat(m,k,e,q,sk=1.0,kabut=1.0):
    im=rapikan(baca(m)); a=np.clip(im[...,3:4],0,1); c=im[...,:3]*e
    if kabut!=1: # kabut tipis di depan benda dikurangi supaya bendanya tetap pekat; asap tebal tidak diubah
        t=np.clip((a-.45)/.4,0,1); t=t*t*(3-2*t); f=kabut+(1-kabut)*t; c=c*f; a=a*f
    if sk!=1: im=np.stack([zoom(x,sk,order=1) for x in np.moveaxis(np.concatenate([c,a],-1),-1,0)],-1); c,a=im[...,:3],np.clip(im[...,3:4],0,1)
    w=a.copy(); b=c.copy()
    for s in(1.5,4,10,30): # warna di luar tepi diisi dari tetangganya supaya tidak ada pinggiran hitam
        ga=gf(a[...,0],s)[...,None]; gc=np.stack([gf(c[...,i],s) for i in range(3)],-1); f=np.clip(1-w*4,0,1); b=b+gc*f*.999; w=w+ga*f*.999
    col=b/np.maximum(w,1e-4); Image.fromarray(np.dstack([bit(sandi(col)),(a[...,0]*255+.5).astype(np.uint8)])).save(k,quality=q,method=6,alpha_quality=82)
def env(m,k,e,q): im=baca(m); Image.fromarray(bit(sandi(im[...,:3]*e))).save(k,quality=q,method=6)
if __name__=='__main__':
    j,m,k=sys.argv[1:4]; e=np.array([float(x) for x in sys.argv[4].split(',')]); q=int(sys.argv[5]); sk=float(sys.argv[6]) if len(sys.argv)>6 else 1; kb=float(sys.argv[7]) if len(sys.argv)>7 else 1
    (dekat(m,k,e,q,sk,kb) if j=='dekat' else globals()[j](m,k,e,q)); import os; print(k,Image.open(k).size,os.path.getsize(k)//1024,'KB')
