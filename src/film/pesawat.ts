// Pesawat kertas dengan jejak cahaya. Hidungnya ke arah -z.
import * as T from 'three'

export function buildPlane() {
  const group = new T.Group()
  const v = {
    n: [0, 0, -1.62], l: [-1.02, 0.2, 0.86], r: [1.02, 0.2, 0.86], a: [-0.06, 0.02, 0.98], b: [0.06, 0.02, 0.98], k: [0, -0.44, 0.92],
  } as const
  // urutan titiknya menentukan arah muka: sayap menghadap ke atas, lambung ke luar
  const faces: (keyof typeof v)[][] = [['n', 'l', 'a'], ['n', 'b', 'r'], ['n', 'k', 'a'], ['n', 'b', 'k']]
  const paper = new T.BufferGeometry()
  paper.setAttribute('position', new T.Float32BufferAttribute(faces.flatMap((f) => f.flatMap((k) => [...v[k]])), 3))
  paper.computeVertexNormals()
  const sheet = new T.MeshPhysicalMaterial({ color: 0xf6f7fb, roughness: 0.62, metalness: 0, side: T.DoubleSide, sheen: 0.4, sheenRoughness: 0.5, sheenColor: 0x9db8ff })
  // kertas tipis: cahaya dari belakang tembus sedikit, dan lipatannya tampak sebagai garis halus
  sheet.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKertas;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKertas = position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKertas;').replace('#include <color_fragment>', `#include <color_fragment>
      float lipat = min(abs(abs(vKertas.x)-(vKertas.z+1.62)*.205), abs(abs(vKertas.x)-(vKertas.z+1.62)*.06)); diffuseColor.rgb *= 1.-.17*exp(-lipat*lipat*9000.)-.05*exp(-lipat*lipat*420.);`)
  }
  const body = new T.Mesh(paper, sheet)
  body.castShadow = body.receiveShadow = true
  group.add(body)
  return { group, sheet }
}

const JEJAK_V = /* glsl */ `attribute float aBagi, aSisi; attribute vec3 aLalu, aNanti; uniform float uTebal; varying float vBagi, vSisi;
void main(){ vBagi=aBagi; vSisi=aSisi; vec4 p=viewMatrix*vec4(position,1.), a=viewMatrix*vec4(aLalu,1.), b=viewMatrix*vec4(aNanti,1.); vec2 d=normalize(b.xy/-b.z-a.xy/-a.z+1e-6); p.xy+=vec2(-d.y,d.x)*aSisi*uTebal*(.25+.75*aBagi)*max(.35,-p.z*.142); gl_Position=projectionMatrix*p; }`
const JEJAK_F = /* glsl */ `uniform float uJam, uMuncul; uniform vec3 uWarna; varying float vBagi, vSisi;
void main(){ float s=exp(-vSisi*vSisi*5.); float inti=smoothstep(.22,.0,abs(vSisi)); float g=.75+.25*sin(vBagi*60.-uJam*7.); float a=pow(clamp(vBagi,0.,1.),1.6)*smoothstep(vBagi-.02,vBagi+.06,uMuncul)*(s*.34+inti*1.1)*g; gl_FragColor=vec4(uWarna*a,0.); }`

/** jejak dari ufuk sampai ke ekor pesawat; titik-titiknya diperbarui tiap bingkai */
export function buildTrail(steps = 60) {
  const n = (steps + 1) * 2, make = () => new T.BufferAttribute(new Float32Array(n * 3), 3), geometry = new T.BufferGeometry(), index: number[] = [], part: number[] = [], side: number[] = []
  for (let i = 0; i <= steps; i++) {
    part.push(i / steps, i / steps)
    side.push(-1, 1)
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const position = make(), before = make(), after = make()
  geometry.setAttribute('position', position).setAttribute('aLalu', before).setAttribute('aNanti', after).setAttribute('aBagi', new T.Float32BufferAttribute(part, 1)).setAttribute('aSisi', new T.Float32BufferAttribute(side, 1)).setIndex(index)
  const time = { value: 0 }, shown = { value: 1 }
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true, toneMapped: false, side: T.DoubleSide, vertexShader: JEJAK_V, fragmentShader: JEJAK_F, uniforms: { uTebal: { value: 0.05 }, uJam: time, uMuncul: shown, uWarna: { value: new T.Color(1.5, 0.78, 0.38) } } }))
  mesh.frustumCulled = false
  mesh.renderOrder = 15
  const p = new T.Vector3()
  const follow = (path: (t: number, out: T.Vector3) => T.Vector3) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      for (const [attribute, at] of [[position, t], [before, Math.max(0, t - 0.01)], [after, Math.min(1, t + 0.01)]] as const) {
        path(at, p)
        attribute.setXYZ(i * 2, p.x, p.y, p.z)
        attribute.setXYZ(i * 2 + 1, p.x, p.y, p.z)
        attribute.needsUpdate = true
      }
    }
  }
  return { mesh, follow, time, shown }
}
