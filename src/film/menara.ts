// Menara sinyal di atas awan. Lengkung Wi-Fi di puncaknya berdenyut, dan tiap titik jaringan menyala di antara awan.
// Bentuk dalam meter: tinggi 120, pusat di kaki menara.
import * as T from 'three'

const TINGGI = 120
const lebar = (y: number) => (y < 82 ? 7.4 - (7.4 - 2.3) * (y / 82) : 2.3 - 0.5 * ((y - 82) / 38)) // setengah lebar

export function buildTower() {
  const group = new T.Group()
  const steel = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.42 })
  const white = new T.MeshStandardMaterial({ color: 0xe9ecf0, metalness: 0, roughness: 0.38 })
  const grey = new T.MeshStandardMaterial({ color: 0x6d737c, metalness: 0.7, roughness: 0.4 })
  const lamp = new T.MeshBasicMaterial({ color: new T.Color(9, 0.5, 0.25), toneMapped: false })

  // rangka: kaki, silang, dan ikat datar; dicat merah putih berselang seperti menara sungguhan
  const bars: { a: T.Vector3; b: T.Vector3; r: number; c: T.Color }[] = []
  const red = new T.Color(0.62, 0.035, 0.03), bright = new T.Color(0.86, 0.87, 0.88)
  const levels = [0, 11, 21.5, 31.5, 41, 50, 58.5, 66.5, 74.5, 82, 88, 94, 100, 106, 112]
  const paint = (y: number) => (Math.floor(y / 17.2) % 2 === 0 ? red : bright)
  const corner = (y: number, i: number) => { const w = lebar(y); return new T.Vector3(i === 0 || i === 3 ? -w : w, y, i < 2 ? w : -w) }
  levels.slice(0, -1).forEach((y, n) => {
    const up = levels[n + 1], c = paint((y + up) / 2)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      bars.push({ a: corner(y, i), b: corner(up, i), r: 0.3, c })
      bars.push({ a: corner(y, i), b: corner(up, j), r: 0.13, c }, { a: corner(y, j), b: corner(up, i), r: 0.13, c })
      bars.push({ a: corner(up, i), b: corner(up, j), r: 0.14, c })
    }
  })
  const deck = (y: number, w: number) => {
    const ring = [[-w, w], [w, w], [w, -w], [-w, -w]].map(([x, z]) => new T.Vector3(x, y, z))
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % 4]
      for (const h of [0, 0.9, 1.7]) bars.push({ a: p.clone().setY(y + h), b: q.clone().setY(y + h), r: h ? 0.07 : 0.2, c: new T.Color(0.5, 0.52, 0.55) })
      for (let k = 0; k < 5; k++) { const s = p.clone().lerp(q, k / 5); bars.push({ a: s, b: s.clone().setY(y + 1.7), r: 0.06, c: new T.Color(0.5, 0.52, 0.55) }) }
    })
    const plate = new T.Mesh(new T.BoxGeometry(2 * w, 0.22, 2 * w), grey)
    plate.position.y = y
    plate.castShadow = plate.receiveShadow = true
    group.add(plate)
  }
  deck(74.5, 5)
  deck(100, 4.2)
  const frame = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 7, 1, true), steel, bars.length)
  const m = new T.Matrix4(), q = new T.Quaternion(), upward = new T.Vector3(0, 1, 0)
  bars.forEach(({ a, b, r, c }, i) => {
    const d = b.clone().sub(a), long = d.length()
    frame.setMatrixAt(i, m.compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(upward, d.normalize()), new T.Vector3(r, long, r)))
    frame.setColorAt(i, c)
  })
  frame.castShadow = frame.receiveShadow = true
  group.add(frame)

  // antena parabola tertutup
  const drum = new T.CylinderGeometry(1, 1, 0.62, 48, 1).rotateX(Math.PI / 2)
  const cap = new T.SphereGeometry(1.62, 48, 10, 0, Math.PI * 2, 0, 0.665).rotateX(Math.PI / 2).translate(0, 0, -1.28 + 0.31 - 0.01)
  const lip = new T.TorusGeometry(1.005, 0.035, 8, 56).translate(0, 0, 0.3)
  const dish = (y: number, r: number, yaw: number, tilt = 0) => {
    const d = new T.Group()
    for (const [g, mat] of [[drum, white], [cap, white], [lip, grey]] as const) {
      const part = new T.Mesh(g, mat)
      part.castShadow = part.receiveShadow = true
      d.add(part)
    }
    const arm = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 1.3, 10).rotateX(Math.PI / 2), grey)
    arm.position.z = -0.9
    d.add(arm)
    d.scale.setScalar(r)
    d.rotation.set(tilt, yaw, 0, 'YXZ')
    const w = lebar(y) + r * 1.15
    d.position.set(Math.sin(yaw) * w, y, Math.cos(yaw) * w)
    group.add(d)
  }
  dish(66, 4.3, 0.42)
  dish(56, 3.1, -0.85)
  dish(80, 2.6, -0.5)
  dish(84.5, 2.1, 1.25)
  dish(45, 2.4, 1.05)
  dish(91, 1.8, 0.05)

  // antena panel: tiga sisi di anjungan atas
  const panel = new T.BoxGeometry(1.05, 6.6, 0.5)
  for (let s = 0; s < 3; s++) for (const o of [-1, 0, 1]) {
    const a = (s * Math.PI * 2) / 3 + 0.25, p = new T.Mesh(panel, white)
    p.position.set(Math.sin(a) * 4.7 + Math.cos(a) * o * 1.9, 104.8, Math.cos(a) * 4.7 - Math.sin(a) * o * 1.9)
    p.rotation.set(0.06, a, 0, 'YXZ')
    p.castShadow = p.receiveShadow = true
    group.add(p)
  }
  const whip = (x: number, z: number, y: number, h: number) => {
    const w = new T.Mesh(new T.CylinderGeometry(0.1, 0.16, h, 8), white)
    w.position.set(x, y + h / 2, z)
    group.add(w)
  }
  whip(-1.5, 1.5, 112, 7)
  whip(1.5, -1.5, 112, 5.4)
  whip(0, 0, 112, TINGGI - 112 + 4)
  const lamps = [[0, 116.6, 0, 0.62], [3.9, 101.9, 4, 0.42], [-3.9, 101.9, 4, 0.42], [4.8, 76.4, 4.8, 0.42], [-4.8, 76.4, 4.8, 0.42]].map(([x, y, z, r]) => {
    const l = new T.Mesh(new T.SphereGeometry(r, 16, 12), lamp)
    l.position.set(x, y, z)
    group.add(l)
    return l
  })
  return { group, lamps, lamp, tip: 117 }
}

