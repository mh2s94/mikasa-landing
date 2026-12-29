// Shader panggung. Semua hitungan memakai terang asli (HDR); baru di langkah terakhir diubah ke warna layar.

export const LAYAR = /* glsl */ `
in vec3 position; out vec2 vUv;
void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }`

/** arah pandang tiap piksel, dihitung balik dari proyeksi kamera (termasuk geseran lensanya) */
export const ARAH = /* glsl */ `
in vec3 position; uniform vec4 uLensa; uniform mat3 uHadap; out vec3 vArah; out vec2 vUv;
void main(){ vUv = position.xy*.5+.5; vec2 n = position.xy; vArah = uHadap*vec3((n.x+uLensa.z)/uLensa.x, (n.y+uLensa.w)/uLensa.y, -1.); gl_Position = vec4(n, 0., 1.); }`

const PETA = /* glsl */ `
precision highp float; precision highp sampler2D;
uniform sampler2D uPeta, uDerau; uniform vec4 uJendela; uniform float uJam, uGerak, uTampil;
vec3 buka(vec3 e){ vec3 y = pow(e, vec3(2.2)); return y/(1.0035-y); }
/** letak di gambar; di luar tepi kiri, kanan, dan bawah awannya dicerminkan, jadi memutar pandangan tidak pernah menemui tepi gambar */
vec2 kePeta(vec3 d){ vec2 p = vec2((atan(d.x,-d.z)-uJendela.x)/uJendela.y+.5, (atan(d.y,length(d.xz))-uJendela.z)/(uJendela.w-uJendela.z)); return vec2(abs(mod(p.x+1.,2.)-1.), abs(p.y)); }
vec4 petik(vec2 uv){ return texture(uPeta, vec2(uv.x, 1.-uv.y)); }
/** awan mengalir: gambar digeser pelan dalam dua fase yang saling menggantikan, jadi tidak pernah melompat */
vec4 alir(vec2 uv, vec2 kuat){
  vec2 n = texture(uDerau, uv*vec2(1.7,2.9)+uJam*.0016).rg-.5;
  vec2 f = (n*1.6+vec2(.55,.0))*kuat*uGerak;
  float a = fract(uJam/17.), b = fract(a+.5), w = abs(a*2.-1.);
  return mix(petik(uv-f*(a-.5)), petik(uv-f*(b-.5)), w);
}`

export const JAUH = /* glsl */ `${PETA}
uniform float uBintang; uniform vec3 uBulan; in vec3 vArah; out vec4 keluar;
float acak(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float bintang(vec3 d, float n, float ambang){ vec3 p = d*n, i = floor(p), f = fract(p)-.5; float h = acak(i); vec3 o = (vec3(acak(i+7.1), acak(i+3.7), acak(i+9.2))-.5)*.6; float l = length(f-o); return smoothstep(ambang, 1., h)*smoothstep(.11,.0,l)*(.65+.35*sin(uJam*(1.+h*3.)+h*90.)); }
void main(){
  vec3 d = normalize(vArah); vec2 uv = kePeta(d); float ufuk = (0.-uJendela.z)/(uJendela.w-uJendela.z);
  float turun = smoothstep(ufuk+.004, ufuk-.30, uv.y);
  vec3 c = buka(alir(clamp(uv, .0015, .9985), vec2(.010,.004)*turun).rgb);
  if(uBintang > 0.){
    float m = acos(clamp(dot(d, uBulan), -1., 1.)); // jarak sudut ke bulan
    if(d.y > 0.){ // bintang hanya di langit, tidak di atas awan (awan lebih kelabu daripada langit) dan tidak di depan bulan
      float s = (bintang(d, 95., .90)*1.5+bintang(d.zxy, 170., .90)*.9+bintang(d.yzx, 55., .955)*3.2)*smoothstep(.022, .034, m);
      float pita = exp(-pow(dot(d, normalize(vec3(.55,.62,.35))), 2.)*26.);
      float langit = smoothstep(.0, .16, d.y)*(1.-smoothstep(.03, .09, c.r/max(c.b, 1e-4)-.10-.0115/(d.y+.03)));
      c += uBintang*langit*(s*(.6+pita*.9)*vec3(.9,.95,1.1)+pita*.018*vec3(.55,.6,1.)*texture(uDerau, d.xy*1.3).b);
      float noda = pow(texture(uDerau, (d.xy-uBulan.xy)*5.2+.37).r, 1.6);
      c += uBintang*smoothstep(.0215, .0203, m)*vec3(1.5,1.56,1.7)*(.10+1.05*noda)*(1.-.35*smoothstep(.006, .0215, m));
    }
    c += uBintang*(.16*exp(-m*6.)*vec3(.5,.64,1.)*smoothstep(-.35, .05, d.y)+.55*exp(-m*38.)*vec3(.7,.8,1.)); // pendar bulan, memudar halus di bawah ufuk
  }
  keluar = vec4(c*uTampil, 1.);
}`

export const DEKAT = /* glsl */ `${PETA}
uniform vec3 uMata; uniform float uJari; in vec3 vArah; out vec4 keluar;
void main(){
  vec3 d = normalize(vArah); // titik di lapisan awan dekat: bola di sekeliling letak kamera semula, jadi bergeser wajar saat kamera bergerak
  float b = dot(uMata,d), c = dot(uMata,uMata)-uJari*uJari; vec3 p = uMata+d*(-b+sqrt(max(b*b-c,0.)));
  vec2 uv = kePeta(normalize(p)); float dalam = step(uv.y,1.);
  vec4 t = alir(clamp(uv, .0015, .9985), vec2(.016,.007)*smoothstep(1.,.55,uv.y)); float a = t.a*dalam;
  keluar = vec4(buka(t.rgb)*a*uTampil, a);
}`

