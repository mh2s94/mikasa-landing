# pahat.py : badan dan kepala gitar dipahat dari garis luarnya. Tinggi muka = jarak ke tepi, jadi tanduknya punya punggung tajam seperti bilah.
import re,numpy as np,struct,gzip,base64,json,sys; from shapely.geometry import Polygon,Point,LineString; from shapely import distance,points,contains_xy,get_coordinates; from shapely.prepared import prep; from scipy.spatial import Delaunay,cKDTree
def garis(d,n=40):
    o=[];last=None
    for op,r in re.findall(r'([MLQCZ])([^MLQCZ]*)',d):
        v=[float(x) for x in re.findall(r'-?[\d.]+',r)]
        if op in'ML': o.append((v[0],v[1])); last=(v[0],v[1])
        elif op=='C':
            p=[last,(v[0],v[1]),(v[2],v[3]),(v[4],v[5])]
            for i in range(1,n+1): t=i/n; o.append(tuple((1-t)**3*p[0][k]+3*t*(1-t)**2*p[1][k]+3*t*t*(1-t)*p[2][k]+t**3*p[3][k] for k in(0,1)))
            last=p[3]
    return o
def pahat(d,w,h,lis,tebal,sisi_z,langkah=1.0,dalam=None):
    """w lebar lereng, h tinggi lereng, lis lebar bibir datar tipis di tepi, tebal badan, sisi_z = z muka sebelum lereng"""
    P=Polygon(garis(d)).buffer(0); B=P.exterior; L=B.length; tepi=np.array([B.interpolate(s).coords[0] for s in np.arange(0,L,langkah*.55)]+list(B.coords))
    pts=[tepi]; x0,y0,x1,y1=P.bounds
    g=np.stack(np.meshgrid(np.arange(x0,x1,langkah),np.arange(y0,y1,langkah)),-1).reshape(-1,2); g+=((np.floor(g[:,1:]/langkah)%2)*langkah*.5)*[1,0]; g=g[contains_xy(P,g[:,0],g[:,1])]; dg=distance(points(g),B); g=g[dg>langkah*.35]; pts.append(g)
    for r in ([w] if P.buffer(-w).area>0 else [])+([lis] if lis else []):
        Q=P.buffer(-r,join_style=2,mitre_limit=8)
        for q in(Q.geoms if hasattr(Q,'geoms') else [Q]): pts.append(np.array([q.exterior.interpolate(s).coords[0] for s in np.arange(0,q.exterior.length,langkah*.5)]))
    # punggung: sumbu tengah dari diagram Voronoi titik tepi yang rapat
    from scipy.spatial import Voronoi
    rapat=np.array([B.interpolate(x).coords[0] for x in np.arange(0,L,langkah*.12)]); vo=Voronoi(rapat); C=vo.vertices; ok=np.isfinite(C).all(1); C=C[ok&contains_xy(P,C[:,0],C[:,1])]; D=distance(points(C),B); C=C[(D<w*1.02)&(D>.03)]; D=distance(points(C),B); e=.05
    gx=(distance(points(C+[e,0]),B)-distance(points(C-[e,0]),B))/(2*e); gy=(distance(points(C+[0,e]),B)-distance(points(C-[0,e]),B))/(2*e); R=C[np.hypot(gx,gy)<.80]
    if len(R):
        keep=[];t=cKDTree(R); used=np.zeros(len(R),bool)
        for i in np.argsort(-distance(points(R),B)):
            if used[i]: continue
            keep.append(i); used[t.query_ball_point(R[i],langkah*.24)]=True
        R=R[keep]; t=cKDTree(R)
        for n in range(1,len(pts)):
            if len(pts[n]): dd,_=t.query(pts[n]); pts[n]=pts[n][dd>langkah*.34]
        pts.insert(1,R)
    A=np.concatenate(pts); t=cKDTree(A); used=np.zeros(len(A),bool); keep=[]
    for i in range(len(A)):
        if used[i]: continue
        keep.append(i); used[t.query_ball_point(A[i],langkah*.16)]=True
    A=A[keep]; T=Delaunay(A).simplices; c=A[T].mean(1); T=T[contains_xy(P,c[:,0],c[:,1])]
    a=A[T]; s=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]); T[s<0]=T[s<0][:,::-1]; T=T[np.abs(s)>1e-5]
    def tinggi(p): dd=distance(points(p),B); return h*np.clip((dd-lis)/(w-lis),0,1)
    def normal(p):
        e=.03; dx=(tinggi(p+[e,0])-tinggi(p-[e,0]))/(2*e); dy=(tinggi(p+[0,e])-tinggi(p-[0,e]))/(2*e); n=np.stack([-dx,-dy,np.ones(len(p))],-1); return n/np.linalg.norm(n,axis=1,keepdims=True)
    V=[];N=[];K=[]
    z=tinggi(A); cen=A[T].mean(1)
    for k in range(3):
        p=A[T[:,k]]; q=p*.80+cen*.20; V.append(np.column_stack([p,z[T[:,k]]+sisi_z])); N.append(normal(q))
    V=np.stack(V,1).reshape(-1,3); N=np.stack(N,1).reshape(-1,3); muka=len(V)
    Vb=V.copy(); Vb[:,2]=sisi_z-tebal-(V[:,2]-sisi_z)*.55; Nb=N*[1,1,-1/.55]; Nb/=np.linalg.norm(Nb,axis=1,keepdims=True); Vb=Vb.reshape(-1,3,3)[:,::-1].reshape(-1,3); Nb=Nb.reshape(-1,3,3)[:,::-1].reshape(-1,3)
    c=np.array(B.coords)[:-1]; 
    if Polygon(c).exterior.is_ccw is False: c=c[::-1]
    S=[];SN=[]; n=len(c); tg=np.roll(c,-1,0)-c; tg/=np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-9); nn=np.column_stack([tg[:,1],-tg[:,0]])
    for i in range(n):
        j=(i+1)%n; a,b=c[i],c[j]; na=nn[i]; pv=nn[i-1]; nx=nn[j]; n0=na+pv if na@pv>.8 else na; n1=na+nx if na@nx>.8 else na; n0=n0/np.linalg.norm(n0); n1=n1/np.linalg.norm(n1); zt,zb=sisi_z,sisi_z-tebal
        for (p,q,zz) in((a,n0,zb),(b,n1,zb),(b,n1,zt),(a,n0,zb),(b,n1,zt),(a,n0,zt)): S.append((*p,zz)); SN.append((*q,0))
    return [np.array(V),np.array(N)],[Vb,Nb],[np.array(S),np.array(SN)]