const PITA = /* glsl */ `
attribute float aBagi, aSisi, aNomor; attribute vec3 aLalu, aNanti; uniform float uTebal; varying float vBagi, vSisi, vNomor;
void main(){ vBagi=aBagi; vSisi=aSisi; vNomor=aNomor; vec4 p=modelViewMatrix*vec4(position,1.), a=modelViewMatrix*vec4(aLalu,1.), b=modelViewMatrix*vec4(aNanti,1.); vec2 d=normalize(b.xy/-b.z-a.xy/-a.z+1e-6); p.xy+=vec2(-d.y,d.x)*aSisi*uTebal*max(.6,-p.z*.142); gl_Position=projectionMatrix*p; }`
const PITA_WARNA = /* glsl */ `
uniform float uJam, uMuncul; uniform vec3 uWarna, uPadam; uniform float uHidup[40]; varying float vBagi, vSisi, vNomor;
void main(){ int n=int(vNomor+.5); float h=uHidup[n]; float t=fract(uJam*(.16+.05*fract(vNomor*.618))+vNomor*.381); float d=vBagi-t; float kepala=exp(-abs(d)*46.)+step(d,0.)*exp(d*7.)*.55; float s=1.-smoothstep(.15,1.,abs(vSisi)); float ujung=smoothstep(0.,.05,vBagi)*smoothstep(1.,.94,vBagi); float a=(.16*mix(.42,1.,h)+kepala*1.9*h)*s*ujung*smoothstep(vBagi-.15,vBagi+.02,uMuncul*1.2); gl_FragColor=vec4(mix(uPadam,uWarna,h)*a,a); }`
const TITIK = /* glsl */ `
attribute float aBesar, aNomor, aFase; uniform float uJam, uPx, uMuncul; uniform float uHidup[40]; varying float vH, vT;
void main(){ int n=int(aNomor+.5); vH=uHidup[n]; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float b=.82+.18*sin(uJam*(1.1+aFase)+aFase*40.); vT=b*smoothstep(aFase*.5,aFase*.5+.4,uMuncul); gl_PointSize=aBesar*uPx/-p.z*mix(.7,1.,b); }`
const TITIK_WARNA = /* glsl */ `
uniform vec3 uWarna, uPadam; varying float vH, vT;
void main(){ float r=length(gl_PointCoord-.5)*2.; float inti=smoothstep(.16,.0,r), sinar=pow(max(0.,1.-r),2.6); gl_FragColor=vec4(mix(uPadam*(inti*1.5+sinar*.14),uWarna*(inti*5.+sinar*.62),vH)*vT,0.); }`