/** lapisan awan yang ditembus kamera saat pindah dunia: puncaknya naik dari bawah layar, menutup penuh, lalu dasarnya lewat ke atas.
 *  uLalu 0 = masih di bawah layar, 0,5 = tertutup penuh, 1 = sudah lewat. Warnanya beralih dari dunia asal (atas) ke dunia tujuan (bawah). */
export const KABUT = /* glsl */ `
precision highp float; precision highp sampler2D;
uniform sampler2D uAwan; uniform float uLalu, uLaju, uRasio, uGeser; uniform vec3 uTerang, uTeduh, uTerang2, uTeduh2; in vec2 vUv; out vec4 keluar;
vec2 dinding(float kolom, vec2 p){ float x = abs(mod(p.x, 2.)-1.); vec4 t = texture(uAwan, vec2((kolom+.004+x*.992)*.5, 1.-clamp(p.y, .003, .997))); return vec2(t.g, t.a); }
vec4 lapis(float kolom, float lebar, float isi, float x){
  float tinggi = lebar*1.1656, total = 1.+2.*tinggi+isi; vec4 c = vec4(0.);
  for(int i=0;i<4;i++){
    float q = (uLalu+(float(i)-1.5)*.25*uLaju)*total-vUv.y; if(q <= 0. || q >= total-1.) continue;
    float s = (q-tinggi)/isi, atas = 1.-q/tinggi, bawah = (q-tinggi-isi)/tinggi; bool tepi = s < 0. || s > 1.;
    vec2 w = dinding(kolom, vec2(x/lebar, s < 0. ? atas : s > 1. ? bawah : .46*(1.-abs(2.*s-1.))));
    float dalam = tepi ? 0. : smoothstep(0., .22, s)*smoothstep(1., .78, s), terang = mix(w.x, .60, dalam*.72)*mix(1., .46, smoothstep(.55, 1.15, s)), k = smoothstep(.1, .9, s);
    c += vec4(mix(mix(uTeduh, uTeduh2, k), mix(uTerang, uTerang2, k), terang), 1.)*(tepi ? w.y : 1.);
  }
  return c*.25;
}
void main(){
  if(uLalu <= 0. || uLalu >= 1.) discard;
  float x = (vUv.x-.5)*uRasio; vec4 a = lapis(0., .92, 1.12, x+.46+uGeser), b = lapis(1., 1.5, 1.06, x+.2-uGeser*1.7);
  keluar = b+a*(1.-b.a);
}`

export const TURUN = /* glsl */ `
precision highp float; precision highp sampler2D; uniform sampler2D uAsal; uniform vec2 uPx; uniform float uAmbang; in vec2 vUv; out vec4 keluar;
vec3 s(vec2 o){ vec3 c = texture(uAsal, vUv+o*uPx).rgb; return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 40.) : vec3(0.); }
void main(){ vec3 c = s(vec2(0.))*.5+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125;
  if(uAmbang > 0.){ float l = max(c.r,max(c.g,c.b)); c *= smoothstep(uAmbang, uAmbang*3.2, l); } keluar = vec4(c,1.); }`

export const NAIK = /* glsl */ `
precision highp float; precision highp sampler2D; uniform sampler2D uAsal; uniform vec2 uPx; in vec2 vUv; out vec4 keluar;
vec3 s(float x,float y){ return texture(uAsal, vUv+vec2(x,y)*uPx).rgb; }
void main(){ keluar = vec4((s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.)+2.*(s(-1.,1.)+s(1.,1.)+s(1.,-1.)+s(-1.,-1.)))/12., 1.); }`

/** langkah terakhir: kilau, warna film, sudut gelap, butiran halus */
export const AKHIR = /* glsl */ `
precision highp float; precision highp sampler2D;
uniform sampler2D uAdegan, uKilau; uniform float uKuatKilau, uJenuh, uPajanan, uSudut, uButir; uniform float uRedam; uniform vec4 uTeduhDi; uniform vec3 uTeduhkan; uniform vec2 uUkuran; in vec2 vUv; out vec4 keluar;
vec3 film(vec3 x){ x = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*x; x = (x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.); }
float acak(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uButir)*43758.5453); }
void main(){
  vec3 c = texture(uAdegan, vUv).rgb; c += texture(uKilau, vUv).rgb*uKuatKilau; c *= uPajanan;
  float l = dot(c, vec3(.2126,.7152,.0722)); c = max(mix(vec3(l), c, uJenuh), 0.);
  vec2 q = vUv-.5; c *= 1.-uSudut*smoothstep(.30,.95,length(q*vec2(.9,1.05)));
  float teduh = smoothstep(uTeduhDi.z, uTeduhDi.w, dot(vUv, uTeduhDi.xy)); // sisi tempat tulisan diteduhkan supaya terbaca
  c *= mix(vec3(1.), uTeduhkan, teduh); c /= 1.+teduh*uRedam*dot(c, vec3(.2126,.7152,.0722)); // puncak awan yang paling terang ikut diredam
  c = film(c); c = mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,c));
  c += (acak(vUv*uUkuran)+acak(vUv*uUkuran+7.)-1.)*(1.6/255.);
  keluar = vec4(c,1.);
}`
