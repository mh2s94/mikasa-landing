# lampu.py masuk.f32 keluar.f32 : tambahkan lampu studio (kotak lembut) ke peta pantulan. Sudut: 0 = depan kamera, 180 = di belakang kamera
import sys,numpy as np; from lihat import baca
im=baca(sys.argv[1]).copy(); H,W=im.shape[:2]; az=((np.arange(W)+.5)/W-.5)*360; el=90-(np.arange(H)+.5)/H*180; A,E=np.meshgrid(az,el)
L=eval(sys.argv[3]) if len(sys.argv)>3 else [(142,12,13,70,7.5,(1,.97,.93)),(-140,4,10,78,6,(1,.62,.48)),(180,44,95,9,9,(1,.98,.96)),(180,-34,80,10,1.6,(1,.2,.08)),(96,20,6,60,6,(.85,.93,1))]
for a,e,w,h,k,c in L:
    da=np.abs((A-a+180)%360-180)-w/2; de=np.abs(E-e)-h/2; s=lambda d,f:1/(1+np.exp(np.clip(d/f,-30,30))); m=s(da,1.6)*s(de,2.2); im[...,:3]+=m[...,None]*k*np.array(c)
f=open(sys.argv[2],'wb'); f.write(np.array([W,H],np.int32).tobytes()); f.write(im.astype(np.float32).tobytes())