/** titik jaringan di lautan awan dan garis cahaya dari puncak menara; satu titik = satu perangkat. Di layar lebar sebaran ke kanan dirapatkan, karena di situ tulisannya */
export function buildNet(total: number, people: number, from: T.Vector3, tall: boolean) {
  const right = tall ? 1 : 0.5
  const n = Math.min(40, total), group = new T.Group(), alive = { value: new Array<number>(40).fill(1) }, time = { value: 0 }, shown = { value: 0 }, px = { value: 1 }
  const colour = { uWarna: { value: new T.Color(0.62, 0.86, 1.25) }, uPadam: { value: new T.Color(0.5, 0.55, 0.85) } }
  const random = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
  const spots = Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996 + 0.5, r = 0.75 + 3.5 * Math.sqrt((i + 0.6) / n)
    const depth = Math.cos(a) * r // yang di depan menara dirapatkan, supaya tidak jatuh di belakang tulisan
    return new T.Vector3(from.x + Math.sin(a) * r * 0.92 * (Math.sin(a) > 0 ? right : 1), -0.86 - 0.16 * random(i), from.z + depth * (depth > 0 ? 0.42 : 1.15))
  })
  const S = 22, pos: number[] = [], before: number[] = [], after: number[] = [], part: number[] = [], side: number[] = [], id: number[] = [], index: number[] = []
  spots.forEach((s, k) => {
    const mid = from.clone().lerp(s, 0.5).add(new T.Vector3(0, 0.42 + 0.3 * from.distanceTo(s) * 0.32, 0))
    const at = (t: number) => new T.Vector3().addScaledVector(from, (1 - t) ** 2).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(s, t * t)
    for (let i = 0; i <= S; i++) {
      const t = i / S, p = at(t), a = at(Math.max(0, t - 0.02)), b = at(Math.min(1, t + 0.02))
      for (const w of [-1, 1]) { pos.push(p.x, p.y, p.z); before.push(a.x, a.y, a.z); after.push(b.x, b.y, b.z); part.push(t); side.push(w); id.push(k) }
      if (i < S) { const o = (k * (S + 1) + i) * 2; index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
    }
  })
  const ribbon = new T.BufferGeometry()
  for (const [name, list, size] of [['position', pos, 3], ['aLalu', before, 3], ['aNanti', after, 3], ['aBagi', part, 1], ['aSisi', side, 1], ['aNomor', id, 1]] as const) ribbon.setAttribute(name, new T.Float32BufferAttribute(list as number[], size))
  ribbon.setIndex(index)
  const shine = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true, toneMapped: false } as const
  const lines = new T.Mesh(ribbon, new T.ShaderMaterial({ ...shine, vertexShader: PITA, fragmentShader: PITA_WARNA, side: T.DoubleSide, uniforms: { uTebal: { value: 0.0075 }, uJam: time, uMuncul: shown, uHidup: alive, ...colour } }))
  // titik perangkat, lalu kerlip kecil di sekitarnya: orang yang sedang terhubung
  const crowd = Math.min(420, people), p: number[] = [], big: number[] = [], who: number[] = [], phase: number[] = []
  spots.forEach((s, i) => { p.push(s.x, s.y, s.z); big.push(0.34); who.push(i); phase.push(random(i + 50)) })
  for (let i = 0; i < crowd; i++) { p.push(0, 0, 0); big.push(0.055 + 0.05 * random(i + 500)); who.push(0); phase.push(random(i + 600)) }
  const dots = new T.BufferGeometry()
  for (const [name, list, size] of [['position', p, 3], ['aBesar', big, 1], ['aNomor', who, 1], ['aFase', phase, 1]] as const) dots.setAttribute(name, new T.Float32BufferAttribute(list as number[], size))
  const glow = new T.Points(dots, new T.ShaderMaterial({ ...shine, vertexShader: TITIK, fragmentShader: TITIK_WARNA, uniforms: { uJam: time, uPx: px, uMuncul: shown, uHidup: alive, ...colour }, depthTest: false }))
  for (const o of [lines, glow]) { o.frustumCulled = false; o.renderOrder = 105 }
  group.add(lines, glow)

  // yang menyala dipilih dari yang paling terlihat: di dalam layar dan tidak tertutup tulisan; orangnya berkumpul di sana
  const [edge, best] = tall ? [1.4, -2.2] : [2.9, 0.3]
  const rank = (s: T.Vector3) => (Math.abs(s.x) * from.z / s.z > edge ? 10 : 0) + Math.abs(s.z - from.z - best)
  const order = spots.map((_, i) => i).sort((a, b) => rank(spots[a]) - rank(spots[b]))
  let lit = -1
  const light = (up: number) => {
    const count = Math.max(0, Math.min(n, up))
    if (count === lit) return
    lit = count
    order.forEach((spot, k) => { alive.value[spot] = k < lit ? 1 : 0 })
    const homes = Math.max(1, lit), spread = Math.min(1.8, Math.sqrt(n / homes)), at = dots.getAttribute('position'), owner = dots.getAttribute('aNomor')
    for (let i = 0; i < crowd; i++) {
      const k = order[Math.floor(random(i + 100) * homes)], s = spots[k], a = random(i + 200) * 6.283, r = 0.08 + 0.42 * spread * Math.sqrt(random(i + 300))
      at.setXYZ(n + i, s.x + Math.sin(a) * r, s.y + 0.02 + 0.1 * random(i + 400), s.z + Math.cos(a) * r)
      owner.setX(n + i, k)
    }
    at.needsUpdate = owner.needsUpdate = true
  }
  light(total)
  return { group, light, time, shown, px }
}