def gabung(bag):
    V=np.concatenate([b[0] for b in bag]); N=np.concatenate([b[1] for b in bag]); key=np.concatenate([np.round(V*200),np.round(N*24)],1).astype(np.int64); u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); return V[i],N[i],inv.reshape(-1)
def simpan(nama,grup):
    # grup: daftar (V,N,I); posisi 1/200 cm (Int16), normal Int8
    out=[]; 
    for V,N,I in grup: out.append(dict(v=len(V),i=len(I))); 
    b=bytearray(); 
    for V,N,I in grup:
        assert len(V)<65536; b+=np.clip(np.round(V*200),-32767,32767).astype('<i2').tobytes(); b+=np.round(np.clip(N,-1,1)*127).astype('i1').tobytes(); b+=b'\0'*((-len(b))%2); b+=I.astype('<u2').tobytes()
    head=json.dumps(out,separators=(',',':')).encode(); head+=b' '*((-len(head)-4)%4); raw=struct.pack('<I',len(head))+head+bytes(b); z=gzip.compress(raw,9); open(nama,'wb').write(z); print(nama,out,len(raw)//1024,'KB ->',len(z)//1024,'KB')
BADAN='M-3 26C-6 22.500 -12 25.500 -21.500 38C-16.500 23.500 -11 15 -11.200 7C-11.500 0 -16.500 -9 -25 -21C-15 -13.500 -8 -10.800 -1 -10.800C8 -10.800 16 -15.500 29 -28C20.500 -12 13 -3 12.200 6C11.700 13 13.800 21 20 33C11.800 23.500 6.500 21 3 22.500L3 26Z'
KEPALA='M-2.200 64.800L-4.100 68.600C-4.900 74.500 -4.400 81 -8.400 93.500C-1.300 86.500 1.700 79 2.700 71L2.200 64.800Z'
if __name__=='__main__':
    f,b,s=pahat(BADAN,4.6,1.5,.32,2.5,-.55,1.05); hf,hb,hs=pahat(KEPALA,1.5,.5,.12,.9,.05,.55)
    simpan('gitar.bin',[gabung([f]),gabung([b]),gabung([s]),gabung([hf]),gabung([hb]),gabung([hs])])
