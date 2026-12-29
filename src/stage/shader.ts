// Cakram yang melintasi cakrawala: kaca di atas garis (udara), logam di bawahnya (bawah tanah).
// Bentuknya dihitung langsung per piksel, jadi tidak ada model 3D atau pustaka yang perlu diunduh.
export const VERTEX = `
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`

export const FRAGMENT = `
precision highp float;
uniform vec2 uKanvas, uLayar, uPos;      // kanvas px, layar css px, pusat cakram css px
uniform vec2 uBalok;                      // letak dan tinggi balok nama (css px)
uniform float uPx, uJari, uHor;          // px kanvas per css px, jari-jari, cakrawala
uniform float uPutar, uAlir, uDalam, uCembung, uUrai, uCincin; // putaran, aliran riak, dalam riak, lensa, uraian warna, banyak cincin
uniform float uKisi, uGaris, uKipas, uDasar, uTerang;          // kekuatan pelangi, kerapatan alur, lebar kipas cahaya, pantulan ruang, lampu bawah tanah
uniform float uUkir, uJam[24], uTitik;   // ukiran 24 jam: kekuatan, tinggi tiap jam, posisi cahaya yang berjalan (-1 = tidak ada)
uniform mat3 uRot;
uniform vec4 uRiak[5], uLampu[3];        // riak: xy, umur, kuat; lampu: posisi, kuat
uniform vec3 uUdara, uUdara2, uSurya, uTinta, uPendar, uLabel; // langit atas, langit di cakrawala, matahari (x, -, kuat), warna huruf, cahaya garis, label piringan
uniform sampler2D uTeks, uPelangi;
out vec4 keluar;
const float R=1., L=.078, T=.082, E=.066, D=4.4, B=.80, PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}

// ---- bentuk: cakram berlubang, tepi membulat ----
float bentuk(vec3 p){
  float r=length(p.xy); vec2 q=abs(vec2(r-(R+L)*.5,p.z))-vec2((R-L)*.5-E,T-E);
  return length(max(q,0.))+min(max(q.x,q.y),0.)-E;
}
vec3 arahLuar(vec3 p){
  float r=length(p.xy); vec2 q=vec2(r-(R+L)*.5,p.z), a=abs(q)-vec2((R-L)*.5-E,T-E);
  vec2 g=a.x>0.&&a.y>0.?normalize(a):(a.x>a.y?vec2(1,0):vec2(0,1)); g*=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);
  return normalize(vec3(p.xy/max(r,1e-4)*g.x,g.y));
}
// kemiringan muka: gelombang sepusat, lalu riak sentuhan
vec2 lereng(vec2 p,float mat){
  float r=length(p); vec2 u=p/max(r,1e-4), s=vec2(0);
  float tepi=smoothstep(1.,.9,r)*smoothstep(.07,.2,r);
  if(mat<1.){ float f=2.*PI*uCincin*pow(r,.90)-uAlir; s=u*((cos(f)+.35*cos(2.*f+.6))*uDalam*tepi+r*uCembung)*(1.-mat); }
  for(int i=0;i<5;i++){ vec4 q=uRiak[i]; if(q.w<=0.) continue;
    vec2 d=p-q.xy; float l=length(d), w=(l-q.z*.95)*13.;
    s+=d/max(l,1e-3)*cos(w*1.6)*exp(-w*w*.16)*q.w*exp(-q.z*1.5)*(1.-mat*.5)*tepi; }
  return s;
}
// 24 jam: batang di tepi cakram, jam 0 di atas, searah jarum jam. x = tutupan, y = sorotan
vec2 ukiran(vec2 p){
  float r=length(p); if(uUkir<=0.||r<.66||r>.94) return vec2(0);
  float a=fract(atan(p.x,p.y)/(2.*PI)+1.)*24., k=floor(a), w=1.1/(uJari*uPx);
  float lebar=abs(fract(a)-.5)/24.*2.*PI*r, h=uJam[int(k)];
  float x=smoothstep(w,-w,lebar-.0125)*smoothstep(-w,w,.915-r)*smoothstep(-w,w,r-(.885-.20*h));
  float d=abs(mod(k+.5-uTitik*24.+12.,24.)-12.);
  return vec2(x,uTitik<0.?0.:x*exp(-d*d*.55));
}

// ---- dunia di belakang dan di sekeliling cakram ----
vec3 udara(vec2 css){
  float t=max(uHor-css.y,0.)/uLayar.y; vec3 c=mix(uUdara2,uUdara,smoothstep(0.,.62,t));
  vec2 q=(css-vec2(uSurya.x*uLayar.x,uHor))/uLayar.y; float l=dot(q*q,vec2(.64,1.));
  return mix(c,vec3(1.,.97,.9),uSurya.z*exp(-l*14.));
}
vec2 isiLatar(vec2 css){ // x = huruf nama, y = sudah di bawah tanah
  vec2 uv=vec2(css.x/uLayar.x,(css.y-uBalok.x)/uBalok.y);
  return vec2(texture(uTeks,uv).a*step(0.,uv.y)*step(uv.y,1.),smoothstep(-.6,.6,css.y-uHor));
}
float lampu(vec3 d,vec3 c,vec3 x,vec3 y,vec2 u,float h){ // lampu persegi lembut; c arahnya, x dan y sisinya
  float z=dot(d,c); if(z<=.05) return 0.; vec2 q=abs(vec2(dot(d,x),dot(d,y)))/z-u; return smoothstep(h,-h*.4,max(q.x,q.y));
}
vec3 semuaLampu(vec3 d){
  return lampu(d,vec3(-0.4969,0.6777,0.5421),vec3(0.7371,0.0000,0.6758),vec3(0.4579,0.7354,-0.4995),vec2(.34,.62),.22)*vec3(1.9,1.92,1.95)
    +lampu(d,vec3(0.8892,0.2340,0.3931),vec3(0.4043,0.0000,-0.9146),vec3(-0.2140,0.9722,-0.0946),vec2(.13,.95),.16)*vec3(1.35,1.42,1.55)
    +lampu(d,vec3(-0.9318,-0.1177,0.3433),vec3(0.3457,0.0000,0.9383),vec3(-0.1104,0.9930,0.0407),vec2(.07,1.2),.10)*vec3(1.2,1.18,1.12)
    +lampu(d,vec3(0.2306,-0.8303,0.5074),vec3(0.9104,0.0000,-0.4138),vec3(0.3435,0.5573,0.7559),vec2(.8,.12),.18)*vec3(.55,.55,.6);
}
vec3 ruangTerang(vec3 d){ // ruang putih dengan papan hitam: dari sinilah garis gelap di kaca
  float papan=sat(smoothstep(.16,.02,abs(d.x-.30-.25*d.y)-.10)+smoothstep(.12,.02,abs(d.x+.72)-.06));
  return mix(uUdara2*.62,mix(uUdara2,uUdara,.65)*1.08,smoothstep(-.8,.5,d.y))*(1.-.82*papan)+semuaLampu(d)*.55;
}
vec3 ruangGelap(vec3 d){ return (vec3(.010,.011,.013)+semuaLampu(d))*uTerang+uUdara*.12*smoothstep(-.05,.55,d.y)*smoothstep(1.,.3,d.y); }

float gTepi; // 1 = piksel ini di lengkung tepi, garis luar, atau batas sisi belakang: perlu dihaluskan
vec3 kaca(vec3 p,vec3 n,vec3 d,vec3 rd,vec2 s,mat3 W,float muka){
  vec2 uk=ukiran(p.xy)*uUkir*muka;
  vec3 m=normalize(n+vec3(-lereng(p.xy,0.)*muka*(1.-.75*uk.x)*(n.z<0.?-1.:1.),0));
  float c=sat(-dot(d,m)), F=.04+.96*pow(1.-c,5.);
  vec3 q=refract(d,m,1./1.5), x, nb; float jalan;
  float qz=abs(q.z)<1e-3?(q.z<0.?-1e-3:1e-3):q.z, tb=((q.z<0.?-T:T)-p.z)/qz, rb=length(p.xy+q.xy*tb), dekat=2.5/(uJari*uPx*max(abs(d.z),.35)); // makin rebah cakramnya, makin lebar satu piksel di mukanya
  if(abs(rb-(R-E))<dekat||abs(rb-(L+E))<dekat) gTepi=1.;
  if(rb<R-E&&rb>L+E){ x=p+q*tb; jalan=tb; nb=vec3(0,0,q.z<0.?-1.:1.); }
  else { float u=.012; for(int i=0;i<14;i++){ float h=-bentuk(p+q*u); if(h<.0012)break; u+=max(h,.004);} x=p+q*u; jalan=u; nb=arahLuar(x); }
  // mendekati sudut kritis cahaya berangsur memantul kembali ke dalam kaca; di bawah nol semuanya memantul
  vec3 e=refract(q,-nb,1.5), pantul=reflect(q,-nb); float cb=dot(q,nb), kritis=1.-2.25*(1.-cb*cb), balik=1.-smoothstep(0.,.12,kritis), tir=0.; if(kritis<=0.){ e=pantul; tir=1.; }
  vec3 xw=W*x, ew=W*e, lihat=ruangTerang(ew), tembus=lihat;
  if(ew.z<-.05){ // titik di dinding belakang; tiap warna dibelokkan sedikit berbeda
    vec3 w=xw+ew*((-B-xw.z)/ew.z); vec2 h=w.xy*(D/(D+B)), geser=h-s; vec3 jum=vec3(0), bob=vec3(0);
    vec2 pusat=uPos+h*vec2(1,-1)*uJari; vec3 atas=udara(pusat), bawah=uPendar*exp(-max(pusat.y-uHor,0.)/26.)*.34;
    for(int i=0;i<8;i++){ float f=float(i)/7.; vec3 k=vec3(smoothstep(.35,1.,f)+.25*smoothstep(.22,0.,f),smoothstep(.0,.45,f)*smoothstep(1.,.55,f)*1.35,smoothstep(.62,.05,f));
      vec2 g=isiLatar(uPos+(s+geser*(1.+(f-.5)*uUrai))*vec2(1,-1)*uJari); jum+=k*mix(mix(atas,uTinta,g.x),bawah,g.y); bob+=k; }
    tembus=mix(jum/bob,lihat,smoothstep(1.5,2.6,length(h)));
  }
  if(balik>0.) tembus=mix(tembus,(tir>0.?lihat:ruangTerang(W*pantul))*.92,balik);
  tembus*=exp(-jalan*vec3(.20,.17,.15));
  tembus=mix(tembus,uTinta,uk.x*.92); tembus=mix(tembus,vec3(1),uk.y);
  vec3 h1=normalize(vec3(-.4104,.7295,.5472)-rd), h2=normalize(vec3(.7547,.3522,.5534)-rd), mw=W*m;
  return mix(tembus,ruangTerang(W*reflect(d,m)),F)+pow(sat(dot(mw,h1)),260.)*2.2+pow(sat(dot(mw,h2)),120.)*.5;
}
vec3 logam(vec3 p,vec3 n,vec3 rd,mat3 W,float muka){
  float r=length(p.xy); vec3 mw=W*normalize(n+vec3(-lereng(p.xy,1.)*muka*(n.z<0.?-1.:1.),0));
  vec3 u=W*normalize(vec3(p.xy,1e-4)), v=W*normalize(vec3(-p.y,p.x,1e-4)), ke=-rd, pw=W*p;
  float sud=atan(p.y,p.x)+uPutar, al=fract(r*8.5+.2);
  float halus=(.86+.14*sin(sud*7.+sin(sud*3.)*2.+r*9.)*sin(sud*2.+1.))*(.80+.20*smoothstep(.0,.25,al)*smoothstep(1.,.93,al)); // goresan yang ikut berputar, sela antarlagu
  vec3 an=vec3(0); float wj=0.; // pantulan ruang ditarik searah jari-jari, karena alurnya melingkar
  if(muka>.01) for(int i=0;i<4;i++){ float f=(float(i)-1.5)/1.5, w=1.-.72*f*f; an+=ruangGelap(reflect(rd,normalize(mw+u*f*.62)))*w; wj+=w; }
  vec3 kisi=vec3(0), putih=vec3(0); // alur melingkar mengurai cahaya seperti kisi
  for(int i=0;i<3;i++){ vec3 Li=normalize(uLampu[i].xyz-pw), h=Li+ke; float hv=dot(h,v), hu=abs(dot(h,u));
    float k=exp(-hv*hv*uKipas)*sat(dot(Li,mw)*1.6+.2)*uLampu[i].w; kisi+=k*texture(uPelangi,vec2(hu*uGaris/4.,.5)).rgb*2.; putih+=k*exp(-hu*hu*22.)*vec3(1.,.985,.96); }
  kisi=mix(vec3(dot(kisi,vec3(.3,.5,.2))),kisi,.84);
  vec3 polos=ruangGelap(reflect(rd,mw)); float F=.55+.45*pow(1.-sat(dot(ke,mw)),4.);
  vec3 c=an/max(wj,1.)*uDasar*F*halus+(kisi*uKisi+putih*.95)*uTerang*halus+.010*uTerang;
  c=mix(polos*.75+.01*uTerang,c,muka);
  float w=1.2/(uJari*uPx), putaran=p.y*cos(uPutar)-p.x*sin(uPutar); // label: separuh jingga separuh hitam, tanda mikasa.me
  vec3 label=mix(vec3(.022),uLabel,smoothstep(-w,w,putaran)*smoothstep(-w,w,.285-r))*(.35+.75*uTerang)+polos*.07; label=mix(label,vec3(.022)*uTerang,smoothstep(w,-w,abs(r-.12)-.004));
  c=mix(label,c,smoothstep(.325,.332,r))+.12*uTerang*smoothstep(.008,.0,abs(r-.328));
  vec2 uk=ukiran(p.xy)*uUkir*muka; c=mix(c,vec3(.92,.95,1.)*(.16+.30*uTerang)+c*.6,uk.x*.55); return c+uk.y*vec3(1.5,1.2,.95);
}

vec4 sinar(vec2 css){
  gTepi=0.;
  vec2 s=(css-uPos)/uJari*vec2(1,-1); float gel=smoothstep(-.7,.7,css.y-uHor); // 0 kaca (udara), 1 logam (tanah)
  vec4 luar=vec4(0);
  if(gel<1.){ // bayangan yang jatuh ke dinding menurut kemiringan cakram, dan sabit cahaya terurai di tepinya
    vec3 nz=uRot*vec3(0,0,1), arah=vec3(-.15,.25,1.), w=vec3(s*(D+B)/D,-B); float turun=dot(arah,nz); turun=abs(turun)<.12?(turun<0.?-.12:.12):turun;
    vec3 q=w-arah*(dot(w,nz)/turun); float l=length(q), b=(1.-smoothstep(.55,1.24,l))*.24; luar=vec4(vec3(.10,.03,.02)*b,b);
    float a=atan(-s.y,s.x), sb=smoothstep(.55,.0,abs(a-1.05))+.5*smoothstep(.35,0.,abs(a+2.5));
    luar.rgb+=texture(uPelangi,vec2(.098+.092*sat((1.13-l)/.24),.5)).rgb*sb*.30*step(l,1.13)*step(.89,l); luar*=1.-gel; }
  if(dot(s,s)>1.35) return luar;
  mat3 I=transpose(uRot); vec3 ro=vec3(0,0,D), rd=normalize(vec3(s,0)-ro), a=I*ro, d=I*rd;
  float dz=abs(d.z)<1e-3?(d.z<0.?-1e-3:1e-3):d.z, t=(-(dz<0.?-1.:1.)*T-a.z)/dz, ta=(D-1.15), tz=D+1.15; t=max(t,ta);
  float dm=1e3, tm=t; bool kena=false; float ujung=min(tz,t+2.*T/abs(dz)+.02);
  for(int i=0;i<26;i++){ float h=bentuk(a+d*t); if(h<dm){dm=h;tm=t;} if(h<.0008){kena=true;break;} t+=h; if(t>ujung) break; }
  if(!kena){ t=tm; if(dm*uJari*uPx<1.6) gTepi=1.; }
  float cak=kena?1.:1.-smoothstep(0.,1.1,dm*uJari*uPx); if(cak<=0.) return luar;
  vec3 p=a+d*t, n=arahLuar(p); float muka=smoothstep(.75,.98,abs(n.z)); if(muka<1.) gTepi=1.; vec3 w=vec3(0);
  if(gel<1.) w=kaca(p,n,d,rd,s,uRot,muka)*(1.-gel);
  if(gel>0.){ vec3 l=logam(p,n,rd,uRot,muka); w+=l/(1.+max(l-.8,0.)*.55)*gel; }
  w+=exp(-abs(css.y-uHor)/1.2)*uPendar*.9;
  w=min(w,1.);
  return vec4(w*cak,cak)+luar*(1.-cak);
}
void main(){
  vec2 css=vec2(gl_FragCoord.x,uKanvas.y-gl_FragCoord.y)/uPx, s=(css-uPos)/uJari;
  if(dot(s,s)>2.2){keluar=vec4(0);return;}
  float o=.25/uPx; keluar=sinar(css+vec2(-o,-o*.5));
  if(gTepi>.5) keluar=(keluar+sinar(css+vec2(o*.5,-o))+sinar(css+vec2(o,o*.5))+sinar(css+vec2(-o*.5,o)))*.25; // tepi digambar 4x supaya halus
}`