const LENGKUNG = /* glsl */ `
uniform float uJam, uMuncul; uniform vec3 uWarna; varying vec2 vP;
void main(){ float r=length(vP), a=atan(vP.x,vP.y); float s=0.; for(int i=0;i<3;i++){ float R=.30+float(i)*.27; float d=abs(r-R); float h=smoothstep(.80,.74,abs(a)); float w=.034; float ujung=length(vec2(max(0.,(abs(a)-.74)*R),d)); float inti=smoothstep(w,w*.55,ujung); float denyut=pow(.5+.5*cos((uJam*.62-float(i)*.17)*6.2832),3.); float n=smoothstep(float(i)*.2,float(i)*.2+.35,uMuncul); s+=(inti*(.55+2.6*denyut)+exp(-max(0.,ujung-w*.5)*22.)*.16*(.4+denyut))*n*max(h,step(ujung,w)); } gl_FragColor=vec4(uWarna*s,0.); }`

/** tiga lengkung sinyal yang menghadap penonton */
export function buildSignal() {
  const time = { value: 0 }, shown = { value: 0 }
  const mesh = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true, toneMapped: false,
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: LENGKUNG, uniforms: { uJam: time, uMuncul: shown, uWarna: { value: new T.Color(0.75, 0.92, 1.2) } },
  }))
  mesh.renderOrder = 20
  return { mesh, time, shown }
}
